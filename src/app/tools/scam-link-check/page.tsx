import type { Metadata } from "next";
import { ScamGuardClient } from "@/components/tools/ScamGuardClient";

export const metadata: Metadata = {
  title: "Scam Link & Fake Verification Guard",
  description:
    "Inspect suspicious SMS/WhatsApp URLs, detect homoglyphs and fake .apk links, and spot Win+R / PowerShell paste-hijack popups locally in your browser.",
};

const faqs = [
  {
    q: "Does checking a link here visit or ping the scam website?",
    a: "No. All URL parsing, punycode detection, and redirect inspection runs purely offline on the link text inside your browser.",
  },
  {
    q: "What is a ClickFix / fake verification paste-hijack popup?",
    a: "A modern scam where a fake CAPTCHA page silently copies a malicious command to your clipboard and tells you to press Win + R, Ctrl + V, and Enter. Never run commands from any webpage.",
  },
];

export default function ScamGuardPage() {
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
          Scam Link &amp; Fake Verification Guard
        </h1>
        <p className="text-sm text-slate-600">
          Inspect suspicious KYC/challan links, embedded redirects, and fake CAPTCHA paste-hijack
          commands without exposing your data or IP.
        </p>
      </div>

      <ScamGuardClient />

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