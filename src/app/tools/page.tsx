import type { Metadata } from "next";
import Link from "next/link";
import HeroBand from "@/components/HeroBand";
import { TOOLS } from "@/lib/tools";
import { jsonLd, breadcrumbSchema } from "@/lib/schema";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Free SaaS Calculators",
  description: `Free calculators from ${SITE_NAME}: SaaS spend, switch and save, ROI and annual vs monthly billing. No sign-up.`,
  alternates: { canonical: "/tools" },
};

export default function ToolsIndex() {
  return (
    <>
      <script {...jsonLd(breadcrumbSchema([{ name: "Home", url: "/" }, { name: "Free tools", url: "/tools" }]))} />
      <HeroBand crumbs={[{ label: "Home", href: "/" }, { label: "Free tools" }]} title="Free SaaS calculators" lead="Quick math for software decisions. No sign-up, nothing stored." />
      <section className="container-site py-10">
        <div className="grid gap-5 sm:grid-cols-2">
          {TOOLS.map((t) => (
            <Link key={t.slug} href={`/tools/${t.slug}`} className="category-tile relative block p-6">
              <span className="icon-circle h-11 w-11" aria-hidden>
                <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="4" y="2.5" width="12" height="15" rx="1.5" />
                  <path d="M7 6h6M7 10h1M10 10h1M13 10h0M7 13h1M10 13h1M13 13h0" strokeLinecap="round" />
                </svg>
              </span>
              <h2 className="heading-3 mt-4">{t.name}</h2>
              <p className="mt-2 text-[14px] leading-relaxed text-muted">{t.short}</p>
              <p className="mt-4 text-[13px] font-bold text-primary">Open calculator →</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
