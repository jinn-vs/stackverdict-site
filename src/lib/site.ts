/** All branding lives here (plus env). Change the name once and it updates everywhere. */
export const PRODUCTION_URL = "https://stackverdict.com";
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined) ??
  (process.env.NODE_ENV === "production" ? PRODUCTION_URL : "http://localhost:3000")
).replace(/\/$/, "");

export const SITE_NAME = "StackVerdict";
export const SITE_TAGLINE = "Honest SaaS reviews and side-by-side comparisons";
export const SITE_DESCRIPTION =
  "Compare SaaS tools side by side. Honest reviews, pricing breakdowns, alternatives and free calculators to help you pick the right software for your team.";
export const CONTACT_EMAIL = "hello@stackverdict.com";
export const SOCIALS: { label: string; href: string }[] = [
  // { label: "X", href: "https://x.com/stackverdict" },
  // { label: "LinkedIn", href: "https://www.linkedin.com/company/stackverdict" },
];

export const absoluteUrl = (path: string) =>
  path.startsWith("http") ? path : `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;

/** "Title · StackVerdict", unless the title already names the brand. */
export function brandTitle(title: string) {
  return new RegExp(SITE_NAME, "i").test(title) ? title : `${title} · ${SITE_NAME}`;
}

/** Search engines truncate around 160 characters; cut on a word boundary. */
export function brandDescription(text: string | null | undefined, max = 160) {
  const t = (text ?? "").replace(/\s+/g, " ").trim();
  if (t.length <= max) return t || SITE_DESCRIPTION;
  return `${t.slice(0, t.lastIndexOf(" ", max - 1)).replace(/[,;:.\s]+$/, "")}...`;
}

/** Current year, for "Best X in 2027" style titles. */
export const YEAR = new Date().getFullYear();
