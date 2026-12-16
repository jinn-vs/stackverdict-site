"use client";

import { useMemo, useState } from "react";
import { money, Results } from "./ui";

type Row = { name: string; category: string; cost: number; cycle: "monthly" | "yearly"; seats: number };
const CATS = ["Productivity", "Sales & CRM", "Marketing", "Communication", "Development", "Design", "Finance", "Other"];
const START: Row[] = [
  { name: "Slack", category: "Communication", cost: 8.75, cycle: "monthly", seats: 10 },
  { name: "Notion", category: "Productivity", cost: 10, cycle: "monthly", seats: 10 },
  { name: "HubSpot", category: "Sales & CRM", cost: 900, cycle: "yearly", seats: 1 },
];

export default function SpendCalculator() {
  const [rows, setRows] = useState<Row[]>(START);
  const set = (i: number, patch: Partial<Row>) => setRows((r) => r.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const monthlyOf = (r: Row) => (r.cycle === "yearly" ? r.cost / 12 : r.cost) * (r.seats || 1);

  const { monthly, byCat } = useMemo(() => {
    const byCat: Record<string, number> = {};
    let monthly = 0;
    rows.forEach((r) => {
      const m = monthlyOf(r);
      monthly += m;
      byCat[r.category] = (byCat[r.category] ?? 0) + m;
    });
    return { monthly, byCat };
  }, [rows]);
  const top = Object.entries(byCat).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-6">
      <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-hairline-strong">
        <table className="data-table min-w-[680px]">
          <thead>
            <tr>
              <th>Tool</th>
              <th>Category</th>
              <th>Price per seat</th>
              <th>Billing</th>
              <th>Seats</th>
              <th>Per month</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td>
                  <div className="field">
                    <input value={r.name} onChange={(e) => set(i, { name: e.target.value })} aria-label="Tool name" className="!py-2" />
                  </div>
                </td>
                <td>
                  <div className="field">
                    <select value={r.category} onChange={(e) => set(i, { category: e.target.value })} aria-label="Category" className="!py-2">
                      {CATS.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </td>
                <td>
                  <div className="field">
                    <span className="pl-2 text-muted">$</span>
                    <input type="number" min={0} step="any" value={r.cost} onChange={(e) => set(i, { cost: Number(e.target.value) })} aria-label="Price" className="!py-2" />
                  </div>
                </td>
                <td>
                  <div className="field">
                    <select value={r.cycle} onChange={(e) => set(i, { cycle: e.target.value as Row["cycle"] })} aria-label="Billing" className="!py-2">
                      <option value="monthly">Monthly</option>
                      <option value="yearly">Yearly</option>
                    </select>
                  </div>
                </td>
                <td>
                  <div className="field w-20">
                    <input type="number" min={1} value={r.seats} onChange={(e) => set(i, { seats: Number(e.target.value) })} aria-label="Seats" className="!py-2" />
                  </div>
                </td>
                <td className="tabular">{money(monthlyOf(r), 2)}</td>
                <td>
                  <button type="button" onClick={() => setRows((x) => x.filter((_, j) => j !== i))} className="text-[13px] font-semibold text-error">
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button type="button" className="btn-outline" onClick={() => setRows((r) => [...r, { name: "", category: "Other", cost: 0, cycle: "monthly", seats: 1 }])}>
        + Add a tool
      </button>
      <Results
        main={{ label: "Total yearly SaaS spend", value: money(monthly * 12) }}
        items={[
          { label: "Per month", value: money(monthly, 2) },
          { label: "Biggest category", value: top[0] ? `${top[0][0]} (${money(top[0][1] * 12)}/yr)` : "-" },
        ]}
      />
      {top.length > 1 && (
        <div>
          <p className="label">Spend by category (yearly)</p>
          <ul className="space-y-2">
            {top.map(([c, m]) => (
              <li key={c} className="grid grid-cols-[140px_1fr_90px] items-center gap-3 text-[14px]">
                <span className="text-ink">{c}</span>
                <span className="h-2 overflow-hidden rounded-full bg-hairline">
                  <span className="block h-full bg-primary" style={{ width: `${monthly ? (m / monthly) * 100 : 0}%` }} />
                </span>
                <span className="text-right tabular">{money(m * 12)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
