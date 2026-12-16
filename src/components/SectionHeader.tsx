import Link from "next/link";

export default function SectionHeader({
  eyebrow,
  title,
  href,
  linkLabel = "View all",
  id,
}: {
  eyebrow?: string;
  title: string;
  href?: string;
  linkLabel?: string;
  id?: string;
}) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 id={id} className="heading-1 mt-1">
          {title}
        </h2>
      </div>
      {href && (
        <Link href={href} className="link-green shrink-0 text-[14px]">
          {linkLabel}
        </Link>
      )}
    </div>
  );
}
