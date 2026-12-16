import { createHmac } from "node:crypto";
import { prisma } from "../prisma.ts";

const MAX_FAILED_ATTEMPTS = 5;
const WINDOW_DURATION_MS = 15 * 60 * 1000;
const BLOCK_DURATION_MS = 15 * 60 * 1000;
const STALE_RECORD_DURATION_MS = 24 * 60 * 60 * 1000;

export function createLoginAttemptId(email: string, clientIp: string): string {
  const secret = process.env.AUTH_SECRET;

  if (!secret) {
    throw new Error("AUTH_SECRET must be set to enforce login rate limits.");
  }

  return createHmac("sha256", secret)
    .update(`${email}\0${clientIp}`)
    .digest("hex");
}

export async function isLoginBlocked(id: string): Promise<boolean> {
  const attempt = await prisma.loginAttempt.findUnique({ where: { id } });

  return Boolean(attempt?.blockedUntil && attempt.blockedUntil > new Date());
}

export async function recordFailedLogin(id: string): Promise<void> {
  const now = new Date();
  const windowThreshold = new Date(now.getTime() - WINDOW_DURATION_MS);
  const staleRecordThreshold = new Date(now.getTime() - STALE_RECORD_DURATION_MS);

  await prisma.$transaction(async (transaction) => {
    await transaction.loginAttempt.deleteMany({
      where: { updatedAt: { lt: staleRecordThreshold } },
    });

    const resetWindow = await transaction.loginAttempt.updateMany({
      where: {
        id,
        windowStartedAt: { lte: windowThreshold },
      },
      data: {
        failedAttempts: 1,
        windowStartedAt: now,
        blockedUntil: null,
      },
    });

    if (resetWindow.count === 0) {
      await transaction.loginAttempt.upsert({
        where: { id },
        create: {
          id,
          failedAttempts: 1,
          windowStartedAt: now,
        },
        update: {
          failedAttempts: { increment: 1 },
        },
      });
    }

    const attempt = await transaction.loginAttempt.findUniqueOrThrow({
      where: { id },
    });

    if (
      attempt.failedAttempts >= MAX_FAILED_ATTEMPTS &&
      (!attempt.blockedUntil || attempt.blockedUntil <= now)
    ) {
      await transaction.loginAttempt.update({
        where: { id },
        data: { blockedUntil: new Date(now.getTime() + BLOCK_DURATION_MS) },
      });
    }
  });
}

export async function clearLoginAttempts(id: string): Promise<void> {
  await prisma.loginAttempt.deleteMany({ where: { id } });
}
