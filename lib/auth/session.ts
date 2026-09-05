import { auth } from "@/auth";
import { notFound, redirect } from "next/navigation";
import { canEditProject } from "@/lib/auth/project-access";
import { getProjectForMember } from "@/lib/services/projects";

export async function requireSession() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }
  return session;
}

export async function requireAdmin() {
  const session = await requireSession();
  if (session.user.role !== "ADMIN") {
    redirect("/");
  }
  return session;
}

export async function requireProjectMember(projectId: string) {
  const session = await requireSession();
  const project = await getProjectForMember(projectId, session.user.id);
  if (!project) {
    notFound();
  }
  return { session, project };
}

export async function requireProjectEditor(projectId: string) {
  const { session, project } = await requireProjectMember(projectId);
  const role = project.members[0]?.role;
  if (!canEditProject(role)) {
    notFound();
  }
  return { session, project };
}
