import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "Disclaimer",
  description: "Important advisory disclaimers for FormShield exam presets, ATS checks, and scam heuristics.",
};

export default function DisclaimerPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Disclaimer</h1>
      <p className="text-xs text-slate-500">Last updated: December 2026</p>

      <section className="space-y-3 text-sm leading-relaxed text-slate-700">
        <h2 className="text-base font-bold text-slate-900">1. Not Affiliated with Government Bodies</h2>
        <p>
          <strong>{SITE_CONFIG.name}</strong> is an independent privacy-first utility hub and is not
          affiliated with SSC, UPSC, NTA, AKTU, NSDL, UTIITSL, or any government agency.
        </p>
        <h2 className="text-base font-bold text-slate-900">2. Verify Official Exam Notifications</h2>
        <p>
          Exam photo dimensions and KB limits may change in new official notifications. Always
          cross-check the latest official brochure before uploading documents.
        </p>
        <h2 className="text-base font-bold text-slate-900">3. Advisory Security &amp; ATS Checks</h2>
        <p>
          Scam Link Guard and ATS Resume Check results are automated heuristics for advisory
          guidance only and do not guarantee complete protection or hiring outcomes.
        </p>
      </section>
    </article>
  );
}