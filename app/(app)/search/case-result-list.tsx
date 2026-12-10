import Link from "next/link";
import { displayCaseId } from "@/lib/auth/project-access";

export type CaseResult = {
  id: string;
  caseNumber: number;
  title: string;
  priority: string;
  status: string;
  project: {
    id: string;
    key: string;
    name: string;
  };
};

export function CaseResultList({
  cases,
  showProject = false,
}: {
  cases: CaseResult[];
  showProject?: boolean;
}) {
  return (
    <ul className="divide-border divide-y rounded-xl border">
      {cases.map((testCase) => (
        <li key={testCase.id}>
          <Link
            href={`/projects/${testCase.project.id}/cases/${testCase.id}`}
            className="hover:bg-muted/50 flex items-center justify-between gap-4 px-4 py-3"
          >
            <div>
              <p className="font-medium">
                <span className="text-muted-foreground mr-2 font-mono text-sm">
                  {displayCaseId(testCase.project.key, testCase.caseNumber)}
                </span>{" "}
                {testCase.title}
              </p>
              {showProject ? (
                <p className="text-muted-foreground mt-0.5 text-sm">
                  {testCase.project.key} · {testCase.project.name}
                </p>
              ) : null}
            </div>
            <span className="text-muted-foreground text-xs">
              {testCase.priority} · {testCase.status}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
