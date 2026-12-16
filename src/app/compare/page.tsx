import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import HeroBand from "@/components/HeroBand";
import CompareBuilder from "@/components/CompareBuilder";
import SideBySide from "@/components/SideBySide";
import ComparisonCard from "@/components/ComparisonCard";
import { findComparison, getAllSoftware, getComparisons, getSoftware } from "@/lib/software";
import { SITE_NAME } from "@/lib/site";

type Search = { a?: string; b?: string; product1?: string; product2?: string };

export async function generateMetadata({ searchParams }: { searchParams: Promise<Search> }): Promise<Metadata> {
  const sp = await searchParams;
  const both = Boolean((sp.a ?? sp.product1) && (sp.b ?? sp.product2));
  return {
    title: "Compare Software Side by Side",
    description: `Pick any two SaaS tools and compare pricing, free plans, platforms, integrations and company details on ${SITE_NAME}.`,
    alternates: { canonical: "/compare" },
    // Ad-hoc pairs are endless: only the empty builder is indexed. Editorial pairs live at /compare/[slug].
    ...(both ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function CompareBuilderPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const aSlug = (sp.a ?? sp.product1 ?? "").trim();
  const bSlug = (sp.b ?? sp.product2 ?? "").trim();

  const tools = await getAllSoftware().catch(() => []);
  const opts = tools.map((t) => ({ slug: t.slug, name: t.name, category: t.category?.name ?? null }));

  // If we wrote an editorial comparison for this pair, send people there.
  if (aSlug && bSlug) {
    const editorial = await findComparison(aSlug, bSlug).catch(() => null);
    if (editorial) redirect(`/compare/${editorial.slug}`);
  }

  const [a, b] = await Promise.all([
    aSlug ? getSoftware(aSlug).catch(() => null) : null,
    bSlug ? getSoftware(bSlug).catch(() => null) : null,
  ]);
  const popular = a && b ? [] : (await getComparisons().catch(() => [])).sort((x, y) => y.views - x.views).slice(0, 6);

  return (
    <>
      <HeroBand
        crumbs={[{ label: "Home", href: "/" }, { label: "Compare" }]}
        title={a && b ? `${a.name} vs ${b.name}` : "Compare any two tools"}
        lead={a && b ? "Side by side on pricing, features, platforms and company details." : "Choose two tools to see them side by side: pricing, free plans, platforms, integrations and more."}
      />
      <section className="container-site py-10">
        <CompareBuilder tools={opts} a={a?.slug ?? aSlug} b={b?.slug ?? bSlug} />

        {a && b ? (
          <div className="mt-10">
            <SideBySide a={a} b={b} />
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {[a, b].map((s) => (
                <div key={s.id} className="panel-soft p-5">
                  <p className="heading-3">{s.name}</p>
                  {s.shortDescription && <p className="mt-2 text-[14px]">{s.shortDescription}</p>}
                  <div className="mt-4 flex flex-wrap gap-3">
                    <Link href={`/software/${s.slug}`} className="link-green text-[14px]">
                      Full {s.name} review
                    </Link>
                    <Link href={`/software/${s.slug}/alternatives`} className="link-green text-[14px]">
                      {s.name} alternatives
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            {(aSlug || bSlug) && !(a && b) && (a || b || aSlug) && (
              <p className="mt-6 text-[14px]">
                {a ? <>Now pick a second tool to compare with <strong className="text-ink">{a.name}</strong>.</> : "We could not find one of those tools. Pick two from the lists above."}
              </p>
            )}
            {tools.length < 2 && <p className="mt-6">More tools are being added. Check back soon.</p>}
            {popular.length > 0 && (
              <div className="mt-14">
                <h2 className="heading-1 mb-6">Popular comparisons</h2>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {popular.map((c) => (
                    <ComparisonCard key={c.id} c={c} />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </>
  );
}
