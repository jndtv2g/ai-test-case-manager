import { Prisma, type ProjectMemberRole } from "@/lib/generated/prisma/client";
import { canEditProject } from "@/lib/auth/project-access";
import { prisma } from "@/lib/db/prisma";
import type { SearchFilters } from "@/lib/validations/search";
import type { TestCaseInput, TestStepInput } from "@/lib/validations/test-case";

const TEMP_STEP_NUMBER = 1_000_000;
const DISPLAY_ID_PATTERN = /^([A-Z0-9]{2,10})-(\d+)$/i;
const DIGITS_ONLY = /^\d+$/;

export class NotFoundError extends Error {
  constructor() {
    super("Not found");
    this.name = "NotFoundError";
  }
}

export class ForbiddenError extends Error {
  constructor() {
    super("You do not have permission to change this project.");
    this.name = "ForbiddenError";
  }
}

async function getMembership(projectId: string, userId: string) {
  return prisma.projectMember.findUnique({
    where: {
      projectId_userId: { projectId, userId },
    },
  });
}

async function requireMember(projectId: string, userId: string) {
  const membership = await getMembership(projectId, userId);
  if (!membership) {
    throw new NotFoundError();
  }
  return membership;
}

async function requireEditor(projectId: string, userId: string) {
  const membership = await requireMember(projectId, userId);
  if (!canEditProject(membership.role)) {
    throw new ForbiddenError();
  }
  return membership;
}

export async function listTestCasesForProject(projectId: string, userId: string) {
  await requireMember(projectId, userId);

  return prisma.testCase.findMany({
    where: { projectId },
    orderBy: { caseNumber: "asc" },
    select: {
      id: true,
      caseNumber: true,
      title: true,
      priority: true,
      status: true,
    },
  });
}

