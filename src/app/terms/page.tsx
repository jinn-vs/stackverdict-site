import type { Metadata } from "next";
import HeroBand from "@/components/HeroBand";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `The terms and conditions for using ${SITE_NAME}.`,
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <>
      <HeroBand crumbs={[{ label: "Home", href: "/" }, { label: "Terms" }]} title={<>Terms of Service</>} />
      <section className="container-site max-w-3xl py-12">
        <div className="article-body">
          <p><em>Last updated: {new Date().getFullYear()}</em></p>
          <p>
            By accessing and using {SITE_NAME}, you agree to these Terms of Service. If you do not
            agree, please do not use the site.
          </p>
          <h2>Use of content</h2>
          <p>
            All content is for general informational purposes only. You may read and share links to
            our articles, but you may not copy or republish our content without permission.
          </p>
          <h2>No professional advice</h2>
          <p>
            Reviews, ratings, prices and comparisons are our editorial opinion and general
            information, not professional, legal or financial advice. Prices and features change;
            always confirm details on the vendor&apos;s own site before you buy.
          </p>
          <h2>Accuracy &amp; external links</h2>
          <p>
            We aim to keep information accurate and up to date but make no guarantees, and are not
            responsible for content on external sites we link to. Some outbound links are affiliate
            links; they never affect our ratings.
          </p>
          <h2>Changes</h2>
          <p>We may update these terms at any time. Continued use means you accept the current terms.</p>
        </div>
      </section>
    </>
  );
}
