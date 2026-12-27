import { ShieldCheck, Lock } from "lucide-react";
import Link from "next/link";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-bold text-slate-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <span className="text-lg tracking-tight">
            SafeForm <span className="text-emerald-600">India</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
          <Link href="/tools/exam-photo-resizer/ssc-cgl" className="hover:text-emerald-700">
            Exam Photo Kit
          </Link>
          <Link href="/tools/pdf-target-kb" className="hover:text-emerald-700">
            PDF Tools
          </Link>
          <Link href="/tools/resume-ats-check" className="hover:text-emerald-700">
            ATS Check
          </Link>
          <Link href="/tools/scam-link-check" className="hover:text-emerald-700">
            Scam Guard
          </Link>
        </nav>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
          <Lock className="h-3.5 w-3.5" />
          100% Local Browser
        </span>
      </div>
    </header>
  );
}

export function PrivacyBanner() {
  return (
    <div className="border-b border-emerald-200 bg-emerald-50/80 px-4 py-2.5 text-center text-xs font-medium text-emerald-900 sm:text-sm">
      <span className="inline-flex items-center gap-1.5">
        <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
        <strong>100% Local Processing — No File Uploads:</strong> Your photos, signatures, and
        documents are processed directly inside your browser. Zero server uploads.
      </span>
    </div>
  );
}