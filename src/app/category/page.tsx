import type { Metadata } from "next";
import Link from "next/link";
import HeroBand from "@/components/HeroBand";
import { getSoftwareCategories, type SoftwareCategory } from "@/lib/software";
import { jsonLd, breadcrumbSchema, collectionPageSchema } from "@/lib/schema";
import { SITE_NAME } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Software Categories",
  description: `Browse SaaS tools by use case on ${SITE_NAME}: CRM, project management, email marketing, SEO, AI writing and more.`,
  alternates: { canonical: "/category" },
};

export default async function CategoriesIndex() {
  let cats: SoftwareCategory[] = [];
  try {
    cats = await getSoftwareCategories();
  } catch (err) {
    console.error("[category] data unavailable:", err);
  }
  return (
    <>
      <script
        {...jsonLd(
          breadcrumbSchema([
            { name: "Home", url: "/" },
            { name: "Categories", url: "/category" },
          ]),
          collectionPageSchema({
            url: "/category",
            name: "Software categories",
            description: `All software categories on ${SITE_NAME}.`,
            items: cats.map((c) => ({ name: c.name, url: `/category/${c.slug}` })),
          }),
        )}
      />
      <HeroBand
        crumbs={[{ label: "Home", href: "/" }, { label: "Categories" }]}
        title="Software categories"
        lead="Pick a use case to see the best tools for it, ranked and compared."
      />
      <section className="container-site py-10">
        <div className="panel-mint p-6 md:p-10">
          {cats.length === 0 ? (
            <p>No categories yet.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {cats.map((c) => (
                <Link key={c.id} href={`/category/${c.slug}`} className="category-tile relative block p-6">
                  <span className="icon-circle h-11 w-11 text-[20px]" aria-hidden>
                    {c.icon && !c.icon.startsWith("http") ? c.icon : c.name.charAt(0)}
                  </span>
                  <h2 className="heading-3 mt-4">{c.name}</h2>
                  {c.description && <p className="mt-1.5 text-[14px] leading-relaxed text-muted clamp-2">{c.description}</p>}
                  <p className="mt-3 text-[13px] font-bold text-primary">
                    {c.toolCount} tool{c.toolCount === 1 ? "" : "s"}
                  </p>
                  <svg aria-hidden viewBox="0 0 16 16" className="absolute right-4 top-4 h-4 w-4 text-primary" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 12 12 4M6 4h6v6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
