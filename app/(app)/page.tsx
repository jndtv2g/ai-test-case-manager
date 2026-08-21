import Link from "next/link";
import { requireSession } from "@/lib/auth/session";
import { buttonVariants } from "@/components/ui/button";

export default async function HomePage() {
  const session = await requireSession();
  const isAdmin = session.user.role === "ADMIN";

  return (
    <main className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">
        Welcome, {session.user.name}
      </h1>
      <p className="text-muted-foreground max-w-xl text-sm">
        You are signed in. Projects and test cases are the next milestone.
        {isAdmin
          ? " As admin, you can invite teammates now."
          : " An admin will need to invite additional teammates."}
      </p>
      {isAdmin ? (
        <Link href="/invites" className={buttonVariants()}>
          Invite teammates
        </Link>
      ) : null}
    </main>
  );
}
