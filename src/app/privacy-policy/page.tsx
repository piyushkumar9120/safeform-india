import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How FormShield keeps your photos, PDFs, resumes, and links 100% private in your browser.",
};

export default function PrivacyPolicyPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Privacy Policy</h1>
      <p className="text-xs text-slate-500">Last updated: December 2026</p>

      <section className="space-y-2 text-sm leading-relaxed text-slate-700">
        <h2 className="text-base font-bold text-slate-900">1. Zero File Uploads</h2>
        <p>
          <strong>{SITE_CONFIG.name}</strong> processes all images, signatures, PDFs, and resume
          documents locally inside your web browser using HTML5 Canvas and WebAssembly. Your files
          are never transmitted to or stored on our servers.
        </p>

        <h2 className="pt-2 text-base font-bold text-slate-900">2. No Account or PII Logging</h2>
        <p>
          All utilities work without sign-up or login. We do not log raw document text, Aadhaar/PAN
          images, resumes, or inspected URLs in analytics.
        </p>

        <h2 className="pt-2 text-base font-bold text-slate-900">3. Local Scam URL Inspection</h2>
        <p>
          When you inspect a suspicious link or verification text on {SITE_CONFIG.name}, analysis
          happens purely offline on the text in your browser without connecting to the suspicious
          website.
        </p>

        <h2 className="pt-2 text-base font-bold text-slate-900">4. Contact</h2>
        <p>
          For privacy questions, email us at <strong>{SITE_CONFIG.contactEmail}</strong>.
        </p>
      </section>
    </article>
  );
}