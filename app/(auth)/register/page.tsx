import Link from "next/link";
import { getInviteByToken } from "@/lib/services/invites";
import { getUserCount } from "@/lib/services/users";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RegisterForm } from "./register-form";

export const dynamic = "force-dynamic";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const userCount = await getUserCount();
  const isFirstUser = userCount === 0;
  const invite = token ? await getInviteByToken(token) : null;
  const invitedEmail =
    invite && !invite.usedAt && invite.expiresAt > new Date()
      ? invite.email
      : undefined;

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>
            {isFirstUser ? "Create the first admin" : "Create an account"}
          </CardTitle>
          <CardDescription>
            {isFirstUser
              ? "The first registered user becomes ADMIN. Later users need an invite."
              : token
                ? "You were invited to join this workspace."
                : "Registration is invite-only. Paste the token from your invite link."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <RegisterForm
            isFirstUser={isFirstUser}
            token={token}
            invitedEmail={invitedEmail}
          />
          <p className="text-muted-foreground text-sm">
            Already have an account?{" "}
            <Link href="/login" className="text-foreground underline">
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
