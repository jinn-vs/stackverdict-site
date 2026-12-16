// /sitemap.xml: static pages + every published article, tool, alternatives page,
// category and comparison. If Supabase is unreachable the static URLs still serve.
import type { MetadataRoute } from "next";
import { getCategories, getPublishedPosts } from "@/lib/blog";
import { getAllSoftware, getAlternatives, getComparisons, getSoftwareCategories } from "@/lib/software";
import { TOOLS } from "@/lib/tools";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

type Entry = MetadataRoute.Sitemap[number];
const STATIC: { path: string; changeFrequency: Entry["changeFrequency"]; priority: number }[] = [
  { path: "", changeFrequency: "daily", priority: 1 },
  { path: "/software", changeFrequency: "daily", priority: 0.9 },
  { path: "/compare/all", changeFrequency: "daily", priority: 0.9 },
  { path: "/compare", changeFrequency: "monthly", priority: 0.6 },
  { path: "/category", changeFrequency: "weekly", priority: 0.7 },
  { path: "/tools", changeFrequency: "monthly", priority: 0.6 },
  ...TOOLS.map((t) => ({ path: `/tools/${t.slug}`, changeFrequency: "monthly" as const, priority: 0.6 })),
  { path: "/blog", changeFrequency: "daily", priority: 0.8 },
  { path: "/blog/categories", changeFrequency: "weekly", priority: 0.5 },
  { path: "/get-listed", changeFrequency: "yearly", priority: 0.4 },
  { path: "/about", changeFrequency: "yearly", priority: 0.4 },
  { path: "/write-for-us", changeFrequency: "yearly", priority: 0.3 },
  { path: "/contact", changeFrequency: "yearly", priority: 0.3 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.2 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.2 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = STATIC.map((r) => ({ url: `${SITE_URL}${r.path}`, lastModified: now, changeFrequency: r.changeFrequency, priority: r.priority }));

  try {
    const [tools, comparisons, softCats, posts, blogCats] = await Promise.all([
      getAllSoftware(),
      getComparisons(),
      getSoftwareCategories(),
      getPublishedPosts(),
      getCategories(),
    ]);

    for (const t of tools) {
      entries.push({ url: `${SITE_URL}/software/${t.slug}`, lastModified: new Date(t.updatedAt), changeFrequency: "weekly", priority: 0.8, ...(t.logo ? { images: [t.logo] } : {}) });
      const alts = await getAlternatives(t, 1);
      if (alts.length) entries.push({ url: `${SITE_URL}/software/${t.slug}/alternatives`, lastModified: new Date(t.updatedAt), changeFrequency: "weekly", priority: 0.7 });
    }
    for (const c of comparisons) {
      entries.push({ url: `${SITE_URL}/compare/${c.slug}`, lastModified: new Date(c.updatedAt), changeFrequency: "monthly", priority: 0.8, ...(c.image ? { images: [c.image] } : {}) });
    }
    for (const c of softCats) {
      if (c.toolCount) entries.push({ url: `${SITE_URL}/category/${c.slug}`, lastModified: now, changeFrequency: "weekly", priority: 0.7 });
    }
    for (const c of blogCats) {
      if (c.postCount) entries.push({ url: `${SITE_URL}/blog/category/${c.slug}`, lastModified: now, changeFrequency: "weekly", priority: 0.5 });
    }
    for (const p of posts) {
      entries.push({ url: `${SITE_URL}/blog/${p.slug}`, lastModified: new Date(p.updatedAt), changeFrequency: "monthly", priority: 0.6, ...(p.featuredImage ? { images: [p.featuredImage] } : {}) });
    }
  } catch (err) {
    console.error("[sitemap] dynamic entries skipped:", err);
  }
  return entries;
}
