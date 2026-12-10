import { canEditProject } from "@/lib/auth/project-access";
import { requireProjectMember } from "@/lib/auth/session";
import { searchTestCases } from "@/lib/services/test-cases";
import {
  hasSearchFilters,
  parseSearchFilters,
} from "@/lib/validations/search";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CaseResultList } from "../../search/case-result-list";
import { SearchForm } from "../../search/search-form";
import { CreateCaseForm } from "./create-case-form";

export const dynamic = "force-dynamic";

export default async function ProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const { session, project } = await requireProjectMember(id);
  const role = project.members[0]?.role ?? "VIEWER";
  const canEdit = canEditProject(role);
  const filters = parseSearchFilters(await searchParams);
  const cases = await searchTestCases(session.user.id, {
    ...filters,
    project: id,
  });
  const filtered = hasSearchFilters(filters, { ignoreProject: true });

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
        <SearchForm
          key={[filters.q, filters.priority, filters.status].join("|")}
          action={`/projects/${id}`}
          defaults={filters}
        />
        {cases.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            {filtered
              ? "No test cases match these filters."
              : `No test cases yet.${canEdit ? " Create one above." : ""}`}
          </p>
        ) : (
          <CaseResultList cases={cases} />
        )}
      </section>
    </main>
  );
}
