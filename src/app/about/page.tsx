import type { Metadata } from "next";
import Link from "next/link";
import HeroBand from "@/components/HeroBand";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: `About ${SITE_NAME}: independent SaaS reviews and comparisons, with ratings that are never for sale.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <HeroBand crumbs={[{ label: "Home", href: "/" }, { label: "About" }]} title={`About ${SITE_NAME}`} lead="We help teams pick software with confidence." />
      <section className="container-site max-w-3xl py-12">
        <div className="article-body">
          <p>
            Choosing software is harder than it should be. Every vendor says they are the best, pricing pages hide the real cost, and
            &quot;top 10&quot; lists are often ranked by who pays the most. {SITE_NAME} exists to cut through that.
          </p>
          <h2>What we do</h2>
          <ul>
            <li>Honest reviews of SaaS tools, with real plan-by-plan pricing.</li>
            <li>Head-to-head comparisons with a clear verdict for the matchups people search for.</li>
            <li>Alternatives for every tool, so you never get stuck with the first option.</li>
            <li>Free calculators for SaaS spend, ROI and annual vs monthly billing.</li>
          </ul>
          <h2>How we rate</h2>
          <p>
            Every tool gets an editor rating out of 5 based on features, ease of use, pricing transparency, support and value for
            money. Visitors can add a community rating too, and we show both.
          </p>
          <h2>How we make money</h2>
          <p>
            Some &quot;Visit website&quot; buttons are affiliate links. If you sign up through one, we may earn a commission at no
            cost to you. It never changes a score, a verdict or the order of a list, and vendors cannot pay to be listed.
          </p>
          <h2>Get in touch</h2>
          <p>
            Spotted something out of date? Want your tool reviewed? <Link href="/contact">Contact us</Link> or{" "}
            <Link href="/get-listed">submit your tool</Link>.
          </p>
        </div>
      </section>
    </>
  );
}
