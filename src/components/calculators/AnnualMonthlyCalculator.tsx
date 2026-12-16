"use client";

import { useState } from "react";
import { money, NumField, Results } from "./ui";

/** Keep inputs sane: finite, never negative. */
const clean = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);
/** Show cents only when the amount has them. */
const cash = (n: number) => money(n, Math.abs(Math.round(n * 100)) % 100 === 0 ? 0 : 2);
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export default function AnnualMonthlyCalculator() {
  const [monthlyIn, setMonthly] = useState(20);
  const [annualIn, setAnnual] = useState(192);
  const [seatsIn, setSeats] = useState(5);

  const monthly = clean(monthlyIn);
  const annual = clean(annualIn);
  const seats = Math.floor(clean(seatsIn));

  // Work in cents so prices like 9.99 do not pick up floating point noise.
  const mC = Math.round(monthly * 100);
  const aC = Math.round(annual * 100);

  const yearMonthly = (mC * 12 * seats) / 100;
  const yearAnnual = (aC * seats) / 100;
  const saving = yearMonthly - yearAnnual;

  // Month in which paying monthly has cost at least as much as the annual plan.
  // Annual is paid up front, so it only pays off if you stay this long.
  // null = annual never pays off inside its 12 month term.
  let breakEven: number | null;
  if (aC === 0) breakEven = 1; // annual plan is free
  else if (mC === 0) breakEven = null; // monthly plan is free
  else {
    const k = Math.ceil(aC / mC);
    breakEven = k <= 12 ? k : null;
  }

  let mainLabel: string;
  let mainValue: string;
  let advice: string;

  if (seats < 1) {
    mainLabel = "Add at least 1 seat";
    mainValue = "-";
    advice = "Enter how many seats you need to see the comparison.";
  } else if (mC === 0 && aC === 0) {
    mainLabel = "Both plans are free";
    mainValue = cash(0);
    advice = "Both plans cost nothing at these prices, so pick either one.";
  } else if (saving > 0) {
    mainLabel = "You save per year with annual";
    mainValue = cash(saving);
    advice =
      breakEven === 1
        ? "Annual costs no more than one month of the monthly plan, so it is the better deal even if you cancel early."
        : `Annual only pays off if you keep the tool for at least ${plural(breakEven!, "month")}. If you might cancel before that, monthly is cheaper. Annual plans are usually non-refundable.`;
  } else if (saving < 0) {
    mainLabel = "Annual costs more per year by";
    mainValue = cash(-saving);
    advice = "At these prices monthly is cheaper even if you keep the tool for the full year. Check that you entered the annual price per year, not per month.";
  } else {
    mainLabel = "Same price per year";
    mainValue = cash(0);
    advice = "Both plans cost the same over a year, so monthly is the safer choice because you can cancel any time.";
  }

  const discount = yearMonthly > 0 ? (saving / yearMonthly) * 100 : 0;
  const discountLabel = saving >= 0 ? "Annual discount vs monthly" : "Annual price premium vs monthly";

  const items =
    seats < 1 || (mC === 0 && aC === 0)
      ? []
      : [
          { label: "Yearly cost: monthly vs annual", value: `${cash(yearMonthly)} vs ${cash(yearAnnual)}` },
          { label: discountLabel, value: yearMonthly > 0 ? `${Math.abs(discount).toFixed(1)}%` : "-" },
          {
            label: "Annual pays off if you stay at least",
            value: breakEven === null ? "Never in the first year" : plural(breakEven, "month"),
          },
        ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <NumField label="Monthly plan price (per seat, per month)" prefix="$" value={monthlyIn} onChange={setMonthly} />
        <NumField label="Annual plan price (per seat, per year)" prefix="$" value={annualIn} onChange={setAnnual} />
        <NumField label="Seats" value={seatsIn} onChange={setSeats} step="1" min={1} />
      </div>
      <Results main={{ label: mainLabel, value: mainValue }} items={items} />
      <p className="text-[14px]">{advice}</p>
    </div>
  );
}
