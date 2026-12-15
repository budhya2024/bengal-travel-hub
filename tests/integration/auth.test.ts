import { beforeEach, describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, tables as t } from "@/lib/server/db";
import { hashPassword } from "@/lib/server/password";
import {
  SESSION_COOKIE,
  authenticate,
  changePassword,
  createSession,
  deleteSessionByToken,
  getSessionByToken,
  requireAdmin,
} from "@/lib/server/auth";
import { truncateAll } from "../helpers/db";

async function makeAdmin(email = "admin@hub.test", password = "correct-pass") {
  const [user] = await getDb().insert(t.adminUsers).values({ email, passwordHash: await hashPassword(password) }).returning();
  return user;
}

const requestWithCookie = (token?: string) =>
  new NextRequest("http://hub.test/api/admin/data", { headers: token ? { cookie: `${SESSION_COOKIE}=${token}` } : {} });

beforeEach(async () => {
  await truncateAll();
});

describe("authenticate", () => {
  it("accepts the right password, rejects wrong password and unknown user", async () => {
    const user = await makeAdmin();
    expect(await authenticate("admin@hub.test", "correct-pass")).toEqual({ id: user.id, email: "admin@hub.test" });
    expect(await authenticate("admin@hub.test", "wrong-pass")).toBeNull();
    expect(await authenticate("nobody@hub.test", "correct-pass")).toBeNull();
  });

  it("takes similar time for unknown users (no user enumeration by timing)", async () => {
    await makeAdmin();
    const time = async (email: string) => {
      const start = performance.now();
      await authenticate(email, "wrong-pass");
      return performance.now() - start;
    };
    await time("warmup@hub.test");
    const known = await time("admin@hub.test");
    const unknown = await time("nobody@hub.test");
    expect(unknown).toBeGreaterThan(known * 0.4);
  });
});

describe("sessions", () => {
  it("creates an opaque token; only its hash is stored", async () => {
    const user = await makeAdmin();
    const { token, maxAge } = await createSession(user.id, { userAgent: "UA", ip: "1.2.3.4" });
    expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(maxAge).toBe(7 * 86_400);
    const rows = await getDb().select().from(t.adminSessions);
    expect(rows).toHaveLength(1);
    expect(rows[0].id).not.toBe(token);
    expect(rows[0]).toMatchObject({ userAgent: "UA", ip: "1.2.3.4" });
  });

  it("resolves a valid token and rejects unknown/oversized/missing tokens", async () => {
    const user = await makeAdmin();
    const { token } = await createSession(user.id, {});
    expect(await getSessionByToken(token)).toMatchObject({ userId: user.id, email: "admin@hub.test" });
    expect(await getSessionByToken("forged")).toBeNull();
    expect(await getSessionByToken("x".repeat(500))).toBeNull();
    expect(await getSessionByToken(undefined)).toBeNull();
  });

  it("expired sessions are rejected and removed", async () => {
    const user = await makeAdmin();
    const { token } = await createSession(user.id, {});
    await getDb().update(t.adminSessions).set({ expiresAt: new Date(Date.now() - 1000) });
    expect(await getSessionByToken(token)).toBeNull();
    expect(await getDb().$count(t.adminSessions)).toBe(0);
  });

  it("creating a session cleans up other expired sessions", async () => {
    const user = await makeAdmin();
    await createSession(user.id, {});
    await getDb().update(t.adminSessions).set({ expiresAt: new Date(Date.now() - 1000) });
    await createSession(user.id, {});
    expect(await getDb().$count(t.adminSessions)).toBe(1);
  });

  it("logout deletes the session", async () => {
    const user = await makeAdmin();
    const { token } = await createSession(user.id, {});
    await deleteSessionByToken(token);
    expect(await getSessionByToken(token)).toBeNull();
  });

  it("deleting the admin user cascades to sessions", async () => {
    const user = await makeAdmin();
    await createSession(user.id, {});
    await getDb().delete(t.adminUsers).where(eq(t.adminUsers.id, user.id));
    expect(await getDb().$count(t.adminSessions)).toBe(0);
  });
});

describe("requireAdmin", () => {
  it("returns the session for a valid cookie, 401 otherwise", async () => {
    const user = await makeAdmin();
    const { token } = await createSession(user.id, {});
    await expect(requireAdmin(requestWithCookie(token))).resolves.toMatchObject({ userId: user.id });
    await expect(requireAdmin(requestWithCookie())).rejects.toMatchObject({ status: 401 });
    await expect(requireAdmin(requestWithCookie("forged"))).rejects.toMatchObject({ status: 401 });
  });
});

describe("changePassword", () => {
  it("requires the current password", async () => {
    const user = await makeAdmin();
    const { token } = await createSession(user.id, {});
    const session = (await getSessionByToken(token))!;
    expect(await changePassword(session, "wrong", "new-password-1")).toBe(false);
    expect(await authenticate("admin@hub.test", "correct-pass")).not.toBeNull();
  });

  it("updates the hash and signs out every other session (keeps the current one)", async () => {
    const user = await makeAdmin();
    const current = await createSession(user.id, {});
    const other = await createSession(user.id, {});
    const session = (await getSessionByToken(current.token))!;

    expect(await changePassword(session, "correct-pass", "new-password-1")).toBe(true);
    expect(await authenticate("admin@hub.test", "correct-pass")).toBeNull();
    expect(await authenticate("admin@hub.test", "new-password-1")).not.toBeNull();
    expect(await getSessionByToken(current.token)).not.toBeNull();
    expect(await getSessionByToken(other.token)).toBeNull();
  });
});
