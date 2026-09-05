import Link from "next/link";
import { notFound } from "next/navigation";
import { canEditProject, displayCaseId } from "@/lib/auth/project-access";
import { requireSession } from "@/lib/auth/session";
import { getTestCaseForMember } from "@/lib/services/test-cases";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AddStepForm } from "./add-step-form";
import { CaseEditForm } from "./case-edit-form";
import { DeleteCaseButton } from "./delete-case-button";
import { StepList } from "./step-list";

export const dynamic = "force-dynamic";

export default async function TestCasePage({
  params,
}: {
  params: Promise<{ id: string; caseId: string }>;
}) {
  const { id: projectId, caseId } = await params;
  const session = await requireSession();
  const result = await getTestCaseForMember(projectId, caseId, session.user.id);
  if (!result) {
    notFound();
  }

  const { testCase, role } = result;
  const canEdit = canEditProject(role);
  const displayId = displayCaseId(testCase.project.key, testCase.caseNumber);

  return (
    <main className="space-y-8">
      <div>
        <Link
          href={`/projects/${projectId}`}
          className="text-muted-foreground hover:text-foreground text-sm"
        >
          ← {testCase.project.key} {testCase.project.name}
        </Link>
        <p className="text-muted-foreground mt-3 font-mono text-sm">
          {displayId}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight">
          {testCase.title}
        </h1>
      </div>

      {canEdit ? (
        <Card className="max-w-lg">
          <CardHeader>
            <CardTitle>Case details</CardTitle>
            <CardDescription>
              Status is lifecycle only (Draft, Ready, Deprecated).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <CaseEditForm
              projectId={projectId}
              caseId={caseId}
              defaultValues={{
                title: testCase.title,
                description: testCase.description ?? undefined,
                priority: testCase.priority,
                status: testCase.status,
              }}
            />
            <DeleteCaseButton projectId={projectId} caseId={caseId} />
          </CardContent>
        </Card>
      ) : (
        <section className="space-y-2 text-sm">
          {testCase.description ? (
            <p className="text-muted-foreground max-w-2xl whitespace-pre-wrap">
              {testCase.description}
            </p>
          ) : null}
          <p>
            {testCase.priority} · {testCase.status}
          </p>
        </section>
      )}

      <section className="space-y-4">
        <h2 className="text-lg font-medium">Steps</h2>
        <StepList
          projectId={projectId}
          caseId={caseId}
          steps={testCase.steps}
          canEdit={canEdit}
        />
        {canEdit ? (
          <Card className="max-w-lg">
            <CardHeader>
              <CardTitle>Add a step</CardTitle>
              <CardDescription>
                Each step needs an action and an expected result.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AddStepForm projectId={projectId} caseId={caseId} />
            </CardContent>
          </Card>
        ) : null}
      </section>
    </main>
  );
}
