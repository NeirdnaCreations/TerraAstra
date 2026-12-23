import type { AstroImage } from "./types";

/**
 * Load all stored images from the index
 */
export async function getAllStoredImages(): Promise<
  (AstroImage & { apiData?: any })[]
> {
  try {
    // This is designed to work on both server and client
    const response = await fetch("/images/index.json");
    if (!response.ok) {
      console.warn("Image index not found");
      return [];
    }
    return await response.json();
  } catch (error) {
    console.error("Failed to load image index:", error);
    return [];
  }
}

/**
 * Get images by collection
 */
export async function getImagesByCollection(
  collection:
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
    | "star",
): Promise<(AstroImage & { apiData?: any })[]> {
  const images = await getAllStoredImages();
  return images.filter((img) => img.collections.includes(collection));
}

/**
 * Search images by object name or title
 */
export async function searchImages(
  query: string,
): Promise<(AstroImage & { apiData?: any })[]> {
  const images = await getAllStoredImages();
  const lowerQuery = query.toLowerCase();
  return images.filter(
    (img) =>
      img.objectName.toLowerCase().includes(lowerQuery) ||
      img.title.toLowerCase().includes(lowerQuery),
  );
}

/**
 * Get image by ID
 */
export async function getImageById(
  id: string,
): Promise<(AstroImage & { apiData?: any }) | null> {
  const images = await getAllStoredImages();
  return images.find((img) => img.id === id) || null;
}
