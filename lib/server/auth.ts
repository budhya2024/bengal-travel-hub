import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { and, eq, lt, ne } from "drizzle-orm";
import type { NextRequest } from "next/server";
import { getDb, tables as t } from "@/lib/server/db";
import { getEnv, isSecureCookie } from "@/lib/server/env";
import { HttpError } from "@/lib/server/http";
import { getDummyHash, hashPassword, verifyPassword } from "@/lib/server/password";

export const SESSION_COOKIE = "bth_admin_session";

export interface AdminSession {
  sessionId: string;
  userId: number;
  email: string;
}

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

export function sessionCookieOptions(maxAgeSeconds: number) {
  return {
    httpOnly: true,
    secure: isSecureCookie(),
    sameSite: "lax" as const,
    path: "/",
    maxAge: maxAgeSeconds,
  };
}

/** Verifies credentials. Runs a hash comparison even for unknown emails to avoid timing leaks. */
export async function authenticate(email: string, password: string): Promise<{ id: number; email: string } | null> {
  const db = getDb();
  const [user] = await db.select().from(t.adminUsers).where(eq(t.adminUsers.email, email)).limit(1);
  if (!user) {
    await verifyPassword(password, await getDummyHash());
    return null;
  }
  return (await verifyPassword(password, user.passwordHash)) ? { id: user.id, email: user.email } : null;
}

export async function createSession(
  userId: number,
  meta: { userAgent?: string | null; ip?: string | null }
): Promise<{ token: string; maxAge: number }> {
  const db = getDb();
  const days = getEnv().ADMIN_SESSION_DAYS;
  const maxAge = days * 86_400;
  const token = randomBytes(32).toString("base64url");
  await db.insert(t.adminSessions).values({
    id: sha256(token),
    userId,
    expiresAt: new Date(Date.now() + maxAge * 1000),
    userAgent: meta.userAgent?.slice(0, 300) ?? null,
    ip: meta.ip ?? null,
  });
  // Opportunistic cleanup of expired sessions.
  await db.delete(t.adminSessions).where(lt(t.adminSessions.expiresAt, new Date()));
  return { token, maxAge };
}

export async function getSessionByToken(token: string | undefined): Promise<AdminSession | null> {
  if (!token || token.length > 200) return null;
  const db = getDb();
  const [row] = await db
    .select({
      sessionId: t.adminSessions.id,
      userId: t.adminSessions.userId,
      expiresAt: t.adminSessions.expiresAt,
      email: t.adminUsers.email,
    })
    .from(t.adminSessions)
    .innerJoin(t.adminUsers, eq(t.adminUsers.id, t.adminSessions.userId))
    .where(eq(t.adminSessions.id, sha256(token)))
    .limit(1);
  if (!row) return null;
  if (row.expiresAt.getTime() <= Date.now()) {
    await db.delete(t.adminSessions).where(eq(t.adminSessions.id, row.sessionId));
    return null;
  }
  return { sessionId: row.sessionId, userId: row.userId, email: row.email };
}

export async function deleteSessionByToken(token: string | undefined): Promise<void> {
  if (!token) return;
  await getDb().delete(t.adminSessions).where(eq(t.adminSessions.id, sha256(token)));
}

/** Returns the signed-in admin or throws a 401 HttpError. */
export async function requireAdmin(request: NextRequest): Promise<AdminSession> {
  const session = await getSessionByToken(request.cookies.get(SESSION_COOKIE)?.value);
  if (!session) throw new HttpError(401, "Your session has expired. Please sign in again.");
  return session;
}

/** Changes the password and signs out every other session of that admin. */
export async function changePassword(
  session: AdminSession,
  currentPassword: string,
  newPassword: string
): Promise<boolean> {
  const db = getDb();
  const [user] = await db.select().from(t.adminUsers).where(eq(t.adminUsers.id, session.userId)).limit(1);
  if (!user || !(await verifyPassword(currentPassword, user.passwordHash))) return false;
  await db.transaction(async (tx) => {
    await tx
      .update(t.adminUsers)
      .set({ passwordHash: await hashPassword(newPassword) })
      .where(eq(t.adminUsers.id, user.id));
    await tx
      .delete(t.adminSessions)
      .where(and(eq(t.adminSessions.userId, user.id), ne(t.adminSessions.id, session.sessionId)));
  });
  return true;
}
