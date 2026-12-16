import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import HeroBand from "@/components/HeroBand";
import SpendCalculator from "@/components/calculators/SpendCalculator";
import SwitchSaveCalculator from "@/components/calculators/SwitchSaveCalculator";
import RoiCalculator from "@/components/calculators/RoiCalculator";
import AnnualMonthlyCalculator from "@/components/calculators/AnnualMonthlyCalculator";
import { getTool, TOOLS, type ToolSlug } from "@/lib/tools";
import { jsonLd, breadcrumbSchema } from "@/lib/schema";
import { absoluteUrl, brandDescription } from "@/lib/site";

export const dynamicParams = false;
export const generateStaticParams = () => TOOLS.map((t) => ({ slug: t.slug }));

const CALCS: Record<ToolSlug, React.ComponentType> = {
  "saas-spend-calculator": SpendCalculator,
  "switch-and-save-calculator": SwitchSaveCalculator,
  "saas-roi-calculator": RoiCalculator,
  "annual-vs-monthly-calculator": AnnualMonthlyCalculator,
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const t = getTool((await params).slug);
  if (!t) return {};
  return { title: `${t.name} (Free)`, description: brandDescription(t.short), alternates: { canonical: `/tools/${t.slug}` } };
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const t = getTool((await params).slug);
  if (!t) notFound();
  const Calc = CALCS[t.slug];
  const others = TOOLS.filter((x) => x.slug !== t.slug);
  const crumbs = [{ label: "Home", href: "/" }, { label: "Free tools", href: "/tools" }, { label: t.name }];
  return (
    <>
      <script
        {...jsonLd(
          breadcrumbSchema(crumbs.map((c) => ({ name: c.label, url: c.href ?? `/tools/${t.slug}` }))),
          {
            "@type": "WebApplication",
            name: t.name,
            url: absoluteUrl(`/tools/${t.slug}`),
            applicationCategory: "BusinessApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
            description: t.short,
          },
        )}
      />
      <HeroBand crumbs={crumbs} title={t.name} lead={t.intro} />
      <section className="container-site grid gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0">
          <Calc />
        </div>
        <aside>
          <p className="eyebrow mb-3">More free tools</p>
          <ul className="divide-y divide-hairline">
            {others.map((o) => (
              <li key={o.slug}>
                <Link href={`/tools/${o.slug}`} className="block py-3 text-[15px] font-semibold text-ink hover:text-primary">
                  {o.name}
                </Link>
              </li>
            ))}
          </ul>
          <div className="panel-mint mt-6 p-5">
            <p className="font-bold text-ink">Looking for a cheaper tool?</p>
            <p className="mt-1 text-[14px]">Browse alternatives and compare prices side by side.</p>
            <Link href="/software?sort=price" className="link-green mt-3 inline-block text-[14px]">
              Cheapest tools first
            </Link>
          </div>
        </aside>
      </section>
    </>
  );
}
