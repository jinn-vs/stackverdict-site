"use client";

import { useState } from "react";

export default function ListingForm({ categories }: { categories: string[] }) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  if (state === "done")
    return (
      <div className="tip-panel p-6">
        <p className="heading-3">Thanks, we got it!</p>
        <p className="mt-2">We review every submission and will email you if your tool is added.</p>
      </div>
    );

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setState("busy");
        const data = Object.fromEntries(new FormData(e.currentTarget).entries());
        const res = await fetch("/api/listing", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).catch(() => null);
        if (res?.ok) setState("done");
        else {
          setState("error");
          setMsg((await res?.json().catch(() => null))?.error ?? "Something went wrong. Try again.");
        }
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="label">Tool name *</span>
          <span className="field"><input name="tool_name" required maxLength={120} /></span>
        </label>
        <label className="block">
          <span className="label">Website *</span>
          <span className="field"><input name="website_url" type="url" required placeholder="https://" /></span>
        </label>
        <label className="block">
          <span className="label">Your email *</span>
          <span className="field"><input name="email" type="email" required /></span>
        </label>
        <label className="block">
          <span className="label">Category</span>
          <span className="field">
            <select name="category" defaultValue="">
              <option value="">Choose...</option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
              <option>Other</option>
            </select>
          </span>
        </label>
      </div>
      <label className="block">
        <span className="label">Anything we should know?</span>
        <span className="field"><textarea name="message" rows={4} maxLength={2000} /></span>
      </label>
      {/* honeypot: hidden from people, bots fill it */}
      <input name="company_site" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      {state === "error" && <p className="text-[14px] text-error" role="alert">{msg}</p>}
      <button disabled={state === "busy"} className="btn btn-primary">
        {state === "busy" ? "Sending..." : "Submit tool"}
      </button>
    </form>
  );
}
