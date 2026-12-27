import type { Metadata } from "next";
import { ResumeAtsClient } from "@/components/tools/ResumeAtsClient";

export const metadata: Metadata = {
  title: "Instant ATS & Resume Keyword Check (No Login)",
  description:
    "Check resume vs job description keyword gaps, verify PDF text readability, and inspect 1-page spacing locally in your browser.",
};

const faqs = [
  {
    q: "Is my resume PDF or personal contact info stored anywhere?",
    a: "No. SafeForm India extracts text from your PDF directly in your browser memory using WebAssembly. Nothing is uploaded or logged.",
  },
  {
    q: "Why does the ATS checker warn about image-only or scanned PDFs?",
    a: "Many automated Applicant Tracking Systems cannot read text flattened into images or Canva exports without a real text layer. Always export resumes as text-selectable PDFs.",
  },
];

export default function ResumeAtsPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div className="space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <div className="space-y-2">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Instant ATS &amp; Resume Keyword Check
        </h1>
        <p className="text-sm text-slate-600">
          Compare your resume against any Job Description, detect missing keywords, and preview
          1-page spacing — 100% locally with no sign-up.
        </p>
      </div>

      <ResumeAtsClient />

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-bold text-slate-900">Frequently Asked Questions</h2>
        <div className="space-y-4">
          {faqs.map((faq) => (
            <div key={faq.q}>
              <h3 className="text-sm font-semibold text-slate-900">{faq.q}</h3>
              <p className="mt-1 text-sm text-slate-600">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}