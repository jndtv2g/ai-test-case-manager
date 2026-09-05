"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth/session";
import {
  ForbiddenError,
  NotFoundError,
  addTestStep,
  createTestCase,
  deleteTestCase,
  deleteTestStep,
  moveTestStep,
  updateTestCase,
  updateTestStep,
} from "@/lib/services/test-cases";
import { testCaseSchema, testStepSchema } from "@/lib/validations/test-case";

export type FormState = {
  error?: string;
};

function actionError(error: unknown): FormState {
  if (error instanceof NotFoundError) {
    return { error: "Not found." };
  }
  if (error instanceof ForbiddenError) {
    return { error: error.message };
  }
  return {
    error: error instanceof Error ? error.message : "Something went wrong.",
  };
}

function casePath(projectId: string, caseId: string) {
  return `/projects/${projectId}/cases/${caseId}`;
}

export async function createTestCaseAction(
  projectId: string,
  _prev: FormState | undefined,
  formData: FormData,
): Promise<FormState> {
  const session = await requireSession();
  const parsed = testCaseSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") || undefined,
    priority: formData.get("priority"),
    status: formData.get("status"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  let testCase;
  try {
    testCase = await createTestCase(projectId, session.user.id, parsed.data);
  } catch (error) {
    return actionError(error);
  }

  redirect(casePath(projectId, testCase.id));
}

export async function updateTestCaseAction(
  projectId: string,
  caseId: string,
  _prev: FormState | undefined,
  formData: FormData,
): Promise<FormState> {
  const session = await requireSession();
  const parsed = testCaseSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") || undefined,
    priority: formData.get("priority"),
    status: formData.get("status"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  try {
    await updateTestCase(projectId, caseId, session.user.id, parsed.data);
  } catch (error) {
    return actionError(error);
  }

  revalidatePath(casePath(projectId, caseId));
  revalidatePath(`/projects/${projectId}`);
  return {};
}

export async function deleteTestCaseAction(projectId: string, caseId: string) {
  const session = await requireSession();
  try {
    await deleteTestCase(projectId, caseId, session.user.id);
  } catch (error) {
    if (error instanceof NotFoundError || error instanceof ForbiddenError) {
      redirect(`/projects/${projectId}`);
    }
    throw error;
  }
  redirect(`/projects/${projectId}`);
}

export async function addTestStepAction(
  projectId: string,
  caseId: string,
  _prev: FormState | undefined,
  formData: FormData,
): Promise<FormState> {
  const session = await requireSession();
  const parsed = testStepSchema.safeParse({
    action: formData.get("action"),
    expectedResult: formData.get("expectedResult"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  try {
    await addTestStep(projectId, caseId, session.user.id, parsed.data);
  } catch (error) {
    return actionError(error);
  }

  revalidatePath(casePath(projectId, caseId));
  return {};
}

export async function updateTestStepAction(
  projectId: string,
  caseId: string,
  stepId: string,
  _prev: FormState | undefined,
  formData: FormData,
): Promise<FormState> {
  const session = await requireSession();
  const parsed = testStepSchema.safeParse({
    action: formData.get("action"),
    expectedResult: formData.get("expectedResult"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  try {
    await updateTestStep(projectId, caseId, stepId, session.user.id, parsed.data);
  } catch (error) {
    return actionError(error);
  }

  revalidatePath(casePath(projectId, caseId));
  return {};
}

export async function deleteTestStepAction(
  projectId: string,
  caseId: string,
  stepId: string,
) {
  const session = await requireSession();
  try {
    await deleteTestStep(projectId, caseId, stepId, session.user.id);
  } catch (error) {
    if (error instanceof NotFoundError || error instanceof ForbiddenError) {
      return;
    }
    throw error;
  }
  revalidatePath(casePath(projectId, caseId));
}

export async function moveTestStepAction(
  projectId: string,
  caseId: string,
  stepId: string,
  direction: "up" | "down",
) {
  const session = await requireSession();
  try {
    await moveTestStep(projectId, caseId, stepId, session.user.id, direction);
  } catch (error) {
    if (error instanceof NotFoundError || error instanceof ForbiddenError) {
      return;
    }
    throw error;
  }
  revalidatePath(casePath(projectId, caseId));
}
