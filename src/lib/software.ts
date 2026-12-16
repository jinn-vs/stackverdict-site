import "server-only";
import { cache } from "react";
import { processArticleHtml } from "./blog-html";
import { sb } from "./supabase";

// Tables: software, software_categories, software_pricing, software_alternatives, comparisons

export interface SoftwareCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  sortOrder: number;
  isFeatured: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  toolCount: number;
}

export interface Faq {
  question: string;
  answer: string;
}

export interface PricingPlan {
  id: string;
  planName: string;
  price: number | null;
  currency: string;
  billingCycle: "monthly" | "yearly" | "one-time" | "free" | "custom";
  description: string | null;
  features: string[];
  isPopular: boolean;
}

/** Fields needed for cards, filters and the compare builder. */
export interface SoftwareSummary {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  shortDescription: string | null;
  logo: string | null;
  websiteUrl: string | null;
  visitUrl: string | null; // affiliate link if set, else website
  category: { id: string; name: string; slug: string } | null;
  platforms: string[];
  freePlan: boolean;
  freeTrial: boolean;
  apiAvailable: boolean;
  startingPrice: number | null;
  pricingNote: string | null;
  editorRating: number | null;
  ratingAvg: number;
  ratingCount: number;
  isVerified: boolean;
  isEditorPick: boolean;
  isFeatured: boolean;
  views: number;
  createdAt: string;
  updatedAt: string;
}

export interface Software extends SoftwareSummary {
  overview: string; // sanitized HTML
  whyChoose: string;
  summary: string;
  coverImage: string | null;
  company: {
    name: string | null;
    headquarters: string | null;
    foundedYear: number | null;
    about: string | null;
    linkedin: string | null;
    socials: Record<string, string>;
  };
  keyFeatures: string[];
  useCases: string[];
  pros: string[];
  cons: string[];
  faqs: Faq[];
  screenshots: string[];
  deployment: string[];
  languages: string[];
  integrations: string[];
  securityCompliance: string[];
  supportChannels: string[];
  usedBy: string[];
  customizationLevel: string | null;
  pricing: PricingPlan[];
  author: { name: string; bio: string | null; avatar: string | null } | null;
  seo: { title: string; description: string; keywords: string | null };
}

export interface ComparisonRow {
  label: string;
  a: string | number | null;
  b: string | number | null;
}

export interface ComparisonSummary {
  id: string;
  title: string;
  slug: string;
  headline: string | null;
  summary: string | null;
  image: string | null;
  categoryId: string | null;
  a: { id: string; name: string; slug: string; logo: string | null };
  b: { id: string; name: string; slug: string; logo: string | null };
  views: number;
  createdAt: string;
  updatedAt: string;
}

export interface Comparison extends ComparisonSummary {
  verdict: string;
  content: string;
  keyDifferences: ComparisonRow[];
  prosCons: ComparisonRow[];
  scores: ComparisonRow[];
  winner: "a" | "b" | "tie" | null;
  bestForA: string | null;
  bestForB: string | null;
  faqs: Faq[];
  author: { name: string; bio: string | null; avatar: string | null } | null;
  seo: { title: string; description: string; keywords: string | null };
}

/* ───────────────────────── helpers ───────────────────────── */

const arr = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x) => typeof x === "string" && x.trim()) : []);
const num = (v: unknown): number | null => (v === null || v === undefined || v === "" ? null : Number(v));
const html = (v: string | null | undefined) => (v ? processArticleHtml(v).html : "");
const okSlug = (s: string) => /^[a-z0-9-]{1,200}$/i.test(s);

type Row = Record<string, unknown> & {
  category?: { id: string; name: string; slug: string } | null;
  author?: { name: string; bio: string | null; avatar_url: string | null } | null;
};

