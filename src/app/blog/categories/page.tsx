import type { Metadata } from "next";
import Link from "next/link";
import HeroBand from "@/components/HeroBand";
import { getCategories, type Category } from "@/lib/blog";
import { SITE_NAME } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Blog Topics",
  description: `Browse the ${SITE_NAME} blog by topic: guides, reviews, pricing, alternatives and news.`,
  alternates: { canonical: "/blog/categories" },
};

export default async function CategoriesPage() {
  let categories: Category[] = [];
  try {
    categories = await getCategories();
  } catch (err) {
    console.error("[categories] data unavailable:", err);
  }

  return (
    <>
      <HeroBand crumbs={[{ label: "Home", href: "/" }, { label: "Blog", href: "/blog" }, { label: "Topics" }]} title="Blog topics" />

      <section className="container-site py-12">
        {categories.length === 0 ? (
          <p>No categories yet.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => (
              <Link key={c.id} href={`/blog/category/${c.slug}`} className="category-tile block p-6">
                <h2 className="heading-3">{c.name}</h2>
                {c.description && <p className="mt-2 text-[14px] leading-relaxed text-muted clamp-3">{c.description}</p>}
                <span className="mt-4 inline-block text-[13px] font-bold text-primary">
                  {c.postCount} article{c.postCount === 1 ? "" : "s"} →
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
