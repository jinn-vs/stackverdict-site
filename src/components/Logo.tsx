import Link from "next/link";
import { SITE_NAME } from "@/lib/site";

/** Wordmark in brand green with a lime check mark (logo-wordmark). */
export default function Logo({ className = "", onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    <Link href="/" aria-label={`${SITE_NAME} home`} className={`inline-flex items-center gap-2 ${className}`}>
      <svg viewBox="0 0 32 32" className="h-8 w-8 shrink-0" aria-hidden>
        <rect width="32" height="32" rx="6" fill={onDark ? "#ffffff" : "#008254"} />
        <path d="M8 16.5l5 5L24 10" fill="none" stroke={onDark ? "#008254" : "#8dc63f"} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className={`text-[20px] font-bold tracking-tight ${onDark ? "text-white" : "text-primary"}`}>
        Stack<span className={onDark ? "text-lime-hero" : "text-forest"}>Verdict</span>
      </span>
    </Link>
  );
}