const SUMMARY_COLS =
  "id,name,slug,tagline,short_description,logo_url,website_url,affiliate_url,platforms,free_plan,free_trial,api_available,starting_price,pricing_note,editor_rating,rating_avg,rating_count,is_verified,is_editor_pick,is_featured,views_count,created_at,updated_at,category:software_categories(id,name,slug)";

function toSummary(r: Row): SoftwareSummary {
  return {
    id: r.id as string,
    name: r.name as string,
    slug: r.slug as string,
    tagline: (r.tagline as string) || null,
    shortDescription: (r.short_description as string) || null,
    logo: (r.logo_url as string) || null,
    websiteUrl: (r.website_url as string) || null,
    visitUrl: (r.affiliate_url as string) || (r.website_url as string) || null,
    category: r.category ?? null,
    platforms: arr(r.platforms),
    freePlan: Boolean(r.free_plan),
    freeTrial: Boolean(r.free_trial),
    apiAvailable: Boolean(r.api_available),
    startingPrice: num(r.starting_price),
    pricingNote: (r.pricing_note as string) || null,
    editorRating: num(r.editor_rating),
    ratingAvg: Number(r.rating_avg ?? 0),
    ratingCount: Number(r.rating_count ?? 0),
    isVerified: Boolean(r.is_verified),
    isEditorPick: Boolean(r.is_editor_pick),
    isFeatured: Boolean(r.is_featured),
    views: Number(r.views_count ?? 0),
    createdAt: r.created_at as string,
    updatedAt: (r.updated_at as string) ?? (r.created_at as string),
  };
}

/** The score shown on cards: editor rating first, community average as fallback. */
export const displayRating = (s: Pick<SoftwareSummary, "editorRating" | "ratingAvg" | "ratingCount">) =>
  s.editorRating ?? (s.ratingCount > 0 ? s.ratingAvg : null);

export function priceLabel(s: Pick<SoftwareSummary, "startingPrice" | "freePlan" | "pricingNote">) {
  if (s.startingPrice !== null) return `From $${s.startingPrice % 1 ? s.startingPrice.toFixed(2) : s.startingPrice}${s.pricingNote ? ` ${s.pricingNote}` : "/mo"}`;
  if (s.freePlan) return "Free plan available";
  return "Contact for pricing";
}

/* ───────────────────────── categories ───────────────────────── */

export const getSoftwareCategories = cache(async (): Promise<SoftwareCategory[]> => {
  const [cats, tools] = await Promise.all([
    sb<Row[]>("software_categories?select=*&order=sort_order.asc,name.asc"),
    getAllSoftware(),
  ]);
  return cats.map((c) => ({
    id: c.id as string,
    name: c.name as string,
    slug: c.slug as string,
    description: (c.description as string) || null,
    icon: (c.icon as string) || null,
    sortOrder: Number(c.sort_order ?? 0),
    isFeatured: Boolean(c.is_featured),
    seoTitle: (c.seo_title as string) || null,
    seoDescription: (c.seo_description as string) || null,
    toolCount: tools.filter((t) => t.category?.id === c.id).length,
  }));
});

export async function getSoftwareCategoryBySlug(slug: string) {
  if (!okSlug(slug)) return null;
  return (await getSoftwareCategories()).find((c) => c.slug === slug) ?? null;
}

/* ───────────────────────── software ───────────────────────── */

export const getAllSoftware = cache(async (): Promise<SoftwareSummary[]> => {
  const rows = await sb<Row[]>(`software?select=${SUMMARY_COLS}&published=eq.true&order=name.asc`);
  return rows.map(toSummary);
});

