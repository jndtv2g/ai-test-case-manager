import Link from "next/link";
import { canEditProject, displayCaseId } from "@/lib/auth/project-access";
import { requireProjectMember } from "@/lib/auth/session";
import { listTestCasesForProject } from "@/lib/services/test-cases";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CreateCaseForm } from "./create-case-form";

export const dynamic = "force-dynamic";

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { session, project } = await requireProjectMember(id);
  const role = project.members[0]?.role ?? "VIEWER";
  const canEdit = canEditProject(role);
  const cases = await listTestCasesForProject(id, session.user.id);

  return (
    <main className="space-y-8">
      <div>
        <p className="text-muted-foreground font-mono text-sm">{project.key}</p>
        <h1 className="text-2xl font-semibold tracking-tight">{project.name}</h1>
        {project.description ? (
          <p className="text-muted-foreground mt-1 max-w-2xl text-sm">
            {project.description}
          </p>
        ) : null}
        <p className="mt-2 text-sm">
          Your role: <span className="font-medium">{role}</span>
        </p>
      </div>

      {canEdit ? (
        <Card className="max-w-lg">
          <CardHeader>
            <CardTitle>New test case</CardTitle>
            <CardDescription>
              The next case ID will be {project.key}-{project.nextCaseNumber}.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CreateCaseForm projectId={id} />
          </CardContent>
        </Card>
      ) : null}

      <section className="space-y-3">
        <h2 className="text-lg font-medium">Test cases</h2>
        {cases.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            No test cases yet.
            {canEdit ? " Create one above." : ""}
          </p>
        ) : (
          <ul className="divide-border divide-y rounded-xl border">
            {cases.map((testCase) => (
              <li key={testCase.id}>
                <Link
                  href={`/projects/${id}/cases/${testCase.id}`}
                  className="hover:bg-muted/50 flex items-center justify-between gap-4 px-4 py-3"
                >
                  <div>
                    <p className="font-medium">
                      <span className="text-muted-foreground mr-2 font-mono text-sm">
                        {displayCaseId(project.key, testCase.caseNumber)}
                      </span>{" "}
                      {testCase.title}
                    </p>
                  </div>
                  <span className="text-muted-foreground text-xs">
                    {testCase.priority} · {testCase.status}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
