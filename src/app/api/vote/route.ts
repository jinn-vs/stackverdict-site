import { getSoftware } from "@/lib/software";
import { sbInsert } from "@/lib/supabase";
import { bad, readJson, str, visitorHash } from "../_utils";

export async function POST(req: Request) {
  const body = await readJson(req);
  if (!body) return bad("Invalid request");
  const rating = Number(body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return bad("Rating must be 1 to 5.");
  const tool = await getSoftware(str(body.slug, 200)).catch(() => null);
  if (!tool) return bad("Unknown tool.", 404);
  try {
    // One vote per visitor per tool; voting again updates the earlier vote.
    const status = await sbInsert(
      "software_votes",
      { software_id: tool.id, rating, voter_hash: visitorHash(req) },
      { upsertOn: "software_id,voter_hash" },
    );
    if (status >= 200 && status < 300) return Response.json({ ok: true });
    return bad("Could not save vote.", 500);
  } catch (err) {
    console.error("[vote]", err);
    return bad("Could not save vote.", 500);
  }
}
