"use client";

import { useActionState } from "react";
import { createInviteAction } from "@/lib/actions/invites";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function InviteForm() {
  const [state, formAction, pending] = useActionState(
    createInviteAction,
    undefined,
  );

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email">Teammate email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
        />
      </div>
      {state?.error ? (
        <p className="text-destructive text-sm" role="alert">
          {state.error}
        </p>
      ) : null}
      {state?.inviteUrl ? (
        <div className="space-y-2">
          <Label htmlFor="inviteUrl">Invite link (copy and send it)</Label>
          <Input
            id="inviteUrl"
            readOnly
            value={state.inviteUrl}
            onFocus={(event) => event.currentTarget.select()}
          />
        </div>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Creating…" : "Create invite"}
      </Button>
    </form>
  );
}
