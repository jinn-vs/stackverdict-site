import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import HeroBand from "@/components/HeroBand";
import SoftwareCard from "@/components/SoftwareCard";
import ComparisonCard from "@/components/ComparisonCard";
import { getAllSoftware, getComparisons, getSoftwareCategories, getSoftwareCategoryBySlug, sortTools, SORTS, type SortKey } from "@/lib/software";
import { jsonLd, breadcrumbSchema, collectionPageSchema } from "@/lib/schema";
import { brandDescription, SITE_NAME, SITE_URL, YEAR } from "@/lib/site";

export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  try {
    return (await getSoftwareCategories()).map((c) => ({ slug: c.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = await getSoftwareCategoryBySlug(slug).catch(() => null);
  if (!c) return { title: "Category not found", robots: { index: false, follow: false } };
  const title = c.seoTitle || `Best ${c.name} Software in ${YEAR}`;
  const description = brandDescription(c.seoDescription || c.description || `Compare the best ${c.name} tools on ${SITE_NAME}: ratings, pricing and alternatives.`);
  return {
    title,
    description,
    alternates: { canonical: `${SITE_URL}/category/${slug}` },
    ...(c.toolCount === 0 ? { robots: { index: false, follow: true } } : {}),
    openGraph: { type: "website", title, description, url: `${SITE_URL}/category/${slug}`, siteName: SITE_NAME },
  };
}

export default async function CategoryPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ sort?: string }> }) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const c = await getSoftwareCategoryBySlug(slug).catch(() => null);
  if (!c) notFound();
  const sort: SortKey = sp.sort && sp.sort in SORTS ? (sp.sort as SortKey) : "rating";
  const [all, comparisons, cats] = await Promise.all([getAllSoftware(), getComparisons(), getSoftwareCategories()]).catch(
    () => [[], [], []] as [Awaited<ReturnType<typeof getAllSoftware>>, Awaited<ReturnType<typeof getComparisons>>, Awaited<ReturnType<typeof getSoftwareCategories>>],
  );
  const tools = sortTools(all.filter((t) => t.category?.id === c.id), sort);
  const cmps = comparisons.filter((x) => x.categoryId === c.id).slice(0, 6);
  const crumbs = [{ label: "Home", href: "/" }, { label: "Categories", href: "/category" }, { label: c.name }];

  return (
    <>
      <script
        {...jsonLd(
          breadcrumbSchema(crumbs.map((x) => ({ name: x.label, url: x.href ?? `/category/${slug}` }))),
          collectionPageSchema({
            url: `/category/${slug}`,
            name: `Best ${c.name} software`,
            description: c.description ?? `${c.name} tools on ${SITE_NAME}.`,
            items: tools.map((t) => ({ name: t.name, url: `/software/${t.slug}` })),
          }),
        )}
      />
      <HeroBand crumbs={crumbs} title={`Best ${c.name} software in ${YEAR}`} lead={c.description ?? undefined} />

      {/* category rail */}
      <nav aria-label="Categories" className="border-b border-hairline">
        <div className="container-site no-scrollbar flex gap-2 overflow-x-auto py-3">
          {cats.map((x) => (
            <Link
              key={x.id}
              href={`/category/${x.slug}`}
              aria-current={x.id === c.id ? "page" : undefined}
              className={`shrink-0 rounded-[var(--radius-xs)] px-3 py-1.5 text-[13px] font-bold ${x.id === c.id ? "bg-primary text-white" : "bg-mint-50 text-primary hover:bg-mint-100"}`}
            >
              {x.name}
            </Link>
          ))}
        </div>
      </nav>

      <section className="container-site py-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[14px]">
            <strong className="text-ink">{tools.length}</strong> tool{tools.length === 1 ? "" : "s"} in {c.name}
          </p>
          <div className="flex flex-wrap gap-2 text-[13px]">
            {(["rating", "popular", "price", "newest"] as SortKey[]).map((k) => (
              <Link key={k} href={`/category/${slug}?sort=${k}`} className={`rounded-[var(--radius-xs)] px-2.5 py-1 font-semibold ${sort === k ? "bg-ink text-white" : "bg-canvas-soft text-body"}`}>
                {SORTS[k]}
              </Link>
            ))}
          </div>
        </div>
        {tools.length === 0 ? (
          <div className="panel-soft p-10 text-center">
            <p className="heading-3">No tools in this category yet</p>
            <p className="mt-2">
              Know a great one? <Link href="/get-listed" className="link-green">Suggest it</Link>.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {tools.map((t) => (
              <SoftwareCard key={t.id} tool={t} headingLevel="h2" />
            ))}
          </div>
        )}

        {cmps.length > 0 && (
          <div className="mt-16">
            <h2 className="heading-1 mb-6">{c.name} comparisons</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {cmps.map((x) => (
                <ComparisonCard key={x.id} c={x} />
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
}
