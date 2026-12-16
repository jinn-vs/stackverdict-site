"use client";

export const money = (n: number, digits = 0) =>
  (Number.isFinite(n) ? n : 0).toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: digits, minimumFractionDigits: digits });

export function NumField({
  label,
  value,
  onChange,
  prefix,
  suffix,
  step = "any",
  min = 0,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  prefix?: string;
  suffix?: string;
  step?: string;
  min?: number;
}) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <span className="field">
        {prefix && <span className="pl-3 text-[14px] text-muted">{prefix}</span>}
        <input type="number" inputMode="decimal" min={min} step={step} value={Number.isFinite(value) ? value : ""} onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))} />
        {suffix && <span className="pr-3 text-[14px] text-muted">{suffix}</span>}
      </span>
    </label>
  );
}

/** stat-block-dark for the headline result, stat-chip-light for the rest. */
export function Results({ main, items }: { main: { label: string; value: string }; items: { label: string; value: string }[] }) {
  return (
    <div className="tip-panel p-5" aria-live="polite">
      <div className="grid gap-3 sm:grid-cols-[1.2fr_1fr]">
        <div className="stat-dark p-5">
          <p className="caption !text-white/80">{main.label}</p>
          <p className="mt-1 text-[30px] font-bold tabular">{main.value}</p>
        </div>
        <div className="grid gap-3">
          {items.map((i) => (
            <div key={i.label} className="rounded-[var(--radius-lg)] bg-white px-4 py-3">
              <p className="caption">{i.label}</p>
              <p className="text-[18px] font-bold text-ink tabular">{i.value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
