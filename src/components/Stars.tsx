/** Rating stars in brand green. value is 0..5. */
export default function Stars({ value, size = 14 }: { value: number; size?: number }) {
  const pct = Math.max(0, Math.min(100, (value / 5) * 100));
  const row = (fill: string) => (
    <span className="flex" aria-hidden>
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} viewBox="0 0 20 20" width={size} height={size} fill={fill}>
          <path d="M10 1.5l2.6 5.5 6 .7-4.4 4.1 1.2 5.9L10 14.8 4.6 17.7l1.2-5.9L1.4 7.7l6-.7z" />
        </svg>
      ))}
    </span>
  );
  return (
    <span className="relative inline-flex" role="img" aria-label={`${value.toFixed(1)} out of 5`}>
      {row("#d8d9da")}
      <span className="absolute inset-0 overflow-hidden" style={{ width: `${pct}%` }}>
        {row("#008254")}
      </span>
    </span>
  );
}

export function RatingInline({ value, count }: { value: number | null; count?: number }) {
  if (value === null) return <span className="caption">Not rated yet</span>;
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="text-[15px] font-bold text-ink tabular">{value.toFixed(1)}</span>
      <Stars value={value} />
      {count !== undefined && count > 0 && <span className="caption">({count})</span>}
    </span>
  );
}
