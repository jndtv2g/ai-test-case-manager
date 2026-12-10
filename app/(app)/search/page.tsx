import { requireSession } from "@/lib/auth/session";
import { listProjectsForUser } from "@/lib/services/projects";
import { searchTestCases } from "@/lib/services/test-cases";
import {
  hasSearchFilters,
  parseSearchFilters,
} from "@/lib/validations/search";
import { CaseResultList } from "./case-result-list";
import { SearchForm } from "./search-form";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireSession();
  const filters = parseSearchFilters(await searchParams);
  const [projects, cases] = await Promise.all([
    listProjectsForUser(session.user.id),
    searchTestCases(session.user.id, filters),
  ]);
  const filtered = hasSearchFilters(filters);

  return (
    <main className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Search</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Find test cases in projects you belong to. Filters stay in the URL.
        </p>
      </div>

      <SearchForm
        key={[filters.q, filters.project, filters.priority, filters.status].join("|")}
        action="/search"
        showProject
        projects={projects}
        defaults={filters}
      />

      <section className="space-y-3">
        <h2 className="text-lg font-medium">Results</h2>
        {cases.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            {filtered
              ? "No test cases match. Clear filters to see all cases you can access."
              : "No test cases yet."}
          </p>
        ) : (
          <CaseResultList cases={cases} showProject />
        )}
      </section>
    </main>
  );
}
