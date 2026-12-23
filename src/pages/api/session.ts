import type { APIRoute } from "astro";
import { hasValidSession } from "../../lib/admin-session";

// Mark as server-rendered, not static
export const prerender = false;

/**
 * GET /api/session
 * Reports whether the browser has a valid admin session
 */
export const GET: APIRoute = async ({ cookies }) => {
  return new Response(
    JSON.stringify({ authenticated: hasValidSession(cookies) }),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      },
    },
  );
};