export const getSoftware = cache(async (slug: string): Promise<Software | null> => {
  if (!okSlug(slug)) return null;
  const rows = await sb<Row[]>(
    `software?select=*,category:software_categories(id,name,slug),author:authors(name,bio,avatar_url),software_pricing(*)&published=eq.true&slug=eq.${encodeURIComponent(slug)}&limit=1`,
  );
  const r = rows[0];
  if (!r) return null;
  const plans = ((r.software_pricing as Row[]) ?? [])
    .sort((x, y) => Number(x.display_order ?? 0) - Number(y.display_order ?? 0))
    .map((p) => ({
      id: p.id as string,
      planName: p.plan_name as string,
      price: num(p.price),
      currency: (p.currency as string) || "USD",
      billingCycle: (p.billing_cycle as PricingPlan["billingCycle"]) || "monthly",
      description: (p.description as string) || null,
      features: arr(p.features),
      isPopular: Boolean(p.is_popular),
    }));
  const s = toSummary(r);
  return {
    ...s,
    overview: html(r.overview as string),
    whyChoose: html(r.why_choose as string),
    summary: html(r.summary as string),
    coverImage: (r.cover_image_url as string) || null,
    company: {
      name: (r.company_name as string) || null,
      headquarters: (r.headquarters as string) || null,
      foundedYear: num(r.founded_year),
      about: (r.about_company as string) || null,
      linkedin: (r.linkedin_url as string) || null,
      socials: (r.social_links as Record<string, string>) || {},
    },
    keyFeatures: arr(r.key_features),
    useCases: arr(r.use_cases),
    pros: arr(r.pros),
    cons: arr(r.cons),
    faqs: ((r.faqs as Faq[]) ?? []).filter((f) => f?.question),
    screenshots: arr(r.screenshots),
    deployment: arr(r.deployment),
    languages: arr(r.languages),
    integrations: arr(r.integrations),
    securityCompliance: arr(r.security_compliance),
    supportChannels: arr(r.support_channels),
    usedBy: arr(r.used_by),
    customizationLevel: (r.customization_level as string) || null,
    pricing: plans,
    author: r.author ? { name: r.author.name, bio: r.author.bio || null, avatar: r.author.avatar_url || null } : null,
    seo: {
      title: (r.seo_title as string) || `${s.name} Review: Pricing, Features, Pros & Cons`,
      description: (r.seo_description as string) || s.shortDescription || s.tagline || `${s.name} review.`,
      keywords: (r.seo_keywords as string) || null,
    },
  };
});

/** Hand-picked alternatives first, then same-category tools by rating. */
export async function getAlternatives(software: Pick<SoftwareSummary, "id" | "category">, limit = 12) {
  const [all, picks] = await Promise.all([
    getAllSoftware(),
    sb<{ alternative_id: string }[]>(`software_alternatives?select=alternative_id&software_id=eq.${software.id}&order=sort_order.asc`),
  ]);
  const byId = new Map(all.map((s) => [s.id, s]));
  const chosen = picks.map((p) => byId.get(p.alternative_id)).filter((s): s is SoftwareSummary => Boolean(s));
  const sameCat = all
    .filter((s) => s.id !== software.id && software.category && s.category?.id === software.category.id && !chosen.includes(s))
    .sort((a, b) => (displayRating(b) ?? 0) - (displayRating(a) ?? 0));
  return [...chosen, ...sameCat].slice(0, limit);
}

/* ───────────────────────── comparisons ───────────────────────── */

const CMP_TOOL = "id,name,slug,logo_url";
const CMP_EMBEDS = `a:software!comparisons_software_a_id_fkey(${CMP_TOOL}),b:software!comparisons_software_b_id_fkey(${CMP_TOOL})`;
const CMP_SUMMARY = `id,title,slug,headline,summary,featured_image_url,category_id,views_count,created_at,updated_at,${CMP_EMBEDS}`;

type Tool = { id: string; name: string; slug: string; logo_url: string | null };
const tool = (t: Tool) => ({ id: t.id, name: t.name, slug: t.slug, logo: t.logo_url || null });

