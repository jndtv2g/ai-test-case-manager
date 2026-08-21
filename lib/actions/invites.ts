"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/session";
import { createInvite, inviteUrl, revokeInvite } from "@/lib/services/invites";
import { inviteSchema } from "@/lib/validations/auth";

export type InviteFormState = {
  error?: string;
  inviteUrl?: string;
};

export async function createInviteAction(
  _prev: InviteFormState | undefined,
  formData: FormData,
): Promise<InviteFormState> {
  const session = await requireAdmin();
  const parsed = inviteSchema.safeParse({
    email: formData.get("email"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid email." };
  }

  try {
    const invite = await createInvite(parsed.data.email, session.user.id);
    const origin = process.env.AUTH_URL ?? "http://localhost:3000";
    revalidatePath("/invites");
    return {
      inviteUrl: inviteUrl(invite.token, origin),
    };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Could not create invite.",
    };
  }
}

export async function revokeInviteAction(formData: FormData) {
  await requireAdmin();
  const inviteId = String(formData.get("inviteId") ?? "");
  if (!inviteId) {
    return;
  }

  await revokeInvite(inviteId);
  revalidatePath("/invites");
}
