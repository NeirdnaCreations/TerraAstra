import type { APIRoute } from "astro";

export const prerender = false;

export const GET: APIRoute = async (context) => {
  console.log("\n========== SIMPLE TEST ==========");
  console.log("context.url:", context.url.toString());
  console.log("context.request.url:", context.request.url);

  const url1 = new URL(context.url);
  const url2 = new URL(context.request.url);

  console.log("From context.url - search:", url1.search);
  console.log("From request.url - search:", url2.search);
  console.log("From request.url - params:", [...url2.searchParams.entries()]);

  const name = url2.searchParams.get("name");
  console.log("name param:", name);
  console.log("================================\n");

  return new Response(
    JSON.stringify({
      contextUrl: context.url.toString(),
      requestUrl: context.request.url,
      search: url2.search,
      name: name,
      allParams: Object.fromEntries(url2.searchParams),
    }),
    { status: 200, headers: { "Content-Type": "application/json" } },
  );
};
