import type { ProjectMemberRole } from "@/lib/generated/prisma/client";

export function canEditProject(role: ProjectMemberRole | string | undefined) {
  return role === "OWNER" || role === "EDITOR";
}

export function displayCaseId(projectKey: string, caseNumber: number) {
  return `${projectKey}-${caseNumber}`;
}
