import assert from "node:assert/strict";
import { test } from "node:test";
import { prisma } from "../prisma.ts";
import {
  clearLoginAttempts,
  createLoginAttemptId,
  isLoginBlocked,
  recordFailedLogin,
} from "./login-rate-limit.ts";

test("blocks the fifth failed attempt for the same email and client IP", async () => {
  const email = `rate-limit-${process.pid}@example.invalid`;
  const sameClientId = createLoginAttemptId(email, "192.0.2.10");
  const otherClientId = createLoginAttemptId(email, "192.0.2.11");

  await clearLoginAttempts(sameClientId);
  await clearLoginAttempts(otherClientId);

  try {
    for (let attempt = 1; attempt < 5; attempt += 1) {
      await recordFailedLogin(sameClientId);
      assert.equal(await isLoginBlocked(sameClientId), false);
    }

    await recordFailedLogin(sameClientId);

    assert.equal(await isLoginBlocked(sameClientId), true);
    assert.equal(await isLoginBlocked(otherClientId), false);
  } finally {
    await clearLoginAttempts(sameClientId);
    await clearLoginAttempts(otherClientId);
    await prisma.$disconnect();
  }
});
