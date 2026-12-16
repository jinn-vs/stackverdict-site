"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/** Site-wide search: software, comparisons and articles (/search?q=). */
export default function SearchBar({
  className = "",
  placeholder = "Search software, comparisons...",
  large = false,
  defaultValue = "",
}: {
  className?: string;
  placeholder?: string;
  large?: boolean;
  defaultValue?: string;
}) {
  const router = useRouter();
  const [q, setQ] = useState(defaultValue);
  return (
    <form
      role="search"
      className={`field ${className}`}
      onSubmit={(e) => {
        e.preventDefault();
        const v = q.trim();
        router.push(v ? `/search?q=${encodeURIComponent(v)}` : "/software");
      }}
    >
      <svg aria-hidden viewBox="0 0 20 20" className="ml-3 h-4 w-4 shrink-0 text-muted" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="9" cy="9" r="6" />
        <path d="m15 15 3 3" strokeLinecap="round" />
      </svg>
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={placeholder}
        aria-label="Search"
        className={large ? "!py-4 text-[16px]" : "!py-2.5 text-[14px]"}
      />
      {large && (
        <button type="submit" className="btn btn-primary m-1">
          Search
        </button>
      )}
    </form>
  );
}
