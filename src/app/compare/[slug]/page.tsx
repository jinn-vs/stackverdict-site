import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import HeroBand from "@/components/HeroBand";
import SideBySide from "@/components/SideBySide";
import ToolLogo from "@/components/ToolLogo";
import FaqList from "@/components/FaqList";
import ViewPing from "@/components/ViewPing";
import ComparisonCard from "@/components/ComparisonCard";
import { getComparison, getComparisons, getSoftware, type ComparisonRow } from "@/lib/software";
import { jsonLd, breadcrumbSchema, faqSchema, webPageSchema } from "@/lib/schema";
import { brandDescription, brandTitle, SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  try {
    return (await getComparisons()).map((c) => ({ slug: c.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = await getComparison(slug).catch(() => null);
  if (!c) return { title: "Comparison not found", robots: { index: false, follow: false } };
  const url = `${SITE_URL}/compare/${slug}`;
  const title = brandTitle(c.seo.title);
  const description = brandDescription(c.seo.description);
  return {
    title: { absolute: title },
    description,
    keywords: c.seo.keywords ?? `${c.a.name} vs ${c.b.name}, ${c.a.name} or ${c.b.name}, ${c.a.name} alternative, ${c.b.name} alternative`,
    authors: c.author ? [{ name: c.author.name }] : undefined,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title,
      description,
      url,
      siteName: SITE_NAME,
      locale: "en_US",
      publishedTime: c.createdAt,
      modifiedTime: c.updatedAt,
      ...(c.image ? { images: [{ url: c.image, width: 1200, height: 630, alt: c.title }] } : {}),
    },
    twitter: { card: "summary_large_image", title, description, ...(c.image ? { images: [c.image] } : {}) },
  };
}

const updated = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

function AbTable({ rows, a, b, label }: { rows: ComparisonRow[]; a: string; b: string; label: string }) {
  return (
    <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-hairline-strong">
      <table className="data-table min-w-[520px] table-fixed">
        <colgroup>
          <col className="w-[28%]" />
          <col />
          <col />
        </colgroup>
        <thead>
          <tr>
            <th>{label}</th>
            <th>{a}</th>
            <th>{b}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label}>
              <td>{r.label}</td>
              <td className="whitespace-pre-line">{r.a ?? "-"}</td>
              <td className="whitespace-pre-line">{r.b ?? "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ScoreBar({ value }: { value: number | null }) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return <span className="text-faint">-</span>;
  const v = Math.max(0, Math.min(5, Number(value)));
  return (
    <span className="flex items-center gap-2">
      <span className="h-2 w-24 overflow-hidden rounded-full bg-hairline">
        <span className="block h-full bg-primary" style={{ width: `${(v / 5) * 100}%` }} />
      </span>
      <span className="text-[14px] font-bold text-ink tabular">{v.toFixed(1)}</span>
    </span>
  );
}

export default async function ComparisonPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = await getComparison(slug).catch(() => null);
  if (!c) notFound();
  const [a, b, all] = await Promise.all([getSoftware(c.a.slug), getSoftware(c.b.slug), getComparisons()]).catch(() => [null, null, []] as const);
  if (!a || !b) notFound();

  const related = (all ?? []).filter((x) => x.id !== c.id && (x.a.id === a.id || x.b.id === a.id || x.a.id === b.id || x.b.id === b.id || (c.categoryId && x.categoryId === c.categoryId))).slice(0, 3);
  const winner = c.winner === "a" ? a : c.winner === "b" ? b : null;
  const totals = c.scores.length
    ? {
        a: c.scores.reduce((s, r) => s + (Number(r.a) || 0), 0) / c.scores.filter((r) => r.a !== null && r.a !== "").length || 0,
        b: c.scores.reduce((s, r) => s + (Number(r.b) || 0), 0) / c.scores.filter((r) => r.b !== null && r.b !== "").length || 0,
      }
    : null;

  const crumbs = [{ label: "Home", href: "/" }, { label: "Comparisons", href: "/compare/all" }, { label: c.title }];

  return (
    <>
      <ViewPing type="comparison" slug={c.slug} />
      <script
        {...jsonLd(
          webPageSchema({ url: `/compare/${c.slug}`, name: c.seo.title, description: c.seo.description, dateModified: c.updatedAt }),
          breadcrumbSchema(crumbs.map((x) => ({ name: x.label, url: x.href ?? `/compare/${c.slug}` }))),
          {
            "@type": "ItemList",
            name: c.title,
            itemListElement: [a, b].map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.name, url: `${SITE_URL}/software/${s.slug}` })),
          },
          ...(c.faqs.length ? [faqSchema(c.faqs)] : []),
        )}
      />

      <HeroBand
        crumbs={crumbs}
        title={c.title}
        lead={c.headline ?? c.summary ?? undefined}
        eyebrow={<span className="editorial-badge">Updated {updated(c.updatedAt)}{c.author ? ` · By ${c.author.name}` : ""}</span>}
      >
        <div className="mt-7 flex flex-wrap items-center gap-4">
          {[a, b].map((s, i) => (
            <div key={s.id} className="flex items-center gap-3">
              {i === 1 && <span className="mr-1 text-[13px] font-bold text-lime-panel">VS</span>}
              <span className="rounded-[var(--radius-lg)] bg-white p-1.5">
                <ToolLogo src={s.logo} name={s.name} size={44} />
              </span>
              <span className="text-[18px] font-bold text-white">{s.name}</span>
            </div>
          ))}
        </div>
      </HeroBand>

      <div className="container-site mt-10 max-w-5xl space-y-14">
        {/* Quick verdict */}
        {(winner || c.bestForA || c.bestForB || c.summary) && (
          <section className="tip-panel p-6 md:p-8">
            <p className="text-[15px] font-bold text-primary-deep">→ Quick verdict</p>
            {c.summary && <p className="mt-3 text-[16px] leading-relaxed">{c.summary}</p>}
            <div className="mt-5 grid gap-4 md:grid-cols-[auto_1fr_1fr]">
              {winner && (
                <div className="stat-dark p-5">
                  <p className="caption !text-white/80">Our pick</p>
                  <p className="mt-1 text-[24px] font-bold">{winner.name}</p>
                  {totals && (
                    <p className="mt-1 text-[13px] text-white/85">
                      Score {(c.winner === "a" ? totals.a : totals.b).toFixed(1)} / 5
                    </p>
                  )}
                </div>
              )}
              {c.winner === "tie" && (
                <div className="stat-dark p-5">
                  <p className="caption !text-white/80">Our pick</p>
                  <p className="mt-1 text-[22px] font-bold">It depends</p>
                </div>
              )}
              {c.bestForA && (
                <div className="rounded-[var(--radius-lg)] bg-white p-5">
                  <p className="caption">Choose {a.name} if...</p>
                  <p className="mt-1 text-[15px] text-ink">{c.bestForA}</p>
                </div>
              )}
              {c.bestForB && (
                <div className="rounded-[var(--radius-lg)] bg-white p-5">
                  <p className="caption">Choose {b.name} if...</p>
                  <p className="mt-1 text-[15px] text-ink">{c.bestForB}</p>
                </div>
              )}
            </div>
          </section>
        )}

        <section>
          <h2 className="heading-1">{a.name} vs {b.name}: side by side</h2>
          <div className="mt-6">
            <SideBySide a={a} b={b} />
          </div>
        </section>

        {c.verdict && (
          <section>
            <h2 className="heading-1">Our analysis</h2>
            <div className="article-body mt-5" dangerouslySetInnerHTML={{ __html: c.verdict }} />
          </section>
        )}

        {c.keyDifferences.length > 0 && (
          <section>
            <h2 className="heading-1">Key differences</h2>
            <div className="mt-6">
              <AbTable rows={c.keyDifferences} a={a.name} b={b.name} label="Feature" />
            </div>
          </section>
        )}

        {c.prosCons.length > 0 && (
          <section>
            <h2 className="heading-1">Pros and cons</h2>
            <div className="mt-6">
              <AbTable rows={c.prosCons} a={a.name} b={b.name} label="Aspect" />
            </div>
          </section>
        )}

        {c.scores.length > 0 && (
          <section>
            <h2 className="heading-1">Our scores</h2>
            <div className="mt-6 overflow-x-auto rounded-[var(--radius-lg)] border border-hairline-strong">
              <table className="data-table min-w-[520px]">
                <thead>
                  <tr>
                    <th>Criteria</th>
                    <th>{a.name}</th>
                    <th>{b.name}</th>
                  </tr>
                </thead>
                <tbody>
                  {c.scores.map((r) => (
                    <tr key={r.label}>
                      <td>{r.label}</td>
                      <td>
                        <ScoreBar value={r.a as number | null} />
                      </td>
                      <td>
                        <ScoreBar value={r.b as number | null} />
                      </td>
                    </tr>
                  ))}
                  {totals && (
                    <tr>
                      <td>Overall</td>
                      <td>
                        <ScoreBar value={totals.a} />
                      </td>
                      <td>
                        <ScoreBar value={totals.b} />
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {c.content && (
          <section>
            <div className="article-body" dangerouslySetInnerHTML={{ __html: c.content }} />
          </section>
        )}

        {c.faqs.length > 0 && (
          <section>
            <h2 className="heading-1">FAQs</h2>
            <div className="mt-6">
              <FaqList faqs={c.faqs} />
            </div>
          </section>
        )}

        <section className="panel-mint grid gap-6 p-6 md:grid-cols-2 md:p-8">
          {[a, b].map((s) => (
            <div key={s.id}>
              <p className="heading-3">Still deciding on {s.name}?</p>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                <Link href={`/software/${s.slug}`} className="link-green text-[14px]">
                  Full {s.name} review
                </Link>
                <Link href={`/software/${s.slug}/alternatives`} className="link-green text-[14px]">
                  {s.name} alternatives
                </Link>
              </div>
            </div>
          ))}
        </section>

        {c.author && (
          <div className="flex gap-4 border-t border-hairline pt-8">
            {c.author.avatar && (
              // eslint-disable-next-line @next/next/no-img-element -- avatars live on arbitrary hosts
              <img src={c.author.avatar} alt={c.author.name} className="h-12 w-12 shrink-0 rounded-full object-cover" />
            )}
            <div>
              <p className="caption">Written by</p>
              <p className="font-bold text-ink">{c.author.name}</p>
              {c.author.bio && <p className="mt-1 text-[14px] leading-relaxed">{c.author.bio}</p>}
            </div>
          </div>
        )}

        {related.length > 0 && (
          <section>
            <h2 className="heading-1 mb-6">Related comparisons</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((x) => (
                <ComparisonCard key={x.id} c={x} />
              ))}
            </div>
          </section>
        )}

        <div className="text-center">
          <Link href="/compare/all" className="btn btn-primary">
            Browse all comparisons
          </Link>
        </div>
      </div>
    </>
  );
}
