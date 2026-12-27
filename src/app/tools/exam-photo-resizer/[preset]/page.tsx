import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EXAM_PRESETS, PRESET_LIST } from "@/lib/examPresets";
import { ExamPhotoTool } from "@/components/tools/ExamPhotoTool";

interface PageProps {
  params: Promise<{ preset: string }>;
}

export async function generateStaticParams() {
  return PRESET_LIST.map((p) => ({ preset: p.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { preset } = await params;
  const data = EXAM_PRESETS[preset];
  if (!data) return {};

  return {
    title: data.shortTitle,
    description: `Resize and compress ${data.name} photos & signatures to exact ${data.minKB}KB–${data.maxKB}KB directly in your browser. Zero server uploads.`,
  };
}

export default async function ExamPresetPage({ params }: PageProps) {
  const { preset } = await params;
  const data = EXAM_PRESETS[preset];
  if (!data) notFound();

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: data.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.a,
      },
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
          {data.shortTitle}
        </h1>
        <p className="text-sm text-slate-600">
          Recommended: <strong>{data.photoWidth}×{data.photoHeight}px</strong> • Target:{" "}
          <strong>{data.minKB}–{data.maxKB} KB</strong> • 100% browser processing
        </p>
      </div>

      <ExamPhotoTool initialPresetSlug={data.slug} />

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-bold text-slate-900">
          Frequently Asked Questions ({data.name})
        </h2>
        <div className="space-y-4">
          {data.faqs.map((faq) => (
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