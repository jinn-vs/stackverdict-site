"use client";

import { useEffect, useState } from "react";

/** Community rating: one vote per visitor per tool (enforced server-side). */
export default function VoteWidget({ slug, name }: { slug: string; name: string }) {
  const [hover, setHover] = useState(0);
  const [voted, setVoted] = useState<number | null>(null);
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");
  const key = `sv-vote-${slug}`;

  useEffect(() => {
    const v = Number(localStorage.getItem(key));
    if (v) setVoted(v);
  }, [key]);

  const vote = async (rating: number) => {
    setState("busy");
    const res = await fetch("/api/vote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, rating }),
    }).catch(() => null);
    if (res?.ok) {
      localStorage.setItem(key, String(rating));
      setVoted(rating);
      setState("idle");
    } else setState("error");
  };

  return (
    <div className="panel-soft p-5">
      <p className="text-[15px] font-bold text-ink">Used {name}? Rate it</p>
      {voted ? (
        <p className="mt-2 text-[14px] text-primary">Thanks! You rated it {voted}/5. Ratings refresh within a few minutes.</p>
      ) : (
        <div className="mt-3 flex items-center gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              disabled={state === "busy"}
              onMouseEnter={() => setHover(n)}
              onClick={() => vote(n)}
              aria-label={`Rate ${n} out of 5`}
              className="p-0.5"
            >
              <svg viewBox="0 0 20 20" width={28} height={28} fill={n <= hover ? "#008254" : "#d8d9da"}>
                <path d="M10 1.5l2.6 5.5 6 .7-4.4 4.1 1.2 5.9L10 14.8 4.6 17.7l1.2-5.9L1.4 7.7l6-.7z" />
              </svg>
            </button>
          ))}
        </div>
      )}
      {state === "error" && <p className="mt-2 text-[13px] text-error">Could not save your vote. Try again later.</p>}
    </div>
  );
}
