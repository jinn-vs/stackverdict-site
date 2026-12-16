import Link from "next/link";
import Logo from "./Logo";
import { getSoftwareCategories } from "@/lib/software";
import { SITE_NAME, SITE_TAGLINE, SOCIALS } from "@/lib/site";

const EXPLORE = [
  { label: "All software", href: "/software" },
  { label: "Comparisons", href: "/compare/all" },
  { label: "Compare any two tools", href: "/compare" },
  { label: "Free calculators", href: "/tools" },
  { label: "Blog", href: "/blog" },
];
const COMPANY = [
  { label: "About", href: "/about" },
  { label: "Get listed", href: "/get-listed" },
  { label: "Write for us", href: "/write-for-us" },
  { label: "Contact", href: "/contact" },
];
const LEGAL = [
  { label: "Privacy policy", href: "/privacy" },
  { label: "Terms of service", href: "/terms" },
];

function Col({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div>
      <h4 className="eyebrow !text-lime-panel">{title}</h4>
      <ul className="mt-4 space-y-2.5">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-[14px] text-white/85 hover:text-white">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function Footer() {
  const cats = await getSoftwareCategories().catch(() => []);
  const top = cats.filter((c) => c.toolCount > 0 || c.isFeatured).slice(0, 6);
  return (
    <footer className="hero-band mt-24 text-[14px] text-white/85">
      <div className="container-site py-14">
        <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <Logo onDark />
            <p className="mt-4 leading-relaxed">{SITE_TAGLINE}. Independent reviews, real pricing and clear verdicts.</p>
            <p className="mt-6 text-[20px] font-bold leading-snug text-white">
              Stop guessing. <span className="text-lime-hero">Start comparing.</span>
            </p>
          </div>
          <Col title="Explore" links={EXPLORE} />
          <Col title="Categories" links={top.map((c) => ({ label: c.name, href: `/category/${c.slug}` }))} />
          <div className="space-y-10">
            <Col title="Company" links={COMPANY} />
            <Col title="Legal" links={LEGAL} />
          </div>
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t border-white/20 pt-6 md:flex-row md:items-center md:justify-between">
          <p className="caption !text-white/70">
            © {new Date().getFullYear()} {SITE_NAME}. Some links may be affiliate links; they never change our ratings.
          </p>
          {SOCIALS.length > 0 && (
            <ul className="flex gap-4">
              {SOCIALS.map((s) => (
                <li key={s.href}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="caption !text-white/70 hover:!text-white">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </footer>
  );
}
