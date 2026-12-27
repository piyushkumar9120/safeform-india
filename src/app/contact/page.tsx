import type { Metadata } from "next";
import { Mail, ExternalLink } from "lucide-react";
import { FeedbackClient } from "@/components/FeedbackClient";
import { SITE_CONFIG } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Contact the FormShield team for support, bug reports, or new tool requests.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Contact FormShield</h1>
        <p className="text-sm text-slate-600">
          Have questions, preset requests, or security feedback? Reach out directly below.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-slate-500">
            <Mail className="h-4 w-4 text-emerald-600" /> Email Support
          </div>
          <p className="mt-1.5 text-sm font-semibold text-slate-900">{SITE_CONFIG.contactEmail}</p>
        </div>
        <a
          href={SITE_CONFIG.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-emerald-400"
        >
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-slate-500">
            <ExternalLink className="h-4 w-4 text-slate-800" /> GitHub Repository
          </div>
          <p className="mt-1.5 truncate text-sm font-semibold text-emerald-700">
            {SITE_CONFIG.githubUrl}
          </p>
        </a>
      </div>

      <FeedbackClient mode="contact" />
    </div>
  );
}