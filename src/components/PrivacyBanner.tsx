"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck, Lock, Menu, X } from "lucide-react";
import { SITE_CONFIG } from "@/lib/siteConfig";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Exam Photo Kit", href: "/tools/exam-photo-resizer/ssc-cgl" },
  { label: "PDF Tools", href: "/tools/pdf-target-kb" },
  { label: "ATS Check", href: "/tools/resume-ats-check" },
  { label: "Scam Guard", href: "/tools/scam-link-check" },
  { label: "Feedback", href: "/feedback" },
  { label: "Contact", href: "/contact" },
];

export function FormShieldLogo({ size = 34 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Left Blue Half Shield */}
      <path
        d="M32 4L10 13V30C10 45 19.5 55.8 32 60V4Z"
        fill="#0284C7"
        stroke="#0F2942"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Right Emerald Half Shield */}
      <path
        d="M32 4L54 13V30C54 45 44.5 55.8 32 60V4Z"
        fill="#10B981"
        stroke="#0F2942"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Document Inside */}
      <path
        d="M22 18H36L43 25V46C43 47.7 41.7 49 40 49H22C20.3 49 19 47.7 19 46V21C19 19.3 20.3 18 22 18Z"
        fill="#FFFFFF"
        stroke="#0F2942"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M36 18V25H43" fill="#E2E8F0" stroke="#0F2942" strokeWidth="2" strokeLinejoin="round" />
      {/* Green Checkmark */}
      <path
        d="M25.5 34.5L30 39L38.5 30"
        stroke="#10B981"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5">
          <FormShieldLogo size={36} />
          <div className="leading-tight">
            <span className="text-lg font-extrabold tracking-tight text-slate-900">
              Form<span className="text-emerald-600">Shield</span>
            </span>
            <span className="hidden text-[10px] font-semibold uppercase tracking-wider text-slate-500 sm:block">
              {SITE_CONFIG.tagline}
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-5 text-sm font-medium text-slate-600 lg:flex">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href.split("/").slice(0, 3).join("/"));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`transition hover:text-emerald-700 ${
                  active ? "font-bold text-emerald-700" : ""
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 sm:inline-flex">
            <Lock className="h-3.5 w-3.5" />
            100% Local
          </span>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
          <div className="flex flex-col gap-2">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}

export function PrivacyBanner() {
  return (
    <div className="border-b border-emerald-200 bg-emerald-50/80 px-4 py-2 text-center text-xs font-medium text-emerald-900 sm:text-sm">
      <span className="inline-flex items-center gap-1.5">
        <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
        <strong>100% Local Processing — No File Uploads:</strong> Your photos, signatures, and
        documents stay strictly inside your browser.
      </span>
    </div>
  );
}