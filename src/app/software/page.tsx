import type { Metadata } from "next";
import Link from "next/link";
import HeroBand from "@/components/HeroBand";
import SoftwareCard from "@/components/SoftwareCard";
import { getAllSoftware, getSoftwareCategories, SORTS, sortTools, type SortKey, type SoftwareCategory, type SoftwareSummary } from "@/lib/software";
import { jsonLd, breadcrumbSchema, collectionPageSchema } from "@/lib/schema";
import { SITE_NAME } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "All Software: Reviews, Ratings & Pricing",
  description: `Browse every SaaS tool reviewed on ${SITE_NAME}. Filter by category, platform and free plans, and sort by rating, popularity or price.`,
  alternates: { canonical: "/software" },
};

type Search = { q?: string; category?: string; platform?: string; free?: string; sort?: string };

export default async function SoftwareIndex({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  let tools: SoftwareSummary[] = [];
  let categories: SoftwareCategory[] = [];
  try {
    [tools, categories] = await Promise.all([getAllSoftware(), getSoftwareCategories()]);
  } catch (err) {
    console.error("[software] data unavailable:", err);
  }

  const q = (sp.q ?? "").trim().toLowerCase();
  const sort: SortKey = sp.sort && sp.sort in SORTS ? (sp.sort as SortKey) : "rating";
  const platforms = [...new Set(tools.flatMap((t) => t.platforms))].sort();

  const filtered = sortTools(
    tools.filter(
      (t) =>
        (!q || `${t.name} ${t.tagline ?? ""} ${t.shortDescription ?? ""} ${t.category?.name ?? ""}`.toLowerCase().includes(q)) &&
        (!sp.category || t.category?.slug === sp.category) &&
        (!sp.platform || t.platforms.includes(sp.platform)) &&
        (!sp.free || t.freePlan || t.freeTrial),
    ),
    sort,
  );
  const activeFilters = Boolean(q || sp.category || sp.platform || sp.free);

  const crumbs = [{ label: "Home", href: "/" }, { label: "Software" }];

  return (
    <>
      <script
        {...jsonLd(
          breadcrumbSchema([
            { name: "Home", url: "/" },
            { name: "Software", url: "/software" },
          ]),
          collectionPageSchema({
            url: "/software",
            name: "All software",
            description: `Every SaaS tool reviewed on ${SITE_NAME}.`,
            items: tools.map((t) => ({ name: t.name, url: `/software/${t.slug}` })),
          }),
        )}
      />
      <HeroBand
        crumbs={crumbs}
        title="All software"
        lead={`${tools.length} tools across ${categories.filter((c) => c.toolCount > 0).length} categories, each with an honest review, real pricing and alternatives.`}
      />

      <section className="container-site py-10">
        {/* Filters: a plain GET form, so it works without JavaScript */}
        <form className="panel-soft grid gap-4 p-5 md:grid-cols-[2fr_1.3fr_1fr_1fr_auto] md:items-end" action="/software">
          <div>
            <label className="label" htmlFor="q">Search</label>
            <div className="field">
              <input id="q" name="q" type="search" defaultValue={sp.q ?? ""} placeholder="Tool name or keyword" />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="category">Category</label>
            <div className="field">
              <select id="category" name="category" defaultValue={sp.category ?? ""}>
                <option value="">All categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name} ({c.toolCount})
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="label" htmlFor="platform">Platform</label>
            <div className="field">
              <select id="platform" name="platform" defaultValue={sp.platform ?? ""}>
                <option value="">Any</option>
                {platforms.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="label" htmlFor="sort">Sort by</label>
            <div className="field">
              <select id="sort" name="sort" defaultValue={sort}>
                {Object.entries(SORTS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-[14px] font-medium text-ink">
              <input type="checkbox" name="free" value="1" defaultChecked={Boolean(sp.free)} className="h-4 w-4 accent-[#008254]" />
              Free option
            </label>
            <button className="btn btn-primary btn-sm">Apply</button>
          </div>
        </form>

        <div className="mt-6 flex items-center justify-between">
          <p className="text-[14px]">
            Showing <strong className="text-ink">{filtered.length}</strong> of {tools.length} tools
          </p>
          {activeFilters && (
            <Link href="/software" className="link-green text-[14px]">
              Clear filters
            </Link>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="panel-soft mt-6 p-10 text-center">
            <p className="heading-3">No tools match these filters</p>
            <p className="mt-2">Try another category or clear the filters.</p>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((t) => (
              <SoftwareCard key={t.id} tool={t} headingLevel="h2" />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
