import Link from "next/link";
import SearchBar from "@/components/SearchBar";
import SoftwareCard from "@/components/SoftwareCard";
import ComparisonCard from "@/components/ComparisonCard";
import PostCard from "@/components/PostCard";
import SectionHeader from "@/components/SectionHeader";
import CompareBuilder from "@/components/CompareBuilder";
import FaqList from "@/components/FaqList";
import { TrustBadges } from "@/components/HeroBand";
import { getPublishedPosts, type PostSummary } from "@/lib/blog";
import {
  displayRating,
  getAllSoftware,
  getComparisons,
  getSoftwareCategories,
  type ComparisonSummary,
  type SoftwareCategory,
  type SoftwareSummary,
} from "@/lib/software";
import { jsonLd, faqSchema } from "@/lib/schema";
import { SITE_NAME } from "@/lib/site";

export const revalidate = 300;

const FAQS = [
  {
    question: `What is ${SITE_NAME}?`,
    answer: `${SITE_NAME} is an independent site that reviews SaaS tools and compares them side by side, so you can pick the right software without sitting through ten sales demos.`,
  },
  {
    question: "How do you rate software?",
    answer:
      "Every tool gets an editor rating out of 5 based on features, ease of use, pricing transparency and support. Visitors can also leave a community rating, which we show next to ours.",
  },
  {
    question: "Do vendors pay for better rankings?",
    answer:
      "No. Some Visit Website buttons are affiliate links, which help keep the site free, but they never change a score, a verdict or the order of a list.",
  },
  {
    question: "Can I compare any two tools?",
    answer: "Yes. Use the compare builder to pick any two listed tools and see pricing, features, platforms and company details side by side.",
  },
  {
    question: "How do I get my tool listed?",
    answer: "Send it through the Get Listed form. We review every submission and add the ones that fit our categories.",
  },
];

