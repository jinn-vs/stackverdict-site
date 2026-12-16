import { sbInsert } from "@/lib/supabase";
import { bad, isEmail, readJson, str } from "../_utils";

export async function POST(req: Request) {
  const body = await readJson(req);
  if (!body) return bad("Invalid request");
  if (str(body.website)) return Response.json({ ok: true }); // honeypot: bots fill hidden fields
  const email = str(body.email, 254).toLowerCase();
  if (!isEmail(email)) return bad("Please enter a valid email.");
  try {
    const status = await sbInsert("newsletter_subscribers", { email, source: str(body.source, 60) || null });
    if (status === 409 || (status >= 200 && status < 300)) return Response.json({ ok: true });
    return bad("Could not subscribe right now.", 500);
  } catch (err) {
    console.error("[newsletter]", err);
    return bad("Could not subscribe right now.", 500);
  }
}
