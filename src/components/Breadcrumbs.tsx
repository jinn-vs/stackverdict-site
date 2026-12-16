import Link from "next/link";

export type Crumb = { label: string; href?: string };

/** Breadcrumb trail. `onBand` = white text for the green hero band. */
export default function Breadcrumbs({ items, onBand = false }: { items: Crumb[]; onBand?: boolean }) {
  const base = onBand ? "text-white/80" : "text-muted";
  const hover = onBand ? "hover:text-white" : "hover:text-primary";
  const current = onBand ? "text-white" : "text-ink";
  return (
    <nav aria-label="Breadcrumb" className={`text-[12px] font-medium ${base}`}>
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((it, i) => {
          const last = i === items.length - 1;
          return (
            <li key={i} className="flex items-center gap-1.5">
              {last || !it.href ? (
                <span aria-current={last ? "page" : undefined} className={`max-w-[280px] truncate ${last ? current : ""}`}>
                  {it.label}
                </span>
              ) : (
                <Link href={it.href} className={`transition-colors ${hover}`}>
                  {it.label}
                </Link>
              )}
              {!last && (
                <svg aria-hidden viewBox="0 0 16 16" className="h-3 w-3 opacity-70" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="m6 4 4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
