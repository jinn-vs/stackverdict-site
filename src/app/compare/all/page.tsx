import type { Metadata } from "next";
import Link from "next/link";
import HeroBand from "@/components/HeroBand";
import ComparisonCard from "@/components/ComparisonCard";
import { getComparisons, getSoftwareCategories, type ComparisonSummary, type SoftwareCategory } from "@/lib/software";
import { jsonLd, breadcrumbSchema, collectionPageSchema } from "@/lib/schema";
import { SITE_NAME } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "All Software Comparisons",
  description: `Every head-to-head SaaS comparison on ${SITE_NAME}, with a side-by-side table and a clear verdict.`,
  alternates: { canonical: "/compare/all" },
};

const SORTS = { newest: "Newest", popular: "Most viewed", az: "A to Z" } as const;

export default async function AllComparisons({ searchParams }: { searchParams: Promise<{ category?: string; sort?: string; q?: string }> }) {
  const sp = await searchParams;
  let list: ComparisonSummary[] = [];
  let cats: SoftwareCategory[] = [];
  try {
    [list, cats] = await Promise.all([getComparisons(), getSoftwareCategories()]);
  } catch (err) {
    console.error("[compare/all] data unavailable:", err);
  }
  const sort = sp.sort && sp.sort in SORTS ? (sp.sort as keyof typeof SORTS) : "newest";
  const q = (sp.q ?? "").trim().toLowerCase();
  const cat = cats.find((c) => c.slug === sp.category);
  const usedCats = cats.filter((c) => list.some((x) => x.categoryId === c.id));

  let shown = list.filter((x) => (!cat || x.categoryId === cat.id) && (!q || `${x.title} ${x.headline ?? ""}`.toLowerCase().includes(q)));
  shown = [...shown].sort((x, y) => (sort === "popular" ? y.views - x.views : sort === "az" ? x.title.localeCompare(y.title) : y.createdAt.localeCompare(x.createdAt)));

  const qs = (over: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const merged = { category: sp.category, sort: sp.sort, q: sp.q, ...over };
    Object.entries(merged).forEach(([k, v]) => v && p.set(k, v));
    const s = p.toString();
    return s ? `/compare/all?${s}` : "/compare/all";
  };

  return (
    <>
      <script
        {...jsonLd(
          breadcrumbSchema([
            { name: "Home", url: "/" },
            { name: "Comparisons", url: "/compare/all" },
          ]),
          collectionPageSchema({
            url: "/compare/all",
            name: "Software comparisons",
            description: `All comparisons on ${SITE_NAME}.`,
            items: list.map((x) => ({ name: x.title, url: `/compare/${x.slug}` })),
          }),
        )}
      />
      <HeroBand
        crumbs={[{ label: "Home", href: "/" }, { label: "Comparisons" }]}
        title="Software comparisons"
        lead="Head-to-head matchups with a side-by-side table, scores and a clear verdict."
      >
        <div className="mt-6">
          <Link href="/compare" className="btn btn-on-band">
            Build your own comparison
          </Link>
        </div>
      </HeroBand>

      <section className="container-site py-10">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="no-scrollbar flex gap-2 overflow-x-auto">
            <Link href={qs({ category: undefined })} className={`shrink-0 rounded-[var(--radius-xs)] px-3 py-1.5 text-[13px] font-bold ${!cat ? "bg-primary text-white" : "bg-mint-50 text-primary"}`}>
              All
            </Link>
            {usedCats.map((c) => (
              <Link key={c.id} href={qs({ category: c.slug })} className={`shrink-0 rounded-[var(--radius-xs)] px-3 py-1.5 text-[13px] font-bold ${cat?.id === c.id ? "bg-primary text-white" : "bg-mint-50 text-primary"}`}>
                {c.name}
              </Link>
            ))}
          </div>
          <form action="/compare/all" className="flex gap-2">
            {sp.category && <input type="hidden" name="category" value={sp.category} />}
            <div className="field w-48">
              <input name="q" type="search" defaultValue={sp.q ?? ""} placeholder="Search..." aria-label="Search comparisons" className="!py-2 text-[14px]" />
            </div>
            <div className="field">
              <select name="sort" defaultValue={sort} aria-label="Sort" className="!py-2 text-[14px]">
                {Object.entries(SORTS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <button className="btn btn-primary btn-sm">Go</button>
          </form>
        </div>

        <p className="mt-6 text-[14px]">
          Showing <strong className="text-ink">{shown.length}</strong> of {list.length}
        </p>
        {shown.length === 0 ? (
          <div className="panel-soft mt-6 p-10 text-center">
            <p className="heading-3">No comparisons found</p>
            <p className="mt-2">
              Try the <Link href="/compare" className="link-green">compare builder</Link> to put any two tools side by side.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((c) => (
              <ComparisonCard key={c.id} c={c} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
