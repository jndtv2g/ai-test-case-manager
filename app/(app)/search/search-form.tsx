import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  testCasePriorities,
  testCaseStatuses,
} from "@/lib/validations/test-case";
import type { SearchFilters } from "@/lib/validations/search";

const selectClassName =
  "border-input h-8 w-full rounded-lg border bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

type ProjectOption = {
  id: string;
  key: string;
  name: string;
};

export function SearchForm({
  action,
  projects,
  defaults,
  showProject = false,
}: {
  action: string;
  projects?: ProjectOption[];
  defaults: SearchFilters;
  showProject?: boolean;
}) {
  return (
    <form
      method="get"
      action={action}
      className="space-y-4 rounded-xl border p-4"
    >
      <div className="space-y-2">
        <Label htmlFor="q">Search</Label>
        <Input
          id="q"
          name="q"
          type="search"
          defaultValue={defaults.q ?? ""}
          maxLength={200}
          placeholder="Title, description, step, or ATC-12"
        />
      </div>
      <div
        className={
          showProject
            ? "grid gap-4 sm:grid-cols-3"
            : "grid gap-4 sm:grid-cols-2"
        }
      >
        {showProject ? (
          <div className="space-y-2">
            <Label htmlFor="project">Project</Label>
            <select
              id="project"
              name="project"
              defaultValue={defaults.project ?? ""}
              className={selectClassName}
            >
              <option value="">Any project</option>
              {projects?.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.key} — {project.name}
                </option>
              ))}
            </select>
          </div>
        ) : null}
        <div className="space-y-2">
          <Label htmlFor="priority">Priority</Label>
          <select
            id="priority"
            name="priority"
            defaultValue={defaults.priority ?? ""}
            className={selectClassName}
          >
            <option value="">Any priority</option>
            {testCasePriorities.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <select
            id="status"
            name="status"
            defaultValue={defaults.status ?? ""}
            className={selectClassName}
          >
            <option value="">Any status</option>
            {testCaseStatuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit">Search</Button>
        <Link
          href={action}
          className="text-muted-foreground hover:text-foreground text-sm"
        >
          Clear filters
        </Link>
      </div>
    </form>
  );
}
