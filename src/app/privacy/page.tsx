import type { Metadata } from "next";
import HeroBand from "@/components/HeroBand";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${SITE_NAME} collects, uses and protects your information.`,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <>
      <HeroBand crumbs={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]} title={<>Privacy Policy</>} />
      <section className="container-site max-w-3xl py-12">
        <div className="article-body">
          <p><em>Last updated: {new Date().getFullYear()}</em></p>
          <p>This policy explains what {SITE_NAME} collects when you use the site and how it is used.</p>
          <h2>Information we collect</h2>
          <ul>
            <li><strong>Get Listed form:</strong> we store the tool details and email you send so we can review your submission.</li>
            <li><strong>Ratings:</strong> when you rate a tool we store the rating and a one-way hash of your connection details, so one visitor gets one vote. We never store your IP address.</li>
            <li><strong>Page views:</strong> we count views of reviews and comparisons. Counts are anonymous.</li>
          </ul>
          <h2>Cookies and local storage</h2>
          <p>We do not use advertising cookies. Your browser stores small flags (for example, that you already rated a tool) in local storage on your own device.</p>
          <h2>Affiliate links</h2>
          <p>Some outbound links are affiliate links. The vendor may set its own cookies when you visit their site; their privacy policy applies there.</p>
          <h2>Your choices</h2>
          <p>You can email us at any time to see or delete the data we hold about you.</p>
          <h2>Changes</h2>
          <p>We may update this policy from time to time. Changes will be posted on this page.</p>
        </div>
      </section>
    </>
  );
}
