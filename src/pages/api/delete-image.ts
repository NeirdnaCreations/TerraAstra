import type { APIRoute } from "astro";
import { readFile, writeFile, unlink } from "fs/promises";
import { join } from "path";
import type { AstroImage } from "../../lib/types";
import {
  hasValidSession,
  unauthorizedResponse,
} from "../../lib/admin-session";

// Mark as server-rendered, not static
export const prerender = false;

// Only plain file names inside public/images, so no path traversal is possible
const FILE_NAME_PATTERN = /^[a-z0-9][a-z0-9._-]*$/i;

/**
 * POST /api/delete-image
 * Body: { "imagePath": "/images/<file>" }
 * Removes the image from index.json and deletes its file
 */
export const POST: APIRoute = async ({ request, cookies }) => {
  if (!hasValidSession(cookies)) {
    return unauthorizedResponse();
  }

  let imagePath: unknown;
  try {
    ({ imagePath } = await request.json());
  } catch {
    return jsonResponse({ message: "Invalid JSON body" }, 400);
  }

  if (typeof imagePath !== "string" || !imagePath.startsWith("/images/")) {
    return jsonResponse({ message: "imagePath is required" }, 400);
  }

  const fileName = imagePath.slice("/images/".length);
  if (!FILE_NAME_PATTERN.test(fileName)) {
    return jsonResponse({ message: "Invalid imagePath" }, 400);
  }

  const publicDir = join(process.cwd(), "public", "images");
  const indexPath = join(publicDir, "index.json");

  let imageIndex: AstroImage[];
  try {
    imageIndex = JSON.parse(await readFile(indexPath, "utf-8"));
    if (!Array.isArray(imageIndex)) throw new Error("Index is not an array");
  } catch {
    return jsonResponse({ message: "Image index not found" }, 404);
  }

  if (!imageIndex.some((img) => img.imagePath === imagePath)) {
    return jsonResponse({ message: "Image not found" }, 404);
  }

  // Update the index before removing the file, so the gallery never points at a missing file
  const remaining = imageIndex.filter((img) => img.imagePath !== imagePath);
  try {
    await writeFile(indexPath, JSON.stringify(remaining, null, 2));
  } catch (indexError) {
    console.error("Failed to update image index:", indexError);
    return jsonResponse({ message: "Failed to update image index" }, 500);
  }

  try {
    await unlink(join(publicDir, fileName));
  } catch (fileError) {
    // The index no longer references the file, so a leftover file is harmless
    console.error(`Failed to delete image file "${fileName}":`, fileError);
  }

  return jsonResponse({ success: true, message: "Image deleted" }, 200);
};

function jsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
