import { Role } from "@/lib/generated/prisma/client";
import { hashPassword } from "@/lib/auth/password";
import { prisma } from "@/lib/db/prisma";
import { consumeInvite, findValidInvite } from "@/lib/services/invites";
import type { RegisterInput } from "@/lib/validations/auth";

export async function getUserCount() {
  return prisma.user.count();
}

export async function findUserByEmail(email: string) {
  return prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  });
}

/**
 * First account becomes ADMIN and does not need an invite.
 * Every later account must present a valid invite for that email.
 */
export async function registerUser(input: RegisterInput) {
  const email = input.email.toLowerCase();

  return prisma.$transaction(async (tx) => {
    const existing = await tx.user.findUnique({ where: { email } });
    if (existing) {
      throw new Error("An account with that email already exists.");
    }

    const userCount = await tx.user.count();
    const isFirstUser = userCount === 0;

    if (!isFirstUser) {
      if (!input.token) {
        throw new Error("An invite is required to create an account.");
      }

      const invite = await findValidInvite(tx, input.token, email);
      if (!invite) {
        throw new Error("This invite is invalid, expired, or already used.");
      }

      await consumeInvite(tx, invite.id);
    }

    const passwordHash = await hashPassword(input.password);

    return tx.user.create({
      data: {
        email,
        name: input.name,
        passwordHash,
        role: isFirstUser ? Role.ADMIN : Role.MEMBER,
      },
    });
  });
}