export async function searchTestCases(userId: string, filters: SearchFilters) {
  const where: Prisma.TestCaseWhereInput = {
    project: { members: { some: { userId } } },
  };

  if (filters.project) {
    where.projectId = filters.project;
  }
  if (filters.priority) {
    where.priority = filters.priority;
  }
  if (filters.status) {
    where.status = filters.status;
  }

  if (filters.q) {
    const q = filters.q;
    const textMatches: Prisma.TestCaseWhereInput[] = [
      { title: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
      {
        steps: {
          some: {
            OR: [
              { action: { contains: q, mode: "insensitive" } },
              { expectedResult: { contains: q, mode: "insensitive" } },
            ],
          },
        },
      },
    ];

    const displayId = DISPLAY_ID_PATTERN.exec(q);
    if (displayId) {
      textMatches.push({
        caseNumber: Number(displayId[2]),
        project: {
          is: {
            key: displayId[1].toUpperCase(),
            members: { some: { userId } },
          },
        },
      });
    } else if (DIGITS_ONLY.test(q)) {
      textMatches.push({ caseNumber: Number(q) });
    }

    where.OR = textMatches;
  }

  return prisma.testCase.findMany({
    where,
    orderBy: [{ project: { key: "asc" } }, { caseNumber: "asc" }],
    select: {
      id: true,
      caseNumber: true,
      title: true,
      priority: true,
      status: true,
      projectId: true,
      project: { select: { id: true, key: true, name: true } },
    },
  });
}

export async function getTestCaseForMember(
  projectId: string,
  caseId: string,
  userId: string,
) {
  const membership = await getMembership(projectId, userId);
  if (!membership) {
    return null;
  }

  const testCase = await prisma.testCase.findFirst({
    where: { id: caseId, projectId },
    include: {
      steps: { orderBy: { stepNumber: "asc" } },
      project: { select: { id: true, key: true, name: true } },
    },
  });

  if (!testCase) {
    return null;
  }

  return { testCase, role: membership.role as ProjectMemberRole };
}

export async function createTestCase(
  projectId: string,
  userId: string,
  input: TestCaseInput,
) {
  await requireEditor(projectId, userId);

  try {
    return await prisma.$transaction(async (tx) => {
      const project = await tx.project.update({
        where: { id: projectId },
        data: { nextCaseNumber: { increment: 1 } },
      });
      const caseNumber = project.nextCaseNumber - 1;

      return tx.testCase.create({
        data: {
          projectId,
          caseNumber,
          title: input.title,
          description: input.description,
          priority: input.priority,
          status: input.status,
          createdById: userId,
          updatedById: userId,
        },
      });
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new Error("Could not assign a unique case number. Try again.");
    }
    throw error;
  }
}

export async function updateTestCase(
  projectId: string,
  caseId: string,
  userId: string,
  input: TestCaseInput,
) {
  await requireEditor(projectId, userId);

  const existing = await prisma.testCase.findFirst({
    where: { id: caseId, projectId },
  });
  if (!existing) {
    throw new NotFoundError();
  }

  return prisma.testCase.update({
    where: { id: caseId },
    data: {
      title: input.title,
      description: input.description,
      priority: input.priority,
      status: input.status,
      updatedById: userId,
    },
  });
}

export async function deleteTestCase(
  projectId: string,
  caseId: string,
  userId: string,
) {
  await requireEditor(projectId, userId);

  const existing = await prisma.testCase.findFirst({
    where: { id: caseId, projectId },
  });
  if (!existing) {
    throw new NotFoundError();
  }

  await prisma.testCase.delete({ where: { id: caseId } });
}

async function getWritableCase(
  projectId: string,
  caseId: string,
  userId: string,
) {
  await requireEditor(projectId, userId);

  const testCase = await prisma.testCase.findFirst({
    where: { id: caseId, projectId },
    include: { steps: { orderBy: { stepNumber: "asc" } } },
  });
  if (!testCase) {
    throw new NotFoundError();
  }
  return testCase;
}

export async function addTestStep(
  projectId: string,
  caseId: string,
  userId: string,
  input: TestStepInput,
) {
  const testCase = await getWritableCase(projectId, caseId, userId);
  const stepNumber = testCase.steps.length + 1;

  const step = await prisma.testStep.create({
    data: {
      testCaseId: caseId,
      stepNumber,
      action: input.action,
      expectedResult: input.expectedResult,
    },
  });

  await prisma.testCase.update({
    where: { id: caseId },
    data: { updatedById: userId },
  });

  return step;
}

export async function updateTestStep(
  projectId: string,
  caseId: string,
  stepId: string,
  userId: string,
  input: TestStepInput,
) {
  await getWritableCase(projectId, caseId, userId);

  const step = await prisma.testStep.findFirst({
    where: { id: stepId, testCaseId: caseId },
  });
  if (!step) {
    throw new NotFoundError();
  }

  const updated = await prisma.testStep.update({
    where: { id: stepId },
    data: {
      action: input.action,
      expectedResult: input.expectedResult,
    },
  });

  await prisma.testCase.update({
    where: { id: caseId },
    data: { updatedById: userId },
  });

  return updated;
}

export async function deleteTestStep(
  projectId: string,
  caseId: string,
  stepId: string,
  userId: string,
) {
  await getWritableCase(projectId, caseId, userId);

  const step = await prisma.testStep.findFirst({
    where: { id: stepId, testCaseId: caseId },
  });
  if (!step) {
    throw new NotFoundError();
  }

  await prisma.$transaction(async (tx) => {
    await tx.testStep.delete({ where: { id: stepId } });
    const remaining = await tx.testStep.findMany({
      where: { testCaseId: caseId },
      orderBy: { stepNumber: "asc" },
    });
    for (const [index, remainingStep] of remaining.entries()) {
      const nextNumber = index + 1;
      if (remainingStep.stepNumber !== nextNumber) {
        await tx.testStep.update({
          where: { id: remainingStep.id },
          data: { stepNumber: nextNumber },
        });
      }
    }
    await tx.testCase.update({
      where: { id: caseId },
      data: { updatedById: userId },
    });
  });
}

export async function moveTestStep(
  projectId: string,
  caseId: string,
  stepId: string,
  userId: string,
  direction: "up" | "down",
) {
  const testCase = await getWritableCase(projectId, caseId, userId);
  const index = testCase.steps.findIndex((step) => step.id === stepId);
  if (index === -1) {
    throw new NotFoundError();
  }

  const swapWith = direction === "up" ? index - 1 : index + 1;
  if (swapWith < 0 || swapWith >= testCase.steps.length) {
    return;
  }

  const current = testCase.steps[index];
  const neighbor = testCase.steps[swapWith];

  await prisma.$transaction(async (tx) => {
    await tx.testStep.update({
      where: { id: current.id },
      data: { stepNumber: TEMP_STEP_NUMBER },
    });
    await tx.testStep.update({
      where: { id: neighbor.id },
      data: { stepNumber: current.stepNumber },
    });
    await tx.testStep.update({
      where: { id: current.id },
      data: { stepNumber: neighbor.stepNumber },
    });
    await tx.testCase.update({
      where: { id: caseId },
      data: { updatedById: userId },
    });
  });
}
