import Link from "next/link";
import ToolLogo from "./ToolLogo";
import { RatingInline } from "./Stars";
import { priceLabel, type Software } from "@/lib/software";

const yesNo = (v: boolean) => (v ? <span className="font-semibold text-primary">✓ Yes</span> : <span className="text-muted">No</span>);
const list = (v: string[]) => (v.length ? v.join(", ") : <span className="text-faint">Not listed</span>);
const text = (v: string | number | null | undefined) => (v === null || v === undefined || v === "" ? <span className="text-faint">Not listed</span> : v);

/**
 * Side-by-side spec table, built automatically from two Software records.
 * comparison-row style: hairline rows, no vertical dividers.
 */
export default function SideBySide({ a, b }: { a: Software; b: Software }) {
  const rows: { label: string; a: React.ReactNode; b: React.ReactNode }[] = [
    { label: "Rating", a: <RatingInline value={a.editorRating ?? (a.ratingCount ? a.ratingAvg : null)} />, b: <RatingInline value={b.editorRating ?? (b.ratingCount ? b.ratingAvg : null)} /> },
    { label: "Starting price", a: priceLabel(a), b: priceLabel(b) },
    { label: "Free plan", a: yesNo(a.freePlan), b: yesNo(b.freePlan) },
    { label: "Free trial", a: yesNo(a.freeTrial), b: yesNo(b.freeTrial) },
    { label: "Pricing plans", a: a.pricing.length ? a.pricing.map((p) => p.planName).join(", ") : text(null), b: b.pricing.length ? b.pricing.map((p) => p.planName).join(", ") : text(null) },
    { label: "Category", a: text(a.category?.name), b: text(b.category?.name) },
    { label: "Best for", a: list(a.usedBy), b: list(b.usedBy) },
    { label: "Platforms", a: list(a.platforms), b: list(b.platforms) },
    { label: "Deployment", a: list(a.deployment), b: list(b.deployment) },
    { label: "Integrations", a: list(a.integrations.slice(0, 8)), b: list(b.integrations.slice(0, 8)) },
    { label: "API", a: yesNo(a.apiAvailable), b: yesNo(b.apiAvailable) },
    { label: "Security", a: list(a.securityCompliance), b: list(b.securityCompliance) },
    { label: "Support", a: list(a.supportChannels), b: list(b.supportChannels) },
    { label: "Customization", a: text(a.customizationLevel), b: text(b.customizationLevel) },
    { label: "Company", a: text(a.company.name), b: text(b.company.name) },
    { label: "Headquarters", a: text(a.company.headquarters), b: text(b.company.headquarters) },
    { label: "Founded", a: text(a.company.foundedYear), b: text(b.company.foundedYear) },
  ];

  const head = (s: Software) => (
    <th className="!bg-canvas !p-4 !normal-case !tracking-normal">
      <div className="flex flex-col items-start gap-2">
        <ToolLogo src={s.logo} name={s.name} size={44} />
        <Link href={`/software/${s.slug}`} className="text-[16px] font-bold text-ink hover:text-primary">
          {s.name}
        </Link>
      </div>
    </th>
  );

  const visit = (s: Software) =>
    s.visitUrl ? (
      <a href={s.visitUrl} target="_blank" rel={s.visitUrl !== s.websiteUrl ? "sponsored noopener noreferrer" : "noopener noreferrer"} className="btn btn-primary btn-sm">
        Visit {s.name}
      </a>
    ) : (
      <Link href={`/software/${s.slug}`} className="btn btn-secondary btn-sm">
        Read review
      </Link>
    );

  return (
    <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-hairline-strong">
      <table className="data-table min-w-[560px] table-fixed">
        <colgroup>
          <col className="w-[28%]" />
          <col />
          <col />
        </colgroup>
        <thead>
          <tr>
            <th className="!bg-canvas align-bottom">Feature</th>
            {head(a)}
            {head(b)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label}>
              <td>{r.label}</td>
              <td>{r.a}</td>
              <td>{r.b}</td>
            </tr>
          ))}
          <tr>
            <td />
            <td>{visit(a)}</td>
            <td>{visit(b)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
