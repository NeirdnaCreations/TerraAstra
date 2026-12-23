import type { APIRoute } from "astro";
import bcryptjs from "bcryptjs";
import { SESSION_COOKIE, createSession } from "../../lib/admin-session";

// Mark as server-rendered, not static
export const prerender = false;

/**
 * POST /api/verify-upload-password
 * Verifies the upload password and starts an admin session.
 * The session cookie has no expiry, so it is removed when the browser session ends.
 */
export const POST: APIRoute = async ({ request, cookies }) => {
  try {
    const { password } = await request.json();

    if (!password) {
      return new Response(JSON.stringify({ message: "Password is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Get hashed password from environment
    const UPLOAD_PASSWORD_HASH = process.env.UPLOAD_PASSWORD_HASH;

    if (!UPLOAD_PASSWORD_HASH) {
      console.error("UPLOAD_PASSWORD_HASH not set in environment");
      return new Response(
        JSON.stringify({ message: "Server configuration error" }),
        { status: 500, headers: { "Content-Type": "application/json" } },
      );
    }

    // Compare password with hash
    const isValid = await bcryptjs.compare(password, UPLOAD_PASSWORD_HASH);

    if (!isValid) {
      return new Response(JSON.stringify({ message: "Invalid password" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    cookies.set(SESSION_COOKIE, createSession(), {
      path: "/",
      httpOnly: true,
      sameSite: "strict",
      secure: import.meta.env.PROD,
    });

    return new Response(
      JSON.stringify({ success: true, message: "Password verified" }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  } catch (error) {
    console.error("Password verification error:", error);
    return new Response(
      JSON.stringify({
        message:
          error instanceof Error ? error.message : "Internal server error",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
};
