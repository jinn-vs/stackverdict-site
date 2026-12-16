import type { Metadata } from "next";
import HeroBand from "@/components/HeroBand";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Write for Us",
  description: `Write for ${SITE_NAME}: contribute SaaS guides, honest reviews and buying advice as a guest author.`,
  alternates: { canonical: "/write-for-us" },
};

export default function WriteForUsPage() {
  return (
    <>
      <HeroBand crumbs={[{ label: "Home", href: "/" }, { label: "Write for us" }]} title="Write for us" />
      <section className="container-site max-w-3xl py-12">
        <div className="article-body">
          <p>
            Use SaaS tools every day and know them well? {SITE_NAME} welcomes guest contributors: operators, marketers, developers
            and founders who can help readers pick the right software.
          </p>
          <h2>What we are looking for</h2>
          <ul>
            <li>Hands-on reviews based on real use</li>
            <li>&quot;How we chose&quot; stories and buying guides</li>
            <li>Workflow guides that show a tool solving a real problem</li>
            <li>Pricing breakdowns and cost-saving tips</li>
          </ul>
          <h2>Our guidelines</h2>
          <ul>
            <li>Original and unpublished</li>
            <li>Around 1,000 words or more, with clear headings and screenshots where useful</li>
            <li>Honest and balanced, with cons as well as pros</li>
            <li>No undisclosed affiliate links or paid placements</li>
          </ul>
          <h2>How to submit</h2>
          <p>
            Email your pitch or draft to{" "}
            <a href={`mailto:${CONTACT_EMAIL}?subject=Write%20for%20Us`}>{CONTACT_EMAIL}</a> with the subject &quot;Write for Us&quot;.
            Include your topic, a short bio and links to past writing. We reply if it is a good fit.
          </p>
        </div>
      </section>
    </>
  );
}
