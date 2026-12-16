import Link from "next/link";
import ToolLogo from "./ToolLogo";
import type { ComparisonSummary } from "@/lib/software";

const fmt = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

/** rate-card style tile: two logos, VS, headline, summary. */
export default function ComparisonCard({ c, featured = false }: { c: ComparisonSummary; featured?: boolean }) {
  return (
    <Link href={`/compare/${c.slug}`} className="card card-hover group relative flex flex-col rounded-[var(--radius-xxl)] p-5">
      {featured && <span className="pill pill-lime absolute left-4 top-4 uppercase">Popular</span>}
      <div className={`flex items-center gap-3 ${featured ? "mt-7" : ""}`}>
        <ToolLogo src={c.a.logo} name={c.a.name} size={40} />
        <span className="text-[12px] font-bold text-muted">VS</span>
        <ToolLogo src={c.b.logo} name={c.b.name} size={40} />
        <span className="icon-circle ml-auto h-8 w-8 bg-primary text-white" aria-hidden>
          <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 12 12 4M6 4h6v6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
      <h3 className="heading-3 mt-4 group-hover:text-primary">{c.title}</h3>
      {c.headline && <p className="mt-1 text-[14px] font-semibold text-primary">{c.headline}</p>}
      {c.summary && <p className="mt-2 text-[14px] leading-relaxed clamp-3">{c.summary}</p>}
      <p className="caption mt-auto pt-4">Updated {fmt(c.updatedAt)}</p>
    </Link>
  );
}
