import type { APIRoute } from "astro";
import { fetchObjectInfo } from "../../lib/api-service";

export const prerender = false;

export const GET: APIRoute = async (context) => {
  console.log("\n========== API ROUTE (GET) DEBUG ==========");

  const url = new URL(context.request.url);
  const objectName = url.searchParams.get("name");

  console.log("Full URL:", url.toString());
  console.log("Object name from query:", objectName);
  console.log("====================================\n");

  if (!objectName || objectName.trim() === "") {
    console.log("❌ ERROR: No valid object name");
    return new Response(
      JSON.stringify({
        error: "Object name parameter required",
      }),
      { status: 400, headers: { "Content-Type": "application/json" } },
    );
  }

  try {
    console.log(`✓ Calling fetchObjectInfo("${objectName}")`);
    const objectInfo = await fetchObjectInfo(objectName);

    if (!objectInfo) {
      console.log(`✗ No object info returned for "${objectName}"`);
      return new Response(
        JSON.stringify({ error: `Object "${objectName}" not found` }),
        { status: 404, headers: { "Content-Type": "application/json" } },
      );
    }

    console.log(`✓ Successfully fetched: ${objectName}`);
    return new Response(JSON.stringify(objectInfo), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("❌ Error fetching object:", error);
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
