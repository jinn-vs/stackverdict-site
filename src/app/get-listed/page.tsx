import type { Metadata } from "next";
import HeroBand from "@/components/HeroBand";
import ListingForm from "@/components/ListingForm";
import { getSoftwareCategories } from "@/lib/software";
import { SITE_NAME } from "@/lib/site";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Get Your SaaS Listed",
  description: `Submit your SaaS tool to ${SITE_NAME}. Listings are free and every submission is reviewed by our editors.`,
  alternates: { canonical: "/get-listed" },
};

export default async function GetListedPage() {
  const cats = await getSoftwareCategories().catch(() => []);
  return (
    <>
      <HeroBand crumbs={[{ label: "Home", href: "/" }, { label: "Get listed" }]} title="Get your tool listed" lead="Listings are free. We review every submission and write an honest review for the tools we add." />
      <section className="container-site grid gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <ListingForm categories={cats.map((c) => c.name)} />
        <aside className="panel-mint h-fit p-6">
          <p className="heading-3">How it works</p>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-[15px]">
            <li>Send your tool with this form.</li>
            <li>We check it fits one of our categories.</li>
            <li>We test it and publish a review with real pricing.</li>
          </ol>
          <p className="mt-4 text-[14px]">Paid placement is not available. Ratings are never for sale.</p>
        </aside>
      </section>
    </>
  );
}
