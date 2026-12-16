"use client";

import { useState } from "react";
import { money, NumField, Results } from "./ui";

export default function RoiCalculator() {
  const [cost, setCost] = useState(300);
  const [setup, setSetup] = useState(500);
  const [hours, setHours] = useState(20);
  const [rate, setRate] = useState(40);
  const [revenue, setRevenue] = useState(500);

  const yearlyCost = cost * 12 + setup;
  const yearlyGain = (hours * rate + revenue) * 12;
  const net = yearlyGain - yearlyCost;
  const roi = yearlyCost > 0 ? (net / yearlyCost) * 100 : 0;
  const monthlyNet = hours * rate + revenue - cost;
  const payback = monthlyNet > 0 ? setup / monthlyNet : Infinity;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <NumField label="Tool cost per month" prefix="$" value={cost} onChange={setCost} />
        <NumField label="One-time setup cost" prefix="$" value={setup} onChange={setSetup} />
        <NumField label="Team hours saved per month" suffix="hrs" value={hours} onChange={setHours} />
        <NumField label="Average hourly cost of that time" prefix="$" value={rate} onChange={setRate} />
        <NumField label="Extra revenue per month (optional)" prefix="$" value={revenue} onChange={setRevenue} />
      </div>
      <Results
        main={{ label: "First-year ROI", value: `${roi.toFixed(0)}%` }}
        items={[
          { label: "Net value in year one", value: money(net) },
          { label: "Payback period", value: Number.isFinite(payback) ? (payback < 1 ? "Under 1 month" : `${payback.toFixed(1)} months`) : "Does not pay back" },
        ]}
      />
    </div>
  );
}
