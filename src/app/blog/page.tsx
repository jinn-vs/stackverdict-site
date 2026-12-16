import type { Metadata } from "next";
import PostCard from "@/components/PostCard";
import HeroBand from "@/components/HeroBand";
import { getPublishedPosts, type PostSummary } from "@/lib/blog";
import { SITE_NAME } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "SaaS Blog: Guides, Reviews & Buying Advice",
  description: `Every article from ${SITE_NAME}: SaaS buying guides, pricing breakdowns, alternatives and honest reviews.`,
  alternates: { canonical: "/blog" },
};

export default async function BlogIndex({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = (q ?? "").trim().toLowerCase();

  let posts: PostSummary[] = [];
  try {
    posts = await getPublishedPosts();
  } catch (err) {
    console.error("[blog] data unavailable:", err);
  }

  const filtered = query
    ? posts.filter(
        (p) =>
          p.title.toLowerCase().includes(query) ||
          p.excerpt.toLowerCase().includes(query) ||
          p.category?.name.toLowerCase().includes(query),
      )
    : posts;

  return (
    <>
      <HeroBand crumbs={[{ label: "Home", href: "/" }, { label: "Blog" }]} title="The StackVerdict blog" lead="Buying guides, pricing breakdowns and honest takes on the tools teams use.">
        <form action="/blog" className="field mt-6 max-w-md !border-0">
          <input type="search" name="q" defaultValue={q ?? ""} placeholder="Search articles..." aria-label="Search articles" />
          <button className="btn btn-primary btn-sm m-1">Search</button>
        </form>
      </HeroBand>

      <section className="container-site py-12">
        {query && (
          <p className="mb-6 text-sm">
            {filtered.length} result{filtered.length === 1 ? "" : "s"} for{" "}
            <span className="font-semibold text-ink">“{q}”</span>
          </p>
        )}

        {filtered.length === 0 ? (
          <p>No articles found{query ? " for that search" : " yet"}.</p>
        ) : (
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
