import Link from "next/link";
import { logoutAction } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";

type AppHeaderProps = {
  name: string;
  email: string;
  role: "ADMIN" | "MEMBER";
};

export function AppHeader({ name, email, role }: AppHeaderProps) {
  return (
    <header className="border-b">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4">
        <Link href="/" className="font-medium tracking-tight">
          AI Test Case Manager
        </Link>
        <div className="flex items-center gap-3 text-sm">
          {role === "ADMIN" ? (
            <Link href="/invites" className="text-muted-foreground hover:text-foreground">
              Invites
            </Link>
          ) : null}
          <span className="text-muted-foreground hidden sm:inline">
            {name} ({role.toLowerCase()})
          </span>
          <span className="sr-only">{email}</span>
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