export default async function HomePage() {
  let tools: SoftwareSummary[] = [];
  let comparisons: ComparisonSummary[] = [];
  let categories: SoftwareCategory[] = [];
  let posts: PostSummary[] = [];
  try {
    [tools, comparisons, categories, posts] = await Promise.all([
      getAllSoftware(),
      getComparisons(),
      getSoftwareCategories(),
      getPublishedPosts(),
    ]);
  } catch (err) {
    console.error("[home] data unavailable:", err);
  }

  const picks = [...tools]
    .sort((a, b) => Number(b.isEditorPick) - Number(a.isEditorPick) || Number(b.isFeatured) - Number(a.isFeatured) || (displayRating(b) ?? 0) - (displayRating(a) ?? 0))
    .slice(0, 6);
  const popular = [...comparisons].sort((a, b) => b.views - a.views).slice(0, 6);
  const homeCats = (categories.some((c) => c.isFeatured) ? categories.filter((c) => c.isFeatured) : categories).slice(0, 10);
  const shortcuts = popular.slice(0, 3);

  return (
    <>
      <script {...jsonLd(faqSchema(FAQS))} />

      {/* Hero */}
      <section className="hero-band">
        <div className="container-site hero-pad-home">
          <p className="editorial-badge">Independent SaaS reviews</p>
          <h1 className="display-xl mt-4 max-w-3xl">
            Find the right software, <span className="text-lime-hero">faster.</span>
          </h1>
          <p className="lead mt-5 max-w-2xl text-white/90">
            Honest reviews, real pricing and side-by-side comparisons of the SaaS tools teams actually use.
          </p>
          <SearchBar large className="mt-8 max-w-2xl !border-0" placeholder="Search tools like HubSpot, Notion, Semrush..." />
          {shortcuts.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2 text-[13px]">
              <span className="text-white/80">Popular:</span>
              {shortcuts.map((c) => (
                <Link key={c.id} href={`/compare/${c.slug}`} className="rounded-[var(--radius-xs)] bg-white/10 px-2.5 py-1 font-medium text-white hover:bg-white/20">
                  {c.title}
                </Link>
              ))}
            </div>
          )}
          <TrustBadges />
        </div>
      </section>

      {/* Stats strip */}
      <section className="border-b border-hairline">
        <dl className="container-site grid grid-cols-2 gap-6 py-8 md:grid-cols-4">
          {[
            { v: tools.length, l: "Tools reviewed" },
            { v: comparisons.length, l: "Head-to-head comparisons" },
            { v: categories.length, l: "Software categories" },
            { v: "Free", l: "No sign-up, ever" },
          ].map((s) => (
            <div key={s.l} className="spec-cell">
              <dt className="caption">{s.l}</dt>
              <dd className="text-[24px] font-bold text-primary tabular">{s.v}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Categories */}
      {homeCats.length > 0 && (
        <section className="container-site mt-14">
          <div className="panel-mint p-6 md:p-10">
            <SectionHeader eyebrow="Browse by use case" title="Software categories" href="/category" linkLabel="All categories" />
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
              {homeCats.map((c) => (
                <Link key={c.id} href={`/category/${c.slug}`} className="category-tile relative p-4">
                  <span className="icon-circle h-10 w-10 text-[18px]" aria-hidden>
                    {c.icon && !c.icon.startsWith("http") ? c.icon : c.name.charAt(0)}
                  </span>
                  <span className="mt-3 block text-[15px] font-bold text-ink">{c.name}</span>
                  <span className="caption">{c.toolCount} tools</span>
                  <svg aria-hidden viewBox="0 0 16 16" className="absolute right-3 top-3 h-4 w-4 text-primary" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 12 12 4M6 4h6v6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Editor picks */}
      {picks.length > 0 && (
        <section id="editor-picks" className="container-site mt-16">
          <SectionHeader eyebrow="Top rated" title="Editor picks" href="/software" linkLabel="Browse all software" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {picks.map((t) => (
              <SoftwareCard key={t.id} tool={t} />
            ))}
          </div>
        </section>
      )}

      {/* Compare builder */}
      {tools.length >= 2 && (
        <section className="container-site mt-16">
          <div className="tip-panel p-6 md:p-8">
            <p className="text-[15px] font-bold text-primary-deep">→ Quick comparison</p>
            <h2 className="heading-2 mt-2">Compare any two tools side by side</h2>
            <p className="mt-2 max-w-2xl">Pricing, free plans, platforms, integrations and company details in one table.</p>
            <div className="mt-5 rounded-[var(--radius-lg)] bg-white p-4">
              <CompareBuilder compact tools={tools.map((t) => ({ slug: t.slug, name: t.name, category: t.category?.name ?? null }))} />
            </div>
          </div>
        </section>
      )}

      {/* Popular comparisons */}
      {popular.length > 0 && (
        <section className="container-site mt-16">
          <SectionHeader eyebrow="Head to head" title="Popular comparisons" href="/compare/all" linkLabel="All comparisons" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {popular.map((c, i) => (
              <ComparisonCard key={c.id} c={c} featured={i === 0} />
            ))}
          </div>
        </section>
      )}

      {/* Why us */}
      <section className="container-site mt-16">
        <div className="grid gap-8 md:grid-cols-4">
          {[
            { t: "Discover alternatives", d: "Every review links to similar tools, so you never get stuck with the first option." },
            { t: "Side-by-side comparisons", d: "Clear tables and a written verdict for the matchups people search for most." },
            { t: "Real pricing", d: "Plan by plan pricing, free plans and trials, kept up to date." },
            { t: "Always free", d: "No sign-up, no paywall. Ratings are never for sale." },
          ].map((f) => (
            <div key={f.t}>
              <span className="icon-circle h-11 w-11" aria-hidden>
                <svg viewBox="0 0 16 16" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 8.5l3 3L13 4.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <h3 className="heading-3 mt-3">{f.t}</h3>
              <p className="mt-1.5 text-[15px] leading-relaxed">{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Blog */}
      {posts.length > 0 && (
        <section className="container-site mt-16">
          <SectionHeader eyebrow="Guides and insights" title="Latest from the blog" href="/blog" linkLabel="All articles" />
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {posts.slice(0, 3).map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        </section>
      )}

      {tools.length === 0 && posts.length === 0 && (
        <section className="container-site mt-16 text-center">
          <div className="panel-soft p-12">
            <h2 className="heading-2">Reviews are on the way</h2>
            <p className="mx-auto mt-2 max-w-md">The first software reviews and comparisons will appear here as soon as they are published.</p>
          </div>
        </section>
      )}

      {/* FAQ + newsletter */}
      <section className="container-site mt-16 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <SectionHeader eyebrow="FAQ" title="Common questions" />
          <FaqList faqs={FAQS} />
        </div>
        <div className="stat-dark h-fit p-7">
          <p className="editorial-badge">Why {SITE_NAME}</p>
          <h2 className="mt-3 text-[26px] font-bold leading-tight text-white">
            Every tool claims to be the best. <span className="text-lime-hero">We show you which one actually is.</span>
          </h2>
          <p className="mt-3 text-[14px] text-white/85">Real pricing, honest pros and cons, and a clear verdict. No demos, no sales calls.</p>
          <Link href="/compare" className="btn btn-on-band mt-6">
            Compare tools
          </Link>
        </div>
      </section>
    </>
  );
}
