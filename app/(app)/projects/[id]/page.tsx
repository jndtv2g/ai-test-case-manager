import { requireProjectMember } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { project } = await requireProjectMember(id);
  const role = project.members[0]?.role ?? "VIEWER";

  return (
    <main className="space-y-4">
      <p className="text-muted-foreground font-mono text-sm">{project.key}</p>
      <h1 className="text-2xl font-semibold tracking-tight">{project.name}</h1>
      {project.description ? (
        <p className="text-muted-foreground max-w-2xl text-sm">
          {project.description}
        </p>
      ) : null}
      <p className="text-sm">
        Your role on this project:{" "}
        <span className="font-medium">{role}</span>
      </p>
      <p className="text-muted-foreground text-sm">
        Test cases will be added in a later milestone.
      </p>
    </main>
  );
}
