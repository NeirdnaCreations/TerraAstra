import type { AstroImage } from "./types";
import { fetchObjectInfo } from "./api-service";

export type { AstroImage };

/**
 * Image upload form data (user input)
 */
export interface ImageUploadData {
  title: string;
  objectName: string;
  collections: (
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
  )[];
  imageFile: File;
}

const COLLECTION_IDS = [
  "messier",
  "ngc",
  "ic",
  "barnard",
  "caldwell",
  "lbn",
  "ldn",
  "rcw",
  "sh2",
  "vdb",
  "planetary",
  "star",
];

/**
 * Generate a unique ID for the image.
 * Only [a-z0-9-] survives, so the ID is safe to use in a file path.
 */
function generateImageId(objectName: string, timestamp: number): string {
  const slug =
    objectName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "image";
  return `${slug}-${timestamp}`;
}

/**
 * Detect the image type from its leading bytes (magic numbers).
 * Returns null if the content is not a supported image format.
 */
export function detectImageType(bytes: Uint8Array): string | null {
  const matches = (signature: number[], offset = 0) =>
    signature.every((byte, i) => bytes[offset + i] === byte);

  if (matches([0xff, 0xd8, 0xff])) return "image/jpeg";
  if (matches([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  if (matches([0x52, 0x49, 0x46, 0x46]) && matches([0x57, 0x45, 0x42, 0x50], 8))
    return "image/webp";
  if (matches([0x49, 0x49, 0x2a, 0x00]) || matches([0x4d, 0x4d, 0x00, 0x2a]))
    return "image/tiff";

  return null;
}

/**
 * Process and store an uploaded image
 * Returns metadata that will be saved to the image index
 */
export async function storeUploadedImage(
  uploadData: ImageUploadData,
  destinationPath: string = "/images",
): Promise<AstroImage> {
  const timestamp = Date.now();
  const fileName = `${generateImageId(uploadData.objectName, timestamp)}.${getFileExtension(uploadData.imageFile.type)}`;
  const imagePath = `${destinationPath}/${fileName}`;

  // Get file metadata
  const fileSize = uploadData.imageFile.size;
  const { width, height } = await getImageDimensions(uploadData.imageFile);

  const astroImage: AstroImage = {
    id: generateImageId(uploadData.objectName, timestamp),
    title: uploadData.title,
    objectName: uploadData.objectName,
    collections: uploadData.collections,
    imagePath,
    uploadedAt: new Date().toISOString(),
    width,
    height,
    fileSize,
  };

  return astroImage;
}

/**
 * Enrich image metadata with Astronomy API data
 * (runs server-side to avoid exposing API credentials)
 */
export async function enrichImageMetadata(
  image: AstroImage,
): Promise<AstroImage & { apiData?: Record<string, any> }> {
  try {
    const objectInfo = await fetchObjectInfo(image.objectName);
    return {
      ...image,
      apiData: objectInfo || undefined,
    };
  } catch (error) {
    console.error(
      `Failed to enrich metadata for "${image.objectName}":`,
      error,
    );
    return image;
  }
}

/**
 * Get the file extension from a MIME type
 */
function getFileExtension(mimeType: string): string {
  const mimeMap: Record<string, string> = {
    "image/webp": "webp",
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/tiff": "tiff",
  };
  return mimeMap[mimeType] || "jpg";
}

/**
 * Extract image dimensions from a File (browser-only)
 * Returns placeholder if called on server
 */
function getImageDimensions(
  file: File,
): Promise<{ width: number; height: number }> {
  // This only works in the browser
  if (typeof FileReader === "undefined") {
    // Server-side: return placeholder dimensions
    return Promise.resolve({ width: 0, height: 0 });
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        resolve({ width: img.width, height: img.height });
      };
      img.onerror = () => {
        reject(new Error("Failed to read image dimensions"));
      };
      img.src = e.target?.result as string;
    };
    reader.onerror = () => {
      reject(new Error("Failed to read file"));
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Validate image upload
 */
export function validateImageUpload(data: Partial<ImageUploadData>): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!data.title?.trim()) {
    errors.push("Common name is required");
  }

  if (!data.objectName?.trim()) {
    errors.push("Scientific name is required");
  }

  if (!data.collections || data.collections.length === 0) {
    errors.push("At least one collection must be selected");
  } else if (data.collections.some((c) => !COLLECTION_IDS.includes(c))) {
    errors.push("Unknown collection selected");
  }

  if (!data.imageFile) {
    errors.push("Image file is required");
  } else {
    const validMimes = ["image/webp", "image/png", "image/jpeg", "image/tiff"];
    if (!validMimes.includes(data.imageFile.type)) {
      errors.push(`Invalid image format. Accepted: ${validMimes.join(", ")}`);
    }

    const maxSize = 50 * 1024 * 1024;
    if (data.imageFile.size > maxSize) {
      errors.push(`Image too large. Maximum size: ${maxSize / 1024 / 1024}MB`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
