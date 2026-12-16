import "server-only";
import { createHash } from "node:crypto";

export const bad = (error: string, status = 400) => Response.json({ error }, { status });

export async function readJson(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const body = await req.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export const str = (v: unknown, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : "");
export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
export const isUrl = (s: string) => /^https?:\/\/[^\s.]+\.[^\s]{2,}/i.test(s);

/** Anonymous visitor fingerprint: hashed IP + user agent + server secret. Raw IP is never stored. */
export function visitorHash(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
  const ua = req.headers.get("user-agent") ?? "";
  const salt = process.env.REVALIDATE_SECRET ?? "stackverdict";
  return createHash("sha256").update(`${salt}|${ip}|${ua}`).digest("hex");
}
