"use server";

import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth/session";
import { createProject } from "@/lib/services/projects";
import { createProjectSchema } from "@/lib/validations/project";

export type ProjectFormState = {
  error?: string;
};

export async function createProjectAction(
  _prev: ProjectFormState | undefined,
  formData: FormData,
): Promise<ProjectFormState> {
  const session = await requireSession();

  const parsed = createProjectSchema.safeParse({
    name: formData.get("name"),
    key: formData.get("key"),
    description: formData.get("description") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  let project;
  try {
    project = await createProject(session.user.id, parsed.data);
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Could not create the project.",
    };
  }

  redirect(`/projects/${project.id}`);
}
