"use client";

import { useState } from "react";
import Image from "next/image";
import {
  FileSearch,
  Upload,
  CheckCircle2,
  XCircle,
  Sparkles,
  FileText,
  AlertTriangle,
} from "lucide-react";
import {
  extractResumeFromPdf,
  analyzeResumeAgainstJD,
  type AtsAnalysisResult,
} from "@/lib/atsAnalyzer";

const SAMPLE_RESUME = `RAHUL SHARMA
rahul.sharma@example.com | +91 98765 43210 | github.com/rahul | linkedin.com/in/rahul

SKILLS
TypeScript, React, Next.js, Tailwind CSS, Node.js, PostgreSQL, Git, REST APIs

EXPERIENCE
Frontend Intern - FinTech Startup (May 2025 - Aug 2025)
- Built reusable React and TypeScript dashboard components, reducing page load time by 32%.
- Integrated REST APIs and improved mobile responsiveness across 12 screens.

PROJECTS
SafeForm Utility Hub (Next.js, WebAssembly)
- Designed a privacy-first browser tool for PDF merging and image compression with 0 server uploads.

EDUCATION
B.Tech in Computer Science (2022 - 2026)`;

const SAMPLE_JD = `We are hiring a Junior Full-Stack Developer to build fast, accessible web applications.
Requirements:
- Strong proficiency in TypeScript, React, Next.js, and Tailwind CSS.
- Experience building REST APIs with Node.js and PostgreSQL.
- Familiarity with Docker, CI/CD pipelines, unit testing (Vitest or Jest), and Git.
- Focus on web performance optimization and clean UI design.`;

