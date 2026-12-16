import { sbInsert } from "@/lib/supabase";
import { bad, isEmail, isUrl, readJson, str } from "../_utils";

export async function POST(req: Request) {
  const body = await readJson(req);
  if (!body) return bad("Invalid request");
  if (str(body.company_site)) return Response.json({ ok: true }); // honeypot
  const row = {
    tool_name: str(body.tool_name, 120),
    website_url: str(body.website_url, 300),
    email: str(body.email, 254).toLowerCase(),
    category: str(body.category, 120) || null,
    message: str(body.message, 2000) || null,
  };
  if (!row.tool_name) return bad("Tool name is required.");
  if (!isUrl(row.website_url)) return bad("Please enter the full website URL (https://...).");
  if (!isEmail(row.email)) return bad("Please enter a valid email.");
  try {
    const status = await sbInsert("listing_requests", row);
    if (status >= 200 && status < 300) return Response.json({ ok: true });
    return bad("Could not send right now.", 500);
  } catch (err) {
    console.error("[listing]", err);
    return bad("Could not send right now.", 500);
  }
}
