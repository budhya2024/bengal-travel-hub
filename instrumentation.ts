/**
 * Runs once when the Next.js server starts. Validates the environment so a
 * misconfigured deployment fails immediately with a clear message.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.NEXT_PHASE === "phase-production-build") return;
  const { getEnv } = await import("@/lib/server/env");
  const env = getEnv();
  console.info(
    `[startup] env OK — NODE_ENV=${env.NODE_ENV}, images=${env.IMAGE_PROVIDER ?? "disabled"}, email=${
      env.NODE_ENV === "production" ? "enabled" : "disabled (non-production)"
    }`
  );
}
