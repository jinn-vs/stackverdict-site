"use client";

import { useEffect } from "react";

/** Counts a page view once per session (pages are static, so this runs client-side). */
export default function ViewPing({ type, slug }: { type: "software" | "comparison"; slug: string }) {
  useEffect(() => {
    const k = `sv-view-${type}-${slug}`;
    if (sessionStorage.getItem(k)) return;
    sessionStorage.setItem(k, "1");
    navigator.sendBeacon?.("/api/view", new Blob([JSON.stringify({ type, slug })], { type: "application/json" }));
  }, [type, slug]);
  return null;
}
