import Link from "next/link";
import { logoutAction } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";

type AppHeaderProps = {
  name: string;
  role: "ADMIN" | "MEMBER";
};

export function AppHeader({ name, role }: AppHeaderProps) {
  return (
    <header className="border-b">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4">
        <div className="flex items-center gap-4 text-sm">
          <Link href="/" className="font-medium tracking-tight">
            AI Test Case Manager
          </Link>
          <nav className="flex items-center gap-3">
            <Link href="/" className="text-muted-foreground hover:text-foreground">
              Projects
            </Link>
            <Link
              href="/search"
              className="text-muted-foreground hover:text-foreground"
            >
              Search
            </Link>
            {role === "ADMIN" ? (
              <Link
                href="/invites"
                className="text-muted-foreground hover:text-foreground"
              >
                Invites
              </Link>
            ) : null}
          </nav>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-muted-foreground hidden sm:inline">
            {name} ({role.toLowerCase()})
          </span>
          <form action={logoutAction}>
            <Button type="submit" variant="outline" size="sm">
              Sign out
            </Button>
          </form>
        </div>
      </div>
    </header>
  );
}
