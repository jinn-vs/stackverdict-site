"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import Logo from "./Logo";

const NAV = [
  { label: "Software", href: "/software" },
  { label: "Compare", href: "/compare/all" },
  { label: "Categories", href: "/category" },
  { label: "Free Tools", href: "/tools" },
  { label: "Blog", href: "/blog" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => {
    const root = "/" + href.split("/")[1];
    return pathname === href || pathname.startsWith(root + "/") || pathname === root;
  };

  return (
    <header className="sticky top-0 z-50 border-b border-hairline bg-canvas">
      <div className="container-site flex h-[var(--nav-height)] items-center gap-6">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {NAV.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? "page" : undefined}
              className={`flex h-[var(--nav-height)] items-center border-b-2 px-3 text-[14px] font-bold transition-colors ${
                isActive(l.href) ? "border-primary text-primary" : "border-transparent text-ink hover:text-primary"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto hidden items-center gap-3 md:flex">
          <Link href="/get-listed" className="btn btn-primary btn-sm">
            Get listed
          </Link>
        </div>
        <button
          type="button"
          aria-label="Menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="ml-auto inline-flex h-10 w-10 items-center justify-center text-ink md:ml-0 lg:hidden"
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {open ? <path d="M6 6l12 12M18 6 6 18" /> : <><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></>}
          </svg>
        </button>
      </div>
      {open && (
        <div className="border-t border-hairline bg-canvas lg:hidden">
          <div className="container-site flex flex-col gap-1 py-4">
            {NAV.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={`px-1 py-2.5 text-[15px] font-bold ${isActive(l.href) ? "text-primary" : "text-ink"}`}
              >
                {l.label}
              </Link>
            ))}
            <Link href="/get-listed" onClick={() => setOpen(false)} className="btn btn-primary mt-3">
              Get listed
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
