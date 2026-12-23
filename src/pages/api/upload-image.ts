import type { APIRoute } from "astro";
import { writeFile, readFile, mkdir } from "fs/promises";
import { join } from "path";
import probeImageSize from "probe-image-size";
import {
  storeUploadedImage,
  enrichImageMetadata,
  validateImageUpload,
  detectImageType,
} from "../../lib/image-storage";
import type { AstroImage } from "../../lib/types";
import {
  hasValidSession,
  unauthorizedResponse,
} from "../../lib/admin-session";

// Mark as server-rendered, not static
export const prerender = false;

/**
 * POST /api/upload-image
 * Handles image uploads with metadata
 */
export const POST: APIRoute = async ({ request, cookies }) => {
  if (!hasValidSession(cookies)) {
    return unauthorizedResponse();
  }

  try {
    // Only accept multipart form data
    if (!request.headers.get("content-type")?.includes("multipart/form-data")) {
      return new Response(
        JSON.stringify({
          message: "Invalid content type. Expected multipart/form-data",
        }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    // Parse form data
    const formData = await request.formData();
    const imageFile = formData.get("imageFile") as File;
    const title = formData.get("title") as string;
    const objectName = formData.get("objectName") as string;
    const collectionsStr = formData.get("collections") as string;

    // Validate required fields
    if (!imageFile || !title || !objectName || !collectionsStr) {
      return new Response(
        JSON.stringify({ message: "Missing required fields" }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    // Parse collections array
    let collections: (
      | "messier"
      | "ngc"
      | "ic"
      | "barnard"
      | "caldwell"
      | "lbn"
      | "ldn"
      | "rcw"
      | "sh2"
      | "vdb"
      | "planetary"
      | "star"
    )[] = [];
    try {
      collections = JSON.parse(collectionsStr);
      if (!Array.isArray(collections) || collections.length === 0) {
        throw new Error("Collections must be a non-empty array");
      }
    } catch {
      return new Response(
        JSON.stringify({ message: "Invalid collections format" }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    const validation = validateImageUpload({
      title,
      objectName,
      collections,
      imageFile,
    });
    if (!validation.valid) {
      return new Response(
        JSON.stringify({ message: validation.errors.join(". ") }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    // Convert File to Buffer
    const arrayBuffer = await imageFile.arrayBuffer();
    const buffer = new Uint8Array(arrayBuffer);

    // The declared MIME type comes from the client, so check the actual bytes
    if (detectImageType(buffer) !== imageFile.type) {
      return new Response(
        JSON.stringify({
          message: "File content does not match its declared image type",
        }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    // Create image metadata
    const uploadData = {
      title,
      objectName,
      collections,
      imageFile,
    };

    const astroImage = await storeUploadedImage(uploadData);

    // Extract image dimensions using probe-image-size
    try {
      const result = await probeImageSize(buffer);
      if (result) {
        astroImage.width = result.width;
        astroImage.height = result.height;
      }
    } catch (err) {
      // Continue without dimensions if extraction fails
    }

    // Save file to public/images/
    const publicDir = join(process.cwd(), "public", "images");
    const filePath = join(
      publicDir,
      astroImage.id + "." + getFileExt(imageFile.type),
    );

    try {
      await mkdir(publicDir, { recursive: true });
      await writeFile(filePath, buffer as any);
    } catch (fileError) {
      console.error("Failed to save image file:", fileError);
      return new Response(
        JSON.stringify({ message: "Failed to save image file" }),
        { status: 500, headers: { "Content-Type": "application/json" } },
      );
    }

    // Enrich with Astronomy API data (server-side)
    const enrichedImage = await enrichImageMetadata(astroImage);

    // Load or create image index
    let imageIndex: (AstroImage & { apiData?: any })[] = [];
    const indexPath = join(publicDir, "index.json");

    try {
      const indexData = await readFile(indexPath, "utf-8");
      imageIndex = JSON.parse(indexData);
    } catch {
      // Index doesn't exist yet, start fresh
      imageIndex = [];
    }

    // Add new image to index
    imageIndex.push(enrichedImage);

    // Save updated index
    try {
      await writeFile(indexPath, JSON.stringify(imageIndex, null, 2));
    } catch (indexError) {
      console.error("Failed to update image index:", indexError);
      // Don't fail the upload if we can't save the index
    }

    // Return success response with metadata
    return new Response(
      JSON.stringify({
        success: true,
        message: "Image uploaded successfully",
        image: enrichedImage,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      },
    );
  } catch (error) {
    console.error("Upload error:", error);
    return new Response(
      JSON.stringify({
        message:
          error instanceof Error ? error.message : "Internal server error",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
};

function getFileExt(mimeType: string): string {
  const mimeMap: Record<string, string> = {
    "image/webp": "webp",
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/tiff": "tiff",
  };
  return mimeMap[mimeType] || "jpg";
}
