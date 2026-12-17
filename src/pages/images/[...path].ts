import type { APIRoute } from "astro";
import { readFile } from "fs/promises";
import { extname, resolve, sep } from "path";

// Serve uploads from disk at runtime, since files in public/images are not part of the build output
export const prerender = false;

const CONTENT_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".tiff": "image/tiff",
  ".json": "application/json",
};

/**
 * GET /images/:path
 * Serves uploaded images and index.json from public/images
 */
export const GET: APIRoute = async ({ params }) => {
  const imagesDir = resolve(process.cwd(), "public", "images");
  const filePath = resolve(imagesDir, params.path ?? "");

  if (!filePath.startsWith(imagesDir + sep)) {
    return new Response("Not found", { status: 404 });
  }

  const contentType = CONTENT_TYPES[extname(filePath).toLowerCase()];
  if (!contentType) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const data = await readFile(filePath);
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": contentType,
        // index.json changes on every upload, so it must not be cached
        "Cache-Control":
          contentType === "application/json"
            ? "no-cache"
            : "public, max-age=86400",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
};
