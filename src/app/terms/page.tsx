import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "Terms of Use for FormShield browser utilities.",
};

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Terms of Use</h1>
      <p className="text-xs text-slate-500">Last updated: December 2026</p>

      <section className="space-y-3 text-sm leading-relaxed text-slate-700">
        <p>
          By using <strong>{SITE_CONFIG.name}</strong>, you agree to use these client-side utilities
          for lawful personal, educational, and career purposes.
        </p>
        <h2 className="text-base font-bold text-slate-900">1. No Warranty</h2>
        <p>
          All tools are provided &ldquo;as-is&rdquo; without warranties of any kind. Always inspect your
          downloaded photos, signatures, and PDFs before submitting them on official portals.
        </p>
        <h2 className="text-base font-bold text-slate-900">2. Acceptable Use</h2>
        <p>
          You are solely responsible for the documents you process and any final form submissions
          you make on third-party portals.
        </p>
      </section>
    </article>
  );
}