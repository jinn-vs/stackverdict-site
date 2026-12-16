import "server-only";

/** Tag on every content fetch; /api/revalidate purges it. */
export const BLOG_TAG = "content";
/** Fallback freshness when no webhook fires. */
const REVALIDATE_SECONDS = 300;

function env() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY are not set");
  return { url, key };
}

/**
 * Minimal PostgREST client. Uses the public anon key: row-level security
 * already limits it to published content.
 */
export async function sb<T>(path: string): Promise<T> {
  const { url, key } = env();
  const res = await fetch(`${url}/rest/v1/${path}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}`, Accept: "application/json" },
    next: { revalidate: REVALIDATE_SECONDS, tags: [BLOG_TAG] },
  });
  if (!res.ok) throw new Error(`Supabase ${path.split("?")[0]} failed: ${res.status} ${await res.text()}`);
  return (await res.json()) as T;
}

/** Call a public RPC (view counters). Never cached. */
export async function sbRpc(fn: string, body: Record<string, unknown>) {
  const { url, key } = env();
  await fetch(`${url}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
}

/**
 * Server-only writes (votes, newsletter, Get Listed) with the service role key.
 * Returns the HTTP status so callers can detect duplicates (409).
 */
export async function sbInsert(table: string, row: Record<string, unknown>, opts: { upsertOn?: string } = {}) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set");
  const qs = opts.upsertOn ? `?on_conflict=${opts.upsertOn}` : "";
  const res = await fetch(`${url}/rest/v1/${table}${qs}`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Prefer: opts.upsertOn ? "resolution=merge-duplicates,return=minimal" : "return=minimal",
    },
    body: JSON.stringify(row),
    cache: "no-store",
  });
  return res.status;
}
