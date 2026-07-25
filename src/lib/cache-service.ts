import type { CelestialObject } from "./types";

// Only available on server
const isServer = typeof window === "undefined";

let CACHE_DIR = "";
let CACHE_FILE = "";

async function initPaths() {
  if (!isServer) return;
  const path = await import("path");
  CACHE_DIR = path.join(process.cwd(), "public", "cache");
  CACHE_FILE = path.join(CACHE_DIR, "objects.json");
}

const CACHE_TTL = 2 * 30 * 24 * 60 * 60 * 1000; // 2 months in milliseconds

interface CacheEntry {
  objectName: string;
  data: CelestialObject;
  timestamp: number;
}

interface CacheData {
  [key: string]: CacheEntry;
}

async function ensureCacheDir(): Promise<void> {
  if (!isServer) return;
  try {
    const path = await import("path");
    const fs = await import("fs/promises");
    const dir = path.join(process.cwd(), "public", "cache");
    await fs.mkdir(dir, { recursive: true });
  } catch (error) {
    console.warn("[Cache] Could not create cache directory:", error);
  }
}

async function loadCache(): Promise<CacheData> {
  if (!isServer) return {};
  try {
    const path = await import("path");
    const fs = await import("fs/promises");
    await ensureCacheDir();
    const cacheFile = path.join(process.cwd(), "public", "cache", "objects.json");
    const data = await fs.readFile(cacheFile, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    console.warn("[Cache] Error loading cache:", error);
    return {};
  }
}

async function saveCache(cache: CacheData): Promise<void> {
  if (!isServer) return;
  try {
    const path = await import("path");
    const fs = await import("fs/promises");
    await ensureCacheDir();
    const cacheFile = path.join(process.cwd(), "public", "cache", "objects.json");
    await fs.writeFile(cacheFile, JSON.stringify(cache, null, 2), "utf-8");
  } catch (error) {
    console.error("[Cache] Error saving cache:", error);
  }
}

function getCacheKey(objectName: string): string {
  return objectName.toLowerCase().trim();
}

function isValid(entry: CacheEntry): boolean {
  const age = Date.now() - entry.timestamp;
  return age < CACHE_TTL;
}

export async function getCachedObject(
  objectName: string
): Promise<CelestialObject | null> {
  if (!isServer) return null;
  try {
    const cache = await loadCache();
    const key = getCacheKey(objectName);
    const entry = cache[key];

    if (!entry) {
      console.log(`[Cache] No entry for: ${objectName}`);
      return null;
    }

    if (!isValid(entry)) {
      console.log(`[Cache] Entry expired for: ${objectName}`);
      delete cache[key];
      await saveCache(cache);
      return null;
    }

    console.log(`[Cache] Cache hit for: ${objectName}`);
    return entry.data;
  } catch (error) {
    console.error("[Cache] Error retrieving cached object:", error);
    return null;
  }
}

export async function cacheObject(
  objectName: string,
  object: CelestialObject
): Promise<void> {
  if (!isServer) return;
  try {
    const cache = await loadCache();
    const key = getCacheKey(objectName);

    cache[key] = {
      objectName: key,
      data: object,
      timestamp: Date.now(),
    };

    await saveCache(cache);
    console.log(`[Cache] Cached object: ${objectName}`);
  } catch (error) {
    console.error("[Cache] Error caching object:", error);
  }
}

export async function clearCache(): Promise<void> {
  if (!isServer) return;
  try {
    const path = await import("path");
    const fs = await import("fs/promises");
    const cacheFile = path.join(process.cwd(), "public", "cache", "objects.json");
    await fs.unlink(cacheFile);
    console.log("[Cache] Cache cleared");
  } catch (error) {
    console.warn("[Cache] Error clearing cache:", error);
  }
}

export async function getCacheStats(): Promise<{
  totalEntries: number;
  validEntries: number;
  expiredEntries: number;
  cacheFile: string;
}> {
  if (!isServer) {
    return {
      totalEntries: 0,
      validEntries: 0,
      expiredEntries: 0,
      cacheFile: "",
    };
  }
  try {
    const path = await import("path");
    const cache = await loadCache();
    let validEntries = 0;
    let expiredEntries = 0;

    Object.values(cache).forEach((entry) => {
      if (isValid(entry)) {
        validEntries++;
      } else {
        expiredEntries++;
      }
    });

    const cacheFile = path.join(process.cwd(), "public", "cache", "objects.json");

    return {
      totalEntries: Object.keys(cache).length,
      validEntries,
      expiredEntries,
      cacheFile,
    };
  } catch (error) {
    console.error("[Cache] Error getting cache stats:", error);
    return {
      totalEntries: 0,
      validEntries: 0,
      expiredEntries: 0,
      cacheFile: "",
    };
  }
}

export async function getAllCachedObjects(): Promise<
  {
    objectName: string;
    cachedAt: string;
    age: string;
    valid: boolean;
  }[]
> {
  if (!isServer) return [];
  try {
    const cache = await loadCache();
    const results: {
      objectName: string;
      cachedAt: string;
      age: string;
      valid: boolean;
    }[] = [];

    Object.entries(cache).forEach(([key, entry]) => {
      const valid = isValid(entry);
      const age = Date.now() - entry.timestamp;
      const days = Math.floor(age / (24 * 60 * 60 * 1000));
      const hours = Math.floor(
        (age % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000)
      );

      results.push({
        objectName: key,
        cachedAt: new Date(entry.timestamp).toISOString(),
        age: `${days}d ${hours}h ago`,
        valid,
      });
    });

    return results;
  } catch (error) {
    console.error("[Cache] Error getting cached objects:", error);
    return [];
  }
}
