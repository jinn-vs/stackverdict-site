"use client";

import { useState } from "react";

export default function NewsletterForm({ source = "site", dark = false }: { source?: string; dark?: boolean }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  if (state === "done") return <p className={`text-[14px] font-semibold ${dark ? "text-lime-panel" : "text-primary"}`}>Thanks! You are subscribed.</p>;

  return (
    <div>
    <form
      className="flex gap-2"
      onSubmit={async (e) => {
        e.preventDefault();
        setState("busy");
        const res = await fetch("/api/newsletter", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, source, website: "" }),
        }).catch(() => null);
        if (res?.ok) setState("done");
        else {
          setState("error");
          setMsg((await res?.json().catch(() => null))?.error ?? "Something went wrong. Try again.");
        }
      }}
    >
      <div className="field flex-1">
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" aria-label="Email" className="!py-2.5 text-[14px]" />
      </div>
      <button disabled={state === "busy"} className={`btn btn-sm ${dark ? "btn-on-band" : "btn-primary"}`}>
        {state === "busy" ? "..." : "Subscribe"}
      </button>
    </form>
    {state === "error" && <p role="alert" className={`mt-2 text-[13px] ${dark ? "text-white" : "text-error"}`}>{msg}</p>}
    </div>
  );
}