export function ResumeAtsClient() {
  const [resumeText, setResumeText] = useState("");
  const [jdText, setJdText] = useState("");
  const [pdfName, setPdfName] = useState<string | null>(null);
  const [pageCount, setPageCount] = useState(1);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewDims, setPreviewDims] = useState<{ w: number; h: number }>({ w: 595, h: 842 });

  const [loadingPdf, setLoadingPdf] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AtsAnalysisResult | null>(null);

  async function handlePdfUpload(file: File | null) {
    if (!file) return;
    setError(null);
    setLoadingPdf(true);
    try {
      const extracted = await extractResumeFromPdf(file);
      setPdfName(file.name);
      setResumeText(extracted.text);
      setPageCount(extracted.pageCount);
      setPreviewUrl(extracted.page1PreviewUrl || null);
      if (extracted.previewWidth && extracted.previewHeight) {
        setPreviewDims({ w: extracted.previewWidth, h: extracted.previewHeight });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to read PDF file.");
    } finally {
      setLoadingPdf(false);
    }
  }

  function handleLoadSample() {
    setError(null);
    setPdfName(null);
    setPreviewUrl(null);
    setPageCount(1);
    setResumeText(SAMPLE_RESUME);
    setJdText(SAMPLE_JD);
    setAnalysis(analyzeResumeAgainstJD(SAMPLE_RESUME, SAMPLE_JD, 1));
  }

  function handleAnalyze() {
    setError(null);
    if (!resumeText.trim()) {
      setError("Please upload your Resume PDF or paste your resume text.");
      return;
    }
    if (!jdText.trim()) {
      setError("Please paste the Job Description (JD) to compare keywords.");
      return;
    }
    setAnalysis(analyzeResumeAgainstJD(resumeText, jdText, pageCount));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium text-slate-600">
          No login required • Resume text &amp; PDFs never leave your browser
        </p>
        <button
          type="button"
          onClick={handleLoadSample}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-400 hover:text-emerald-700"
        >
          <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
          Load Sample Resume &amp; JD
        </button>
      </div>

      {/* Inputs Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <label className="text-sm font-bold text-slate-900">1. Your Resume (PDF or Text)</label>
            {pdfName && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                <FileText className="h-3 w-3" /> {pdfName} ({pageCount}p)
              </span>
            )}
          </div>

          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-700 transition hover:border-emerald-500 hover:bg-emerald-50/40">
            <Upload className="h-4 w-4 text-slate-500" />
            {loadingPdf ? "Extracting text locally..." : "Upload Resume PDF (optional — or paste below)"}
            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => handlePdfUpload(e.target.files?.[0] ?? null)}
            />
          </label>

          <textarea
            rows={10}
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            placeholder="Extracted PDF text will appear here, or paste your resume text directly..."
            className="w-full rounded-xl border border-slate-300 p-3 text-xs leading-relaxed text-slate-800 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <label className="block text-sm font-bold text-slate-900">
            2. Target Job Description (JD)
          </label>
          <textarea
            rows={13}
            value={jdText}
            onChange={(e) => setJdText(e.target.value)}
            placeholder="Paste the job description (skills, requirements, responsibilities)..."
            className="w-full rounded-xl border border-slate-300 p-3 text-xs leading-relaxed text-slate-800 focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      <button
        type="button"
        onClick={handleAnalyze}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
      >
        <FileSearch className="h-4 w-4" />
        Run Instant ATS &amp; Keyword Check
      </button>

      {/* Results Dashboard */}
      {analysis && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Keyword Match Score
                </span>
                <div className="mt-1 flex items-baseline gap-2">
                  <span
                    className={`text-4xl font-extrabold ${
                      analysis.matchScore >= 70
                        ? "text-emerald-600"
                        : analysis.matchScore >= 45
                          ? "text-amber-600"
                          : "text-red-600"
                    }`}
                  >
                    {analysis.matchScore}%
                  </span>
                  <span className="text-xs text-slate-500">
                    ({analysis.matchedKeywords.length} of {analysis.totalJdKeywords} JD keywords matched)
                  </span>
                </div>
              </div>
              <div className="rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-700">
                <strong>{analysis.wordCount}</strong> words • <strong>{analysis.pageCount}</strong>{" "}
                page(s)
              </div>
            </div>

            {/* Missing Keywords */}
            <div>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-amber-800">
                Missing JD Keywords (Consider Adding if Relevant)
              </h3>
              {analysis.missingKeywords.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {analysis.missingKeywords.map((kw) => (
                    <span
                      key={kw}
                      className="rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-900"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-emerald-700">
                  Great coverage — all top extracted JD keywords appear in your resume!
                </p>
              )}
            </div>

            {/* Matched Keywords */}
            <div>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-emerald-800">
                Matched Keywords
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {analysis.matchedKeywords.map((kw) => (
                  <span
                    key={kw}
                    className="rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-900"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>

            {/* 5-Point Checklist */}
            <div className="space-y-2.5 pt-2">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700">
                ATS Structure &amp; Quality Checklist
              </h3>
              {analysis.checks.map((item) => (
                <div
                  key={item.label}
                  className="flex items-start gap-2.5 rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs"
                >
                  {item.passed ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  ) : (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  )}
                  <div>
                    <div className="font-semibold text-slate-900">{item.label}</div>
                    <div className="mt-0.5 text-slate-600">{item.detail}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-500">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span>
                Advisory check only: different ATS platforms weight keywords differently. Only add
                skills you genuinely possess.
              </span>
            </div>
          </div>

          {/* 1-Page Spacing & Margin Preview */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
            <h3 className="text-sm font-bold text-slate-900">1-Page Spacing &amp; Margin Preview</h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Dashed green box marks ideal 0.5-inch safe print margins
            </p>

            <div className="mt-4 flex justify-center rounded-xl border border-slate-200 bg-slate-100 p-4">
              {previewUrl ? (
                <div className="relative overflow-hidden rounded border border-slate-300 bg-white shadow">
                  <Image
                    src={previewUrl}
                    alt="Resume Page 1 Preview"
                    width={previewDims.w}
                    height={previewDims.h}
                    unoptimized
                    className="max-h-[420px] w-auto object-contain"
                  />
                  <div className="pointer-events-none absolute inset-4 border border-dashed border-emerald-500/70" />
                </div>
              ) : (
                <div className="relative aspect-[1/1.414] w-full max-w-[290px] overflow-hidden rounded border border-slate-300 bg-white p-6 shadow">
                  <div className="pointer-events-none absolute inset-4 border border-dashed border-emerald-500/60" />
                  <p className="line-clamp-[22] whitespace-pre-wrap font-mono text-[8px] leading-relaxed text-slate-700">
                    {resumeText}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}