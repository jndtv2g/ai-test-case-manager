"use client";

import { useActionState } from "react";
import { registerAction } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type RegisterFormProps = {
  isFirstUser: boolean;
  token?: string;
  invitedEmail?: string;
};

export function RegisterForm({
  isFirstUser,
  token,
  invitedEmail,
}: RegisterFormProps) {
  const [state, formAction, pending] = useActionState(
    registerAction,
    undefined,
  );

  return (
    <form action={formAction} className="space-y-4">
      {token ? <input type="hidden" name="token" value={token} /> : null}
      <div className="space-y-2">
        <Label htmlFor="name">Name</Label>
        <Input id="name" name="name" autoComplete="name" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={invitedEmail}
          readOnly={Boolean(invitedEmail)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
        />
      </div>
      {!isFirstUser && !token ? (
        <div className="space-y-2">
          <Label htmlFor="token">Invite token</Label>
          <Input id="token" name="token" required />
        </div>
      ) : null}
      {state?.error ? (
        <p className="text-destructive text-sm" role="alert">
          {state.error}
        </p>
      ) : null}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending
          ? "Creating account…"
          : isFirstUser
            ? "Create admin account"
            : "Create account"}
      </Button>
    </form>
  );
}
