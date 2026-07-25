import type { APIRoute } from "astro";
import {
  getCacheStats,
  clearCache,
  getAllCachedObjects,
} from "../../lib/cache-service";

export const prerender = false;

/**
 * GET /api/cache
 * Returns cache statistics and allows cache management
 *
 * Usage:
 * - GET /api/cache → Get stats
 * - GET /api/cache?action=clear → Clear all cache
 * - GET /api/cache?action=list → List all cached objects
 */
export const GET: APIRoute = async ({ request }) => {
  try {
    const url = new URL(request.url);
    const action = url.searchParams.get("action");

    // Clear all cache
    if (action === "clear") {
      await clearCache();
      const stats = await getCacheStats();
      return new Response(
        JSON.stringify({
          success: true,
          message: "Cache cleared successfully",
          stats,
        }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // List all cached objects
    if (action === "list") {
      try {
        const entries = await getAllCachedObjects();
        const stats = await getCacheStats();

        return new Response(
          JSON.stringify({
            success: true,
            totalEntries: stats.totalEntries,
            validEntries: stats.validEntries,
            expiredEntries: stats.expiredEntries,
            entries: entries.sort((a, b) =>
              a.objectName.localeCompare(b.objectName)
            ),
            cacheFile: stats.cacheFile,
          }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          }
        );
      } catch (error) {
        return new Response(
          JSON.stringify({
            success: false,
            message: "Could not read cache",
            error: error instanceof Error ? error.message : "Unknown error",
          }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          }
        );
      }
    }

    // Default: Return stats
    const stats = await getCacheStats();
    return new Response(
      JSON.stringify({
        success: true,
        message: "Cache is working (2-month TTL, single file)",
        stats,
        usage: {
          description: "Cache Statistics",
          examples: [
            "GET /api/cache - Get this info",
            "GET /api/cache?action=list - List all cached objects",
            "GET /api/cache?action=clear - Clear all cache",
          ],
        },
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("[CACHE] API error:", error);
    return new Response(
      JSON.stringify({
        success: false,
        message: "Cache API error",
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
};
