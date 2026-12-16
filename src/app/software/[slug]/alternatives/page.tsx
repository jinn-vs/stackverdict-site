import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import HeroBand from "@/components/HeroBand";
import ToolLogo from "@/components/ToolLogo";
import { RatingInline } from "@/components/Stars";
import { displayRating, findComparison, getAllSoftware, getAlternatives, getSoftware, priceLabel } from "@/lib/software";
import { jsonLd, breadcrumbSchema, collectionPageSchema } from "@/lib/schema";
import { brandDescription, brandTitle, SITE_NAME, SITE_URL, YEAR } from "@/lib/site";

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
  if (!s) return { title: "Not found", robots: { index: false, follow: false } };
  const alts = await getAlternatives(s).catch(() => []);
  const title = brandTitle(`${alts.length > 1 ? `${alts.length} ` : ""}Best ${s.name} Alternatives in ${YEAR}`);
  const description = brandDescription(
    `Looking for a ${s.name} alternative? Compare ${alts
      .slice(0, 4)
      .map((a) => a.name)
      .join(", ")}${alts.length > 4 ? " and more" : ""} on price, features and ratings.`,
  );
  const url = `${SITE_URL}/software/${slug}/alternatives`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    // Thin page if there is nothing to list: keep it out of the index.
    ...(alts.length === 0 ? { robots: { index: false, follow: true } } : {}),
    openGraph: { type: "article", title, description, url, siteName: SITE_NAME, locale: "en_US" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function AlternativesPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = await getSoftware(slug).catch(() => null);
  if (!s) notFound();
  const alts = await getAlternatives(s, 20).catch(() => []);
  const pairs = await Promise.all(alts.map((a) => findComparison(s.slug, a.slug).catch(() => null)));

  const crumbs = [
    { label: "Home", href: "/" },
    { label: "Software", href: "/software" },
    { label: s.name, href: `/software/${s.slug}` },
    { label: "Alternatives" },
  ];

  return (
    <>
      <script
        {...jsonLd(
          breadcrumbSchema(crumbs.map((c) => ({ name: c.label, url: c.href ?? `/software/${s.slug}/alternatives` }))),
          collectionPageSchema({
            url: `/software/${s.slug}/alternatives`,
            name: `${s.name} alternatives`,
            description: `Tools similar to ${s.name}.`,
            items: alts.map((a) => ({ name: a.name, url: `/software/${a.slug}` })),
          }),
        )}
      />
      <HeroBand
        crumbs={crumbs}
        title={`Best ${s.name} alternatives in ${YEAR}`}
        lead={
          alts.length
            ? `${alts.length} tools that do what ${s.name} does, ranked by our rating. Compare price, free plans and features, then read the full review.`
            : `We have not listed alternatives to ${s.name} yet.`
        }
      />

      <section className="container-site py-10">
        <div className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
          <ToolLogo src={s.logo} name={s.name} />
          <div className="flex-1">
            <p className="caption">You are comparing against</p>
            <p className="heading-3">{s.name}</p>
            <p className="text-[14px]">{priceLabel(s)}</p>
          </div>
          <Link href={`/software/${s.slug}`} className="btn-outline">
            Read {s.name} review
          </Link>
        </div>

        {alts.length > 0 && (
          <ol className="mt-8 space-y-4">
            {alts.map((a, i) => {
              const cmp = pairs[i];
              return (
                <li key={a.id} className="card relative p-5 md:p-6">
                  {i === 0 && <span className="award-ribbon absolute left-0 top-0">Top alternative</span>}
                  <div className={`flex flex-col gap-5 md:flex-row md:items-start ${i === 0 ? "mt-5" : ""}`}>
                    <div className="flex flex-1 gap-4">
                      <span className="text-[20px] font-bold text-faint">{i + 1}</span>
                      <ToolLogo src={a.logo} name={a.name} size={56} />
                      <div className="min-w-0 flex-1">
                        <h2 className="heading-3">
                          <Link href={`/software/${a.slug}`} className="hover:text-primary">
                            {a.name}
                          </Link>
                        </h2>
                        <RatingInline value={displayRating(a)} />
                        {(a.shortDescription || a.tagline) && <p className="mt-2 text-[15px] leading-relaxed">{a.shortDescription || a.tagline}</p>}
                        <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                          <div className="spec-cell">
                            <dt>Pricing</dt>
                            <dd className="!text-[13px]">{priceLabel(a)}</dd>
                          </div>
                          <div className="spec-cell">
                            <dt>Free plan</dt>
                            <dd className="!text-[13px]">{a.freePlan ? "Yes" : "No"}</dd>
                          </div>
                          <div className="spec-cell">
                            <dt>Free trial</dt>
                            <dd className="!text-[13px]">{a.freeTrial ? "Yes" : "No"}</dd>
                          </div>
                        </dl>
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col gap-2 md:w-52">
                      <Link href={`/software/${a.slug}`} className="btn btn-primary btn-sm">
                        Read review
                      </Link>
                      <Link href={cmp ? `/compare/${cmp.slug}` : `/compare?a=${s.slug}&b=${a.slug}`} className="btn btn-secondary btn-sm">
                        {s.name} vs {a.name}
                      </Link>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </>
  );
}
