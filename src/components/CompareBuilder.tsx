"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Opt = { slug: string; name: string; category: string | null };

/** Pick any two tools, then go to /compare?a=..&b=.. */
export default function CompareBuilder({
  tools,
  a = "",
  b = "",
  compact = false,
}: {
  tools: Opt[];
  a?: string;
  b?: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const [first, setFirst] = useState(a);
  const [second, setSecond] = useState(b);

  const select = (value: string, set: (v: string) => void, other: string, label: string) => (
    <div className="flex-1">
      <label className="label">{label}</label>
      <div className="field">
        <select value={value} onChange={(e) => set(e.target.value)} aria-label={label}>
          <option value="">Choose a tool...</option>
          {tools
            .filter((t) => t.slug !== other)
            .map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.name}
                {t.category ? ` (${t.category})` : ""}
              </option>
            ))}
        </select>
      </div>
    </div>
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (first && second) router.push(`/compare?a=${first}&b=${second}`);
      }}
      className={`flex flex-col gap-4 md:flex-row md:items-end ${compact ? "" : "panel-soft p-5"}`}
    >
      {select(first, setFirst, second, "Tool 1")}
      <span className="hidden pb-3 text-[13px] font-bold text-muted md:block">VS</span>
      {select(second, setSecond, first, "Tool 2")}
      <button disabled={!first || !second} className="btn btn-primary disabled:opacity-50">
        Compare
      </button>
    </form>
  );
}
