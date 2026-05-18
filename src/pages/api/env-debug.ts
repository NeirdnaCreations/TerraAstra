import type { APIRoute } from "astro";

export const prerender = false;

export const GET: APIRoute = async () => {
  console.log("\n========== ENV DEBUG ==========");
  console.log("All import.meta.env keys:", Object.keys(import.meta.env));
  console.log(
    "import.meta.env.ASTRONOMY_API_ID:",
    import.meta.env.ASTRONOMY_API_ID,
  );
  console.log(
    "import.meta.env.ASTRONOMY_API_SECRET:",
    import.meta.env.ASTRONOMY_API_SECRET,
  );
  console.log("Full import.meta.env object:", import.meta.env);
  console.log("================================\n");

  return new Response(
    JSON.stringify(
      {
        apiId: import.meta.env.ASTRONOMY_API_ID || "NOT_FOUND",
        apiSecret: import.meta.env.ASTRONOMY_API_SECRET || "NOT_FOUND",
        allKeys: Object.keys(import.meta.env),
        fullEnv: import.meta.env,
      },
      null,
      2,
    ),
    { status: 200, headers: { "Content-Type": "application/json" } },
  );
};
