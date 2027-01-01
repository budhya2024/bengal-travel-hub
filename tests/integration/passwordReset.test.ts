import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import {
  authenticate,
  createPasswordReset,
  createSession,
  getSessionByToken,
  isResetTokenValid,
  resetPasswordWithToken,
} from "@/lib/server/auth";
import { getDb, tables as t } from "@/lib/server/db";
import { hashPassword } from "@/lib/server/password";
import { truncateAll } from "../helpers/db";

const EMAIL = "owner@hub.test";

beforeEach(async () => {
  await truncateAll();
  await getDb().insert(t.adminUsers).values({ email: EMAIL, passwordHash: await hashPassword("old-password-1") });
});

describe("password reset", () => {
  it("unknown email → no link, nothing stored", async () => {
    expect(await createPasswordReset("nobody@hub.test", "1.2.3.4")).toBeNull();
    expect(await getDb().select().from(t.adminPasswordResets)).toHaveLength(0);
  });

  it("stores only a hash of the token", async () => {
    const reset = await createPasswordReset(EMAIL, "1.2.3.4");
    const [row] = await getDb().select().from(t.adminPasswordResets);
    expect(row.id).not.toBe(reset!.token);
    expect(row.id).toMatch(/^[0-9a-f]{64}$/);
    expect(row.ip).toBe("1.2.3.4");
  });

  it("sets the new password, works once, and signs out every session", async () => {
    const [user] = await getDb().select().from(t.adminUsers);
    const session = await createSession(user.id, {});
    const reset = await createPasswordReset(EMAIL, null);
    expect(await isResetTokenValid(reset!.token)).toBe(true);

    expect(await resetPasswordWithToken(reset!.token, "new-password-2")).toBe(true);
    expect(await authenticate(EMAIL, "new-password-2")).not.toBeNull();
    expect(await authenticate(EMAIL, "old-password-1")).toBeNull();
    expect(await getSessionByToken(session.token)).toBeNull();

    // Single use.
    expect(await isResetTokenValid(reset!.token)).toBe(false);
    expect(await resetPasswordWithToken(reset!.token, "third-password-3")).toBe(false);
    expect(await authenticate(EMAIL, "new-password-2")).not.toBeNull();
  });

  it("a newer link replaces the older one", async () => {
    const first = await createPasswordReset(EMAIL, null);
    const second = await createPasswordReset(EMAIL, null);
    expect(await isResetTokenValid(first!.token)).toBe(false);
    expect(await isResetTokenValid(second!.token)).toBe(true);
  });

  it("expired and made-up links don't work", async () => {
    const reset = await createPasswordReset(EMAIL, null);
    await getDb().update(t.adminPasswordResets).set({ expiresAt: new Date(Date.now() - 1000) }).where(eq(t.adminPasswordResets.userId, 1));
    expect(await isResetTokenValid(reset!.token)).toBe(false);
    expect(await resetPasswordWithToken(reset!.token, "new-password-2")).toBe(false);
    expect(await isResetTokenValid("made-up-token-made-up-token")).toBe(false);
    expect(await isResetTokenValid("")).toBe(false);
    expect(await authenticate(EMAIL, "old-password-1")).not.toBeNull();
  });
});
