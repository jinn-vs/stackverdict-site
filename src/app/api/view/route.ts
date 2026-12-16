import { sbRpc } from "@/lib/supabase";
import { readJson, str } from "../_utils";

export async function POST(req: Request) {
  const body = await readJson(req);
  const slug = str(body?.slug, 200);
  if (!/^[a-z0-9-]+$/i.test(slug)) return new Response(null, { status: 204 });
  const fn = body?.type === "comparison" ? "increment_comparison_views" : "increment_software_views";
  await sbRpc(fn, { p_slug: slug }).catch(() => {});
  return new Response(null, { status: 204 });
}
