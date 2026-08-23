import { Prisma, ProjectMemberRole } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/db/prisma";
import type { CreateProjectInput } from "@/lib/validations/project";

export async function listProjectsForUser(userId: string) {
  return prisma.project.findMany({
    where: {
      members: { some: { userId } },
    },
    orderBy: { createdAt: "desc" },
    include: {
      members: {
        where: { userId },
        select: { role: true },
      },
    },
  });
}

export async function getProjectForMember(projectId: string, userId: string) {
  return prisma.project.findFirst({
    where: {
      id: projectId,
      members: { some: { userId } },
    },
    include: {
      members: {
        where: { userId },
        select: { role: true },
      },
    },
  });
}

export async function createProject(userId: string, input: CreateProjectInput) {
  try {
    return await prisma.$transaction(async (tx) => {
      return tx.project.create({
        data: {
          name: input.name,
          key: input.key,
          description: input.description,
          members: {
            create: {
              userId,
              role: ProjectMemberRole.OWNER,
            },
          },
        },
        include: {
          members: true,
        },
      });
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new Error("A project with that key already exists.");
    }
    throw error;
  }
}
