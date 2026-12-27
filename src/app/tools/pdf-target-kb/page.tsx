import type { Metadata } from "next";
import { PdfToolsClient } from "@/components/tools/PdfToolsClient";

export const metadata: Metadata = {
  title: "Client-Side PDF Merge, Split & Target-KB Compressor",
  description:
    "Compress PDFs to 200KB, 300KB, or 500KB, merge marksheets, and extract pages directly inside your browser with zero file uploads.",
};

const faqs = [
  {
    q: "Are my marksheets, Aadhaar, or certificate PDFs uploaded to a server?",
    a: "Never. All merging, splitting, and KB compression happens locally inside your browser memory using WebAssembly and HTML5 Canvas.",
  },
  {
    q: "How does the Target-KB PDF compressor hit exact limits like 200 KB or 500 KB?",
    a: "It first attempts lossless object-stream optimization. If the file is still larger than your limit, it renders pages locally and optimizes JPEG quality and scale until the PDF fits under your KB target.",
  },
];

export default function PdfToolsPage() {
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
          Client-Side PDF Merge, Split &amp; Target-KB Compressor
        </h1>
        <p className="text-sm text-slate-600">
          Compress scanned documents under 200 KB / 500 KB, combine PDFs, or extract specific pages —
          100% locally in your browser.
        </p>
      </div>

      <PdfToolsClient />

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