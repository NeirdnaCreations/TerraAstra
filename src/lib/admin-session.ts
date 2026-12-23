import { randomBytes } from "crypto";
import type { APIContext } from "astro";

export const SESSION_COOKIE = "terraastra_admin";

// A session ends after this much inactivity, even if the browser still sends the cookie
const IDLE_TIMEOUT_MS = 12 * 60 * 60 * 1000;

// In memory on purpose: restarting the server logs the owner out
const sessions = new Map<string, number>();

export function createSession(): string {
  pruneExpiredSessions();
  const token = randomBytes(32).toString("base64url");
  sessions.set(token, Date.now());
  return token;
}

export function hasValidSession(cookies: APIContext["cookies"]): boolean {
  const token = cookies.get(SESSION_COOKIE)?.value;
  if (!token) return false;

  const lastActive = sessions.get(token);
  if (lastActive === undefined) return false;

  if (Date.now() - lastActive > IDLE_TIMEOUT_MS) {
    sessions.delete(token);
    return false;
  }

  sessions.set(token, Date.now());
  return true;
}


export function unauthorizedResponse(): Response {
  return new Response(
    JSON.stringify({
      message: "Session expired. Reload the page to log in again.",
    }),
    { status: 401, headers: { "Content-Type": "application/json" } },
  );
}

function pruneExpiredSessions(): void {
  const now = Date.now();
  for (const [token, lastActive] of sessions) {
    if (now - lastActive > IDLE_TIMEOUT_MS) {
      sessions.delete(token);
    }
  }
}