function toCmpSummary(r: Row): ComparisonSummary | null {
  // A comparison whose tool is unpublished comes back with a null side: hide it.
  if (!r.a || !r.b) return null;
  return {
    id: r.id as string,
    title: r.title as string,
    slug: r.slug as string,
    headline: (r.headline as string) || null,
    summary: (r.summary as string) || null,
    image: (r.featured_image_url as string) || null,
    categoryId: (r.category_id as string) || null,
    a: tool(r.a as Tool),
    b: tool(r.b as Tool),
    views: Number(r.views_count ?? 0),
    createdAt: r.created_at as string,
    updatedAt: (r.updated_at as string) ?? (r.created_at as string),
  };
}

export const getComparisons = cache(async (): Promise<ComparisonSummary[]> => {
  const rows = await sb<Row[]>(`comparisons?select=${CMP_SUMMARY}&published=eq.true&order=created_at.desc`);
  return rows.map(toCmpSummary).filter((c): c is ComparisonSummary => Boolean(c));
});

export const getComparison = cache(async (slug: string): Promise<Comparison | null> => {
  if (!okSlug(slug)) return null;
  const rows = await sb<Row[]>(
    `comparisons?select=*,${CMP_EMBEDS},author:authors(name,bio,avatar_url)&published=eq.true&slug=eq.${encodeURIComponent(slug)}&limit=1`,
  );
  const r = rows[0];
  if (!r) return null;
  const s = toCmpSummary(r);
  if (!s) return null;
  const rowsOf = (v: unknown) => ((v as ComparisonRow[]) ?? []).filter((x) => x?.label);
  return {
    ...s,
    verdict: html(r.verdict as string),
    content: html(r.content as string),
    keyDifferences: rowsOf(r.key_differences),
    prosCons: rowsOf(r.pros_cons),
    scores: rowsOf(r.scores),
    winner: (r.winner as Comparison["winner"]) || null,
    bestForA: (r.best_for_a as string) || null,
    bestForB: (r.best_for_b as string) || null,
    faqs: ((r.faqs as Faq[]) ?? []).filter((f) => f?.question),
    author: r.author ? { name: r.author.name, bio: r.author.bio || null, avatar: r.author.avatar_url || null } : null,
    seo: {
      title: (r.seo_title as string) || `${s.title}: Which Is Better?`,
      description: (r.seo_description as string) || s.summary || `${s.title} compared side by side.`,
      keywords: (r.seo_keywords as string) || null,
    },
  };
});

export async function getComparisonsForSoftware(id: string, limit = 6) {
  return (await getComparisons()).filter((c) => c.a.id === id || c.b.id === id).slice(0, limit);
}

/** Editorial comparison for a pair, in either order. */
export async function findComparison(aSlug: string, bSlug: string) {
  return (
    (await getComparisons()).find(
      (c) => (c.a.slug === aSlug && c.b.slug === bSlug) || (c.a.slug === bSlug && c.b.slug === aSlug),
    ) ?? null
  );
}

/* ───────────────────────── sorting ───────────────────────── */

export const SORTS = {
  rating: "Top rated",
  popular: "Most popular",
  votes: "Most voted",
  newest: "Newest",
  price: "Lowest price",
  name: "Name A to Z",
} as const;
export type SortKey = keyof typeof SORTS;


export function sortTools(list: SoftwareSummary[], sort: SortKey) {
  const copy = [...list];
  switch (sort) {
    case "popular":
      return copy.sort((a, b) => b.views - a.views);
    case "votes":
      return copy.sort((a, b) => b.ratingCount - a.ratingCount);
    case "newest":
      return copy.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    case "price":
      return copy.sort((a, b) => (a.freePlan ? 0 : a.startingPrice ?? 1e9) - (b.freePlan ? 0 : b.startingPrice ?? 1e9));
    case "name":
      return copy.sort((a, b) => a.name.localeCompare(b.name));
    default:
      return copy.sort((a, b) => (displayRating(b) ?? 0) - (displayRating(a) ?? 0) || Number(b.isEditorPick) - Number(a.isEditorPick));
  }
}

