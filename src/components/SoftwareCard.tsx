import Link from "next/link";
import ToolLogo from "./ToolLogo";
import { RatingInline } from "./Stars";
import { displayRating, priceLabel, type SoftwareSummary } from "@/lib/software";

/** product-card: logo, name, rating, price, actions. */
export default function SoftwareCard({ tool, headingLevel = "h3" }: { tool: SoftwareSummary; headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  const rating = displayRating(tool);
  return (
    <article className="card card-hover relative flex flex-col p-5">
      {tool.isEditorPick && <span className="award-ribbon absolute left-0 top-0">Editor pick</span>}
      <div className={`flex items-start gap-4 ${tool.isEditorPick ? "mt-5" : ""}`}>
        <ToolLogo src={tool.logo} name={tool.name} />
        <div className="min-w-0 flex-1">
          <H className="heading-3 truncate">
            <Link href={`/software/${tool.slug}`} className="hover:text-primary">
              {tool.name}
            </Link>
          </H>
          {tool.category && (
            <Link href={`/category/${tool.category.slug}`} className="caption hover:text-primary">
              {tool.category.name}
            </Link>
          )}
          <div className="mt-1">
            <RatingInline value={rating} count={tool.editorRating === null ? tool.ratingCount : undefined} />
          </div>
        </div>
      </div>
      {(tool.shortDescription || tool.tagline) && (
        <p className="mt-3 text-[14px] leading-relaxed clamp-2">{tool.shortDescription || tool.tagline}</p>
      )}
      <dl className="mt-4 grid grid-cols-2 gap-3">
        <div className="spec-cell">
          <dt>Pricing</dt>
          <dd className="!text-[13px]">{priceLabel(tool)}</dd>
        </div>
        <div className="spec-cell">
          <dt>Free option</dt>
          <dd className="!text-[13px]">{tool.freePlan ? "Free plan" : tool.freeTrial ? "Free trial" : "No"}</dd>
        </div>
      </dl>
      <div className="mt-auto flex gap-2 pt-5">
        <Link href={`/software/${tool.slug}`} className="btn btn-primary btn-sm flex-1">
          Read review
        </Link>
        <Link href={`/compare?a=${tool.slug}`} className="btn btn-secondary btn-sm">
          Compare
        </Link>
      </div>
    </article>
  );
}

/** Compact row used in sidebars and alternatives lists. */
export function SoftwareRow({ tool, rank }: { tool: SoftwareSummary; rank?: number }) {
  return (
    <Link href={`/software/${tool.slug}`} className="flex items-center gap-3 py-3 hover:text-primary">
      {rank !== undefined && <span className="w-5 text-[13px] font-bold text-muted">{rank}</span>}
      <ToolLogo src={tool.logo} name={tool.name} size={36} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-semibold text-ink">{tool.name}</span>
        <span className="caption block truncate">{priceLabel(tool)}</span>
      </span>
      <RatingInline value={displayRating(tool)} />
    </Link>
  );
}
