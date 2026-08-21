import { requireAdmin } from "@/lib/auth/session";
import { revokeInviteAction } from "@/lib/actions/invites";
import { inviteUrl, listInvites } from "@/lib/services/invites";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { InviteForm } from "./invite-form";

function statusLabel(invite: { usedAt: Date | null; expiresAt: Date }) {
  if (invite.usedAt) {
    return "Used";
  }
  if (invite.expiresAt < new Date()) {
    return "Expired";
  }
  return "Open";
}

export default async function InvitesPage() {
  await requireAdmin();
  const invites = await listInvites();
  const origin = process.env.AUTH_URL ?? "http://localhost:3000";

  return (
    <main className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Invites</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          There is no email sending yet. Create a link and send it yourself.
        </p>
      </div>

      <Card className="max-w-lg">
        <CardHeader>
          <CardTitle>Invite a teammate</CardTitle>
          <CardDescription>
            The invite is tied to that email and expires in 7 days.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <InviteForm />
        </CardContent>
      </Card>

      <section className="space-y-3">
        <h2 className="text-lg font-medium">Existing invites</h2>
        {invites.length === 0 ? (
          <p className="text-muted-foreground text-sm">No invites yet.</p>
        ) : (
          <ul className="divide-border divide-y rounded-xl border">
            {invites.map((invite) => {
              const status = statusLabel(invite);
              return (
                <li
                  key={invite.id}
                  className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-medium">{invite.email}</p>
                    <p className="text-muted-foreground text-sm">
                      {status} · expires {invite.expiresAt.toLocaleDateString()}
                    </p>
                    {status === "Open" ? (
                      <p className="mt-1 break-all text-xs">
                        {inviteUrl(invite.token, origin)}
                      </p>
                    ) : null}
                  </div>
                  {status === "Open" ? (
                    <form action={revokeInviteAction}>
                      <input type="hidden" name="inviteId" value={invite.id} />
                      <Button type="submit" variant="outline" size="sm">
                        Revoke
                      </Button>
                    </form>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}
