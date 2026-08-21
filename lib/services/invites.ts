import { randomBytes } from "node:crypto";
import { type Prisma } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/db/prisma";

const INVITE_TTL_DAYS = 7;

type DbClient = Prisma.TransactionClient | typeof prisma;

export function createInviteToken() {
  return randomBytes(32).toString("hex");
}

export async function listInvites() {
  return prisma.invite.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      createdBy: { select: { name: true, email: true } },
    },
  });
}

export async function getInviteByToken(token: string) {
  return prisma.invite.findUnique({
    where: { token },
  });
}

export async function findValidInvite(db: DbClient, token: string, email: string) {
  return db.invite.findFirst({
    where: {
      token,
      email: email.toLowerCase(),
      usedAt: null,
      expiresAt: { gt: new Date() },
    },
  });
}

export async function consumeInvite(db: DbClient, inviteId: string) {
  const result = await db.invite.updateMany({
    where: { id: inviteId, usedAt: null },
    data: { usedAt: new Date() },
  });

  if (result.count !== 1) {
    throw new Error("This invite is invalid, expired, or already used.");
  }
}

export async function createInvite(email: string, createdById: string) {
  const normalized = email.toLowerCase();

  const existingUser = await prisma.user.findUnique({
    where: { email: normalized },
  });
  if (existingUser) {
    throw new Error("That email already has an account.");
  }

  await prisma.invite.deleteMany({
    where: { email: normalized, usedAt: null },
  });

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + INVITE_TTL_DAYS);

  return prisma.invite.create({
    data: {
      email: normalized,
      token: createInviteToken(),
      expiresAt,
      createdById,
    },
  });
}

export async function revokeInvite(inviteId: string) {
  const invite = await prisma.invite.findUnique({ where: { id: inviteId } });
  if (!invite) {
    throw new Error("Invite not found.");
  }
  if (invite.usedAt) {
    throw new Error("A used invite cannot be revoked.");
  }

  await prisma.invite.delete({ where: { id: inviteId } });
}

export function inviteUrl(token: string, origin: string) {
  const url = new URL("/register", origin);
  url.searchParams.set("token", token);
  return url.toString();
}
