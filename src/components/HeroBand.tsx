import Breadcrumbs, { type Crumb } from "./Breadcrumbs";

/** Green gradient band that opens every editorial page. */
export default function HeroBand({
  crumbs,
  eyebrow,
  title,
  lead,
  children,
  narrow = false,
}: {
  crumbs?: Crumb[];
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  lead?: React.ReactNode;
  children?: React.ReactNode;
  narrow?: boolean;
}) {
  return (
    <section className="hero-band">
      <div className={`container-site hero-pad ${narrow ? "max-w-4xl" : ""}`}>
        {crumbs && <Breadcrumbs items={crumbs} onBand />}
        {eyebrow && <div className="mt-5">{eyebrow}</div>}
        <h1 className={`display-lg ${crumbs || eyebrow ? "mt-4" : ""} max-w-3xl`}>{title}</h1>
        {lead && <div className="lead mt-4 max-w-2xl text-white/90">{lead}</div>}
        {children}
      </div>
    </section>
  );
}

export function TrustBadges() {
  const items = ["Hands-on testing", "No paid rankings", "Updated regularly"];
  return (
    <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
      {items.map((t) => (
        <li key={t} className="editorial-badge">
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
            <path d="M3 8.5l3 3L13 4.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {t}
        </li>
      ))}
    </ul>
  );
}
