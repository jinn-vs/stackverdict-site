import { revalidateTag } from "next/cache";
import { BLOG_TAG } from "@/lib/supabase";

/**
 * Supabase webhook target. Add a Database Webhook on the tables
 * article, software, software_pricing, software_categories and comparisons
 * that POSTs here with header `x-revalidate-secret: <REVALIDATE_SECRET>`,
 * so published changes appear instantly instead of waiting up to 5 minutes.
 */
export async function POST(request: Request) {
  const secret = request.headers.get("x-revalidate-secret");
  if (!process.env.REVALIDATE_SECRET || secret !== process.env.REVALIDATE_SECRET) {
    return new Response("Unauthorized", { status: 401 });
  }
  revalidateTag(BLOG_TAG, { expire: 0 });
  return Response.json({ revalidated: true, now: Date.now() });
}
