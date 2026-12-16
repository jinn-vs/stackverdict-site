"use client";

import { useState } from "react";
import { money, NumField, Results } from "./ui";

export default function SwitchSaveCalculator() {
  const [current, setCurrent] = useState(25);
  const [next, setNext] = useState(15);
  const [seats, setSeats] = useState(10);
  const [migration, setMigration] = useState(1500);
  const [years, setYears] = useState(2);

  const monthlySaving = (current - next) * seats;
  const total = monthlySaving * 12 * years - migration;
  const payback = monthlySaving > 0 ? migration / monthlySaving : Infinity;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <NumField label="Current tool price (per seat / month)" prefix="$" value={current} onChange={setCurrent} />
        <NumField label="New tool price (per seat / month)" prefix="$" value={next} onChange={setNext} />
        <NumField label="Number of seats" value={seats} onChange={setSeats} step="1" min={1} />
        <NumField label="One-time migration cost" prefix="$" value={migration} onChange={setMigration} />
      </div>
      <div>
        <span className="label">Time frame</span>
        <div className="flex gap-2">
          {[1, 2, 3].map((y) => (
            <button key={y} type="button" onClick={() => setYears(y)} className={`btn btn-sm ${years === y ? "btn-primary" : "btn-secondary"}`}>
              {y} year{y > 1 ? "s" : ""}
            </button>
          ))}
        </div>
      </div>
      <Results
        main={{ label: `Net ${total >= 0 ? "savings" : "extra cost"} over ${years} year${years > 1 ? "s" : ""}`, value: money(Math.abs(total)) }}
        items={[
          { label: "Monthly difference", value: `${monthlySaving >= 0 ? "" : "-"}${money(Math.abs(monthlySaving))}` },
          { label: "Migration pays back in", value: Number.isFinite(payback) ? `${Math.ceil(payback)} month${Math.ceil(payback) === 1 ? "" : "s"}` : "Never at these prices" },
        ]}
      />
      <p className="text-[14px]">
        Tip: include the hidden costs of moving (training time, data import, a few weeks of running both tools) in the migration figure.
      </p>
    </div>
  );
}
