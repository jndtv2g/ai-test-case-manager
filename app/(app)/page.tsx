import Link from "next/link";
import { requireSession } from "@/lib/auth/session";
import { listProjectsForUser } from "@/lib/services/projects";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CreateProjectForm } from "./projects/create-project-form";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await requireSession();
  const projects = await listProjectsForUser(session.user.id);

  return (
    <main className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          You only see projects you belong to. Creating one makes you the
          owner.
        </p>
      </div>

      <Card className="max-w-lg">
        <CardHeader>
          <CardTitle>New project</CardTitle>
          <CardDescription>
            Key is a short code used later in test case IDs such as ATC-12.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CreateProjectForm />
        </CardContent>
      </Card>

      <section className="space-y-3">
        <h2 className="text-lg font-medium">Your projects</h2>
        {projects.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            No projects yet. Create one above.
          </p>
        ) : (
          <ul className="divide-border divide-y rounded-xl border">
            {projects.map((project) => {
              const role = project.members[0]?.role ?? "VIEWER";
              return (
                <li key={project.id}>
                  <Link
                    href={`/projects/${project.id}`}
                    className="hover:bg-muted/50 flex items-center justify-between gap-4 px-4 py-3"
                  >
                    <div>
                      <p className="font-medium">
                        <span className="text-muted-foreground mr-2 font-mono text-sm">
                          {project.key}
                        </span>{" "}
                        {project.name}
                      </p>
                      {project.description ? (
                        <p className="text-muted-foreground mt-0.5 line-clamp-1 text-sm">
                          {project.description}
                        </p>
                      ) : null}
                    </div>
                    <span className="text-muted-foreground text-xs uppercase">
                      {role}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}
