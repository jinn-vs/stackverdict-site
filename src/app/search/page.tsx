import type { Metadata } from "next";
import Link from "next/link";
import HeroBand from "@/components/HeroBand";
import SearchBar from "@/components/SearchBar";
import SoftwareCard from "@/components/SoftwareCard";
import ComparisonCard from "@/components/ComparisonCard";
import PostCard from "@/components/PostCard";
import { getAllSoftware, getComparisons, getSoftwareCategories } from "@/lib/software";
import { getPublishedPosts } from "@/lib/blog";

export const metadata: Metadata = { title: "Search", robots: { index: false, follow: true } };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const term = q.trim().toLowerCase();
  const [tools, cmps, posts, cats] = await Promise.all([
    getAllSoftware().catch(() => []),
    getComparisons().catch(() => []),
    getPublishedPosts().catch(() => []),
    getSoftwareCategories().catch(() => []),
  ]);
  const has = (s: string | null | undefined) => Boolean(term) && (s ?? "").toLowerCase().includes(term);
  const t = tools.filter((x) => has(x.name) || has(x.tagline) || has(x.shortDescription) || has(x.category?.name));
  const c = cmps.filter((x) => has(x.title) || has(x.headline));
  const p = posts.filter((x) => has(x.title) || has(x.excerpt));
  const k = cats.filter((x) => has(x.name));
  const total = t.length + c.length + p.length + k.length;

  return (
    <>
      <HeroBand crumbs={[{ label: "Home", href: "/" }, { label: "Search" }]} title={term ? `Results for “${q}”` : "Search"}>
        <SearchBar large defaultValue={q} className="mt-6 max-w-2xl !border-0" />
      </HeroBand>
      <section className="container-site space-y-12 py-10">
        {term && total === 0 && (
          <div className="panel-soft p-10 text-center">
            <p className="heading-3">Nothing found for “{q}”</p>
            <p className="mt-2">
              Try a shorter word, or <Link href="/software" className="link-green">browse all software</Link>.
            </p>
          </div>
        )}
        {k.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {k.map((x) => (
              <Link key={x.id} href={`/category/${x.slug}`} className="pill pill-mint !text-[13px]">
                Category: {x.name}
              </Link>
            ))}
          </div>
        )}
        {t.length > 0 && (
          <div>
            <h2 className="heading-2 mb-5">Software ({t.length})</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {t.map((x) => (
                <SoftwareCard key={x.id} tool={x} />
              ))}
            </div>
          </div>
        )}
        {c.length > 0 && (
          <div>
            <h2 className="heading-2 mb-5">Comparisons ({c.length})</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {c.map((x) => (
                <ComparisonCard key={x.id} c={x} />
              ))}
            </div>
          </div>
        )}
        {p.length > 0 && (
          <div>
            <h2 className="heading-2 mb-5">Articles ({p.length})</h2>
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {p.map((x) => (
                <PostCard key={x.id} post={x} />
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
}
