import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import ToolLogo from "@/components/ToolLogo";
import Stars, { RatingInline } from "@/components/Stars";
import FaqList from "@/components/FaqList";
import VoteWidget from "@/components/VoteWidget";
import ViewPing from "@/components/ViewPing";
import ComparisonCard from "@/components/ComparisonCard";
import { SoftwareRow } from "@/components/SoftwareCard";
import {
  getAllSoftware,
  getAlternatives,
  getComparisonsForSoftware,
  getSoftware,
  priceLabel,
  type PricingPlan,
} from "@/lib/software";
import { jsonLd, breadcrumbSchema, faqSchema, softwareSchema } from "@/lib/schema";
import { brandDescription, brandTitle, SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  try {
    return (await getAllSoftware()).map((s) => ({ slug: s.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const s = await getSoftware(slug).catch(() => null);
  if (!s) return { title: "Software not found", robots: { index: false, follow: false } };
  const url = `${SITE_URL}/software/${slug}`;
  const title = brandTitle(s.seo.title);
  const description = brandDescription(s.seo.description);
  const image = s.coverImage ?? undefined;
  return {
    title: { absolute: title },
    description,
    keywords: s.seo.keywords ?? `${s.name} review, ${s.name} pricing, ${s.name} alternatives`,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title,
      description,
      url,
      siteName: SITE_NAME,
      locale: "en_US",
      modifiedTime: s.updatedAt,
      section: s.category?.name,
      ...(image ? { images: [{ url: image, width: 1200, height: 630, alt: s.name }] } : {}),
    },
    twitter: { card: "summary_large_image", title, description, ...(image ? { images: [image] } : {}) },
  };
}

const fmtPrice = (p: PricingPlan) => {
  if (p.billingCycle === "free" || p.price === 0) return { big: "Free", small: "" };
  if (p.price === null || p.billingCycle === "custom") return { big: "Custom", small: "Contact sales" };
  const sym = p.currency === "USD" ? "$" : `${p.currency} `;
  const small = { monthly: "per month", yearly: "per year", "one-time": "one-time", free: "", custom: "" }[p.billingCycle];
  return { big: `${sym}${p.price % 1 ? p.price.toFixed(2) : p.price}`, small };
};

const updated = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

function Chips({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((i) => (
        <li key={i} className="pill pill-mint">
          {i}
        </li>
      ))}
    </ul>
  );
}

export default async function SoftwarePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = await getSoftware(slug).catch(() => null);
  if (!s) notFound();

  const [alternatives, comparisons] = await Promise.all([
    getAlternatives(s, 8).catch(() => []),
    getComparisonsForSoftware(s.id).catch(() => []),
  ]);

  const crumbs = [
    { label: "Home", href: "/" },
    { label: "Software", href: "/software" },
    ...(s.category ? [{ label: s.category.name, href: `/category/${s.category.slug}` }] : []),
    { label: s.name },
  ];

  const tech = [
    { label: "Platforms", items: s.platforms },
    { label: "Deployment", items: s.deployment },
    { label: "Integrations", items: s.integrations },
    { label: "Languages", items: s.languages },
    { label: "Security & compliance", items: s.securityCompliance },
    { label: "Support channels", items: s.supportChannels },
    { label: "Best for teams", items: s.usedBy },
  ].filter((t) => t.items.length);

  const tabs = [
    { id: "overview", label: "Overview", show: Boolean(s.overview || s.keyFeatures.length) },
    { id: "pricing", label: "Pricing", show: s.pricing.length > 0 },
    { id: "pros-cons", label: "Pros & cons", show: s.pros.length + s.cons.length > 0 },
    { id: "company", label: "Company", show: Boolean(s.company.name || s.company.about || s.company.headquarters) },
    { id: "technical", label: "Technical", show: tech.length > 0 },
    { id: "faqs", label: "FAQs", show: s.faqs.length > 0 },
    { id: "alternatives", label: "Alternatives", show: alternatives.length > 0 },
  ].filter((t) => t.show);

  const visit = s.visitUrl;
  const rel = s.visitUrl && s.visitUrl !== s.websiteUrl ? "sponsored noopener noreferrer" : "noopener noreferrer";

  return (
    <>
      <ViewPing type="software" slug={s.slug} />
      <script
        {...jsonLd(
          softwareSchema({
            url: `/software/${s.slug}`,
            name: s.name,
            description: s.seo.description,
            image: s.logo,
            category: s.category?.name,
            platforms: s.platforms,
            websiteUrl: s.websiteUrl,
            editorRating: s.editorRating,
            ratingAvg: s.ratingAvg,
            ratingCount: s.ratingCount,
            authorName: s.author?.name,
            datePublished: s.createdAt,
            dateModified: s.updatedAt,
            offers: s.pricing.map((p) => ({ name: p.planName, price: p.billingCycle === "free" ? 0 : p.price, currency: p.currency })),
          }),
          breadcrumbSchema(crumbs.map((c) => ({ name: c.label, url: c.href ?? `/software/${s.slug}` }))),
          ...(s.faqs.length ? [faqSchema(s.faqs)] : []),
        )}
      />

      {/* Header band */}
      <section className="hero-band">
        <div className="container-site hero-pad">
          <Breadcrumbs items={crumbs} onBand />
          <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-center">
            <div className="rounded-[var(--radius-lg)] bg-white p-2">
              <ToolLogo src={s.logo} name={s.name} size={72} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="display-lg">{s.name} review</h1>
                {s.isVerified && <span className="editorial-badge">✓ Verified listing</span>}
              </div>
              {s.tagline && <p className="lead mt-2 text-white/90">{s.tagline}</p>}
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px] text-white/90">
                {s.editorRating !== null && (
                  <span className="flex items-center gap-2">
                    <strong className="text-[18px] text-white">{s.editorRating.toFixed(1)}</strong>
                    <span className="rounded bg-white px-1 py-0.5">
                      <Stars value={s.editorRating} />
                    </span>
                    Editor rating
                  </span>
                )}
                {s.ratingCount > 0 && (
                  <span>
                    Community {s.ratingAvg.toFixed(1)}/5 ({s.ratingCount} vote{s.ratingCount === 1 ? "" : "s"})
                  </span>
                )}
                {s.company.foundedYear && <span>Founded {s.company.foundedYear}</span>}
                <span>Updated {updated(s.updatedAt)}</span>
              </div>
            </div>
            <div className="flex shrink-0 flex-col gap-2 sm:flex-row md:flex-col">
              {visit && (
                <a href={visit} target="_blank" rel={rel} className="btn btn-on-band">
                  Visit website ↗
                </a>
              )}
              <Link href={`/compare?a=${s.slug}`} className="btn border border-white/40 text-white hover:bg-white/10">
                Compare
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section tabs */}
      {tabs.length > 1 && (
        <nav aria-label="Sections" className="sticky top-[var(--nav-height)] z-40 border-b border-hairline bg-canvas">
          <div className="container-site no-scrollbar flex gap-1 overflow-x-auto">
            {tabs.map((t) => (
              <a key={t.id} href={`#${t.id}`} className="shrink-0 border-b-2 border-transparent px-3 py-3.5 text-[14px] font-bold text-ink hover:border-primary hover:text-primary">
                {t.label}
              </a>
            ))}
          </div>
        </nav>
      )}

      <div className="container-site mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-14">
          {/* Overview */}
          <section id="overview" className="scroll-mt-[calc(var(--nav-height)+64px)]">
            <h2 className="heading-1">What is {s.name}?</h2>
            {s.shortDescription && <p className="lead mt-3 text-ink">{s.shortDescription}</p>}
            {s.overview && <div className="article-body mt-5" dangerouslySetInnerHTML={{ __html: s.overview }} />}
            {s.keyFeatures.length > 0 && (
              <>
                <h3 className="heading-2 mt-10">Key features</h3>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {s.keyFeatures.map((f) => (
                    <li key={f} className="flex gap-3 text-[15px]">
                      <span className="icon-circle mt-0.5 h-5 w-5 shrink-0 bg-primary text-white" aria-hidden>
                        <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <path d="M3 8.5l3 3L13 4.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
              </>
            )}
            {s.useCases.length > 0 && (
              <div className="panel-mint mt-10 p-6">
                <h3 className="heading-3">Who is {s.name} for?</h3>
                <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[15px]">
                  {s.useCases.map((u) => (
                    <li key={u}>{u}</li>
                  ))}
                </ol>
              </div>
            )}
          </section>

          {/* Pricing */}
          {s.pricing.length > 0 && (
            <section id="pricing" className="scroll-mt-[calc(var(--nav-height)+64px)]">
              <h2 className="heading-1">{s.name} pricing</h2>
              <p className="mt-2">
                {priceLabel(s)}.{s.freeTrial ? " A free trial is available." : ""} Prices as listed by {s.name}; check their site for the latest.
              </p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {s.pricing.map((p) => {
                  const price = fmtPrice(p);
                  return (
                    <div key={p.id} className={`rounded-[var(--radius-lg)] p-6 ${p.isPopular ? "bg-primary text-white" : "border border-hairline bg-canvas-soft"}`}>
                      {p.isPopular && <span className="pill pill-lime mb-3 uppercase">Most popular</span>}
                      <h3 className={`heading-3 ${p.isPopular ? "!text-white" : ""}`}>{p.planName}</h3>
                      <p className="mt-3">
                        <span className={`text-[28px] font-bold ${p.isPopular ? "text-white" : "text-ink"}`}>{price.big}</span>{" "}
                        <span className="text-[13px]">{price.small}</span>
                      </p>
                      {p.description && <p className="mt-2 text-[14px]">{p.description}</p>}
                      {p.features.length > 0 && (
                        <ul className="mt-4 space-y-2 text-[14px]">
                          {p.features.map((f) => (
                            <li key={f} className="flex gap-2">
                              <span aria-hidden>✓</span>
                              {f}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Pros & cons */}
          {s.pros.length + s.cons.length > 0 && (
            <section id="pros-cons" className="scroll-mt-[calc(var(--nav-height)+64px)]">
              <h2 className="heading-1">Pros and cons</h2>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div className="panel-mint p-6">
                  <h3 className="heading-3 text-primary">Pros</h3>
                  <ul className="mt-3 space-y-2.5 text-[15px]">
                    {s.pros.map((p) => (
                      <li key={p} className="flex gap-2">
                        <span className="font-bold text-primary" aria-hidden>+</span>
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="panel-soft p-6">
                  <h3 className="heading-3">Cons</h3>
                  <ul className="mt-3 space-y-2.5 text-[15px]">
                    {s.cons.map((c) => (
                      <li key={c} className="flex gap-2">
                        <span className="font-bold text-error" aria-hidden>−</span>
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          )}

          {(s.whyChoose || s.summary) && (
            <section className="space-y-10">
              {s.whyChoose && (
                <div>
                  <h2 className="heading-1">Why choose {s.name}?</h2>
                  <div className="article-body mt-4" dangerouslySetInnerHTML={{ __html: s.whyChoose }} />
                </div>
              )}
              {s.summary && (
                <div className="tip-panel p-6 md:p-8">
                  <p className="text-[15px] font-bold text-primary-deep">→ Our verdict</p>
                  <div className="article-body mt-3" dangerouslySetInnerHTML={{ __html: s.summary }} />
                </div>
              )}
            </section>
          )}

          {/* Company */}
          {(s.company.name || s.company.about || s.company.headquarters) && (
            <section id="company" className="scroll-mt-[calc(var(--nav-height)+64px)]">
              <h2 className="heading-1">Company snapshot</h2>
              <dl className="mt-6 grid gap-5 sm:grid-cols-3">
                {s.company.name && (
                  <div className="spec-cell">
                    <dt>Company</dt>
                    <dd>{s.company.name}</dd>
                  </div>
                )}
                {s.company.headquarters && (
                  <div className="spec-cell">
                    <dt>Headquarters</dt>
                    <dd>{s.company.headquarters}</dd>
                  </div>
                )}
                {s.company.foundedYear && (
                  <div className="spec-cell">
                    <dt>Founded</dt>
                    <dd>{s.company.foundedYear}</dd>
                  </div>
                )}
              </dl>
              {s.company.about && <p className="mt-5 leading-relaxed">{s.company.about}</p>}
              <div className="mt-4 flex gap-4">
                {s.company.linkedin && (
                  <a href={s.company.linkedin} target="_blank" rel="noopener noreferrer" className="link-inline text-[14px]">
                    LinkedIn
                  </a>
                )}
                {s.company.socials?.x && (
                  <a href={s.company.socials.x} target="_blank" rel="noopener noreferrer" className="link-inline text-[14px]">
                    X / Twitter
                  </a>
                )}
              </div>
            </section>
          )}

          {/* Technical */}
          {tech.length > 0 && (
            <section id="technical" className="scroll-mt-[calc(var(--nav-height)+64px)]">
              <h2 className="heading-1">Technical snapshot</h2>
              <div className="mt-6 overflow-hidden rounded-[var(--radius-lg)] border border-hairline-strong">
                <table className="data-table">
                  <tbody>
                    {tech.map((t) => (
                      <tr key={t.label}>
                        <td className="w-1/3">{t.label}</td>
                        <td>
                          <Chips items={t.items} />
                        </td>
                      </tr>
                    ))}
                    <tr>
                      <td>API</td>
                      <td>{s.apiAvailable ? "Available" : "Not listed"}</td>
                    </tr>
                    {s.customizationLevel && (
                      <tr>
                        <td>Customization</td>
                        <td>{s.customizationLevel}</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {s.screenshots.length > 0 && (
            <section>
              <h2 className="heading-1">Screenshots</h2>
              <div className="no-scrollbar mt-6 flex snap-x gap-4 overflow-x-auto">
                {s.screenshots.map((src, i) => (
                  // eslint-disable-next-line @next/next/no-img-element -- screenshots live on arbitrary hosts
                  <img key={src} src={src} alt={`${s.name} screenshot ${i + 1}`} loading="lazy" className="h-64 w-auto snap-start rounded-[var(--radius-xxxl)] border border-hairline bg-mint-100 object-contain" />
                ))}
              </div>
            </section>
          )}

          {/* FAQs */}
          {s.faqs.length > 0 && (
            <section id="faqs" className="scroll-mt-[calc(var(--nav-height)+64px)]">
              <h2 className="heading-1">{s.name} FAQs</h2>
              <div className="mt-6">
                <FaqList faqs={s.faqs} />
              </div>
            </section>
          )}

          {/* Comparisons */}
          {comparisons.length > 0 && (
            <section>
              <h2 className="heading-1">{s.name} compared</h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {comparisons.map((c) => (
                  <ComparisonCard key={c.id} c={c} />
                ))}
              </div>
            </section>
          )}

          {/* Alternatives */}
          {alternatives.length > 0 && (
            <section id="alternatives" className="scroll-mt-[calc(var(--nav-height)+64px)]">
              <div className="flex items-end justify-between gap-4">
                <h2 className="heading-1">{s.name} alternatives</h2>
                <Link href={`/software/${s.slug}/alternatives`} className="link-green shrink-0 text-[14px]">
                  See all alternatives
                </Link>
              </div>
              <div className="mt-4 divide-y divide-hairline">
                {alternatives.slice(0, 5).map((a, i) => (
                  <SoftwareRow key={a.id} tool={a} rank={i + 1} />
                ))}
              </div>
            </section>
          )}

          {s.author && (
            <div className="flex gap-4 border-t border-hairline pt-8">
              {s.author.avatar && (
                // eslint-disable-next-line @next/next/no-img-element -- avatars live on arbitrary hosts
                <img src={s.author.avatar} alt={s.author.name} className="h-12 w-12 shrink-0 rounded-full object-cover" />
              )}
              <div>
                <p className="caption">Reviewed by</p>
                <p className="font-bold text-ink">{s.author.name}</p>
                {s.author.bio && <p className="mt-1 text-[14px] leading-relaxed">{s.author.bio}</p>}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <aside className="space-y-5">
          <div className="card p-5 lg:sticky lg:top-32">
            <div className="flex items-center gap-3">
              <ToolLogo src={s.logo} name={s.name} size={40} />
              <div>
                <p className="font-bold text-ink">{s.name}</p>
                <RatingInline value={s.editorRating ?? (s.ratingCount ? s.ratingAvg : null)} />
              </div>
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-4">
              <div className="spec-cell">
                <dt>Starting price</dt>
                <dd className="!text-[14px]">{s.startingPrice !== null ? `$${s.startingPrice}` : s.freePlan ? "Free" : "Custom"}</dd>
              </div>
              <div className="spec-cell">
                <dt>Free plan</dt>
                <dd className="!text-[14px]">{s.freePlan ? "Yes" : "No"}</dd>
              </div>
              <div className="spec-cell">
                <dt>Free trial</dt>
                <dd className="!text-[14px]">{s.freeTrial ? "Yes" : "No"}</dd>
              </div>
              <div className="spec-cell">
                <dt>API</dt>
                <dd className="!text-[14px]">{s.apiAvailable ? "Yes" : "No"}</dd>
              </div>
            </dl>
            {visit && (
              <a href={visit} target="_blank" rel={rel} className="btn btn-primary btn-block mt-5">
                Visit {s.name} ↗
              </a>
            )}
            <Link href={`/compare?a=${s.slug}`} className="btn btn-secondary btn-block mt-2">
              Compare with another tool
            </Link>
          </div>
          <VoteWidget slug={s.slug} name={s.name} />
        </aside>
      </div>
    </>
  );
}
