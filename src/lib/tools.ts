/** Free calculators. Slugs are URLs: /tools/<slug>. */
export const TOOLS = [
  {
    slug: "saas-spend-calculator",
    name: "SaaS Spend Calculator",
    short: "Add up every subscription and see your monthly and yearly SaaS spend by category.",
    intro: "List the tools your team pays for. We total monthly and annual spend and show where the money goes, so you can spot overlap and unused seats.",
  },
  {
    slug: "switch-and-save-calculator",
    name: "Switch & Save Calculator",
    short: "Compare your current tool with an alternative over 1 to 3 years, migration costs included.",
    intro: "Thinking of switching tools? Enter both prices, your seat count and the one-time cost of moving. We show the real savings and when switching pays for itself.",
  },
  {
    slug: "saas-roi-calculator",
    name: "SaaS ROI Calculator",
    short: "Turn hours saved and extra revenue into ROI, payback period and net yearly value.",
    intro: "Estimate the return on a new tool from the time it saves your team and any revenue it adds, against what it costs.",
  },
  {
    slug: "annual-vs-monthly-calculator",
    name: "Annual vs Monthly Calculator",
    short: "See how much annual billing saves compared with paying monthly, and the break-even point.",
    intro: "Most SaaS tools discount yearly plans. Enter both prices to see the saving, the effective discount and how many months you need to stay for annual to win.",
  },
] as const;

export type ToolSlug = (typeof TOOLS)[number]["slug"];
export const getTool = (slug: string) => TOOLS.find((t) => t.slug === slug) ?? null;
