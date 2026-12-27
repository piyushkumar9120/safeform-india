"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import {
  ShieldAlert,
  Link2,
  Terminal,
  Upload,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import {
  analyzeSuspiciousUrl,
  analyzePasteOrVerificationText,
  type UrlAnalysisResult,
  type PasteAnalysisResult,
  type RiskLevel,
} from "@/lib/scamHeuristics";

const VISUAL_RED_FLAGS = [
  "Asks you to press Win + R or open Terminal",
  "Asks you to paste (Ctrl + V) a verification code",
  "Threatens urgent Aadhaar / Bank / PAN block",
  "Asks to download an .apk or remote app (AnyDesk)",
];

function riskBadgeStyle(level: RiskLevel) {
  if (level === "high") return "border-red-200 bg-red-50 text-red-900";
  if (level === "caution") return "border-amber-200 bg-amber-50 text-amber-900";
  return "border-emerald-200 bg-emerald-50 text-emerald-900";
}

function riskLabel(level: RiskLevel) {
  if (level === "high") return "HIGH RISK — Likely Scam / Phishing";
  if (level === "caution") return "CAUTION — Suspicious Signals Found";
  return "LOW RISK — Verify Domain Spelling";
}

export function ScamGuardClient() {
  const [tab, setTab] = useState<"url" | "paste">("url");

  // URL Tab
  const [urlInput, setUrlInput] = useState("");
  const [urlError, setUrlError] = useState<string | null>(null);
  const [urlResult, setUrlResult] = useState<UrlAnalysisResult | null>(null);

  // Paste / Verification Guard Tab
  const [pasteText, setPasteText] = useState("");
  const [checkedFlags, setCheckedFlags] = useState<string[]>([]);
  const [screenshotUrl, setScreenshotUrl] = useState<string | null>(null);
  const [pasteResult, setPasteResult] = useState<PasteAnalysisResult | null>(null);

  useEffect(() => {
    return () => {
      if (screenshotUrl) URL.revokeObjectURL(screenshotUrl);
    };
  }, [screenshotUrl]);

  function handleCheckUrl() {
    setUrlError(null);
    try {
      setUrlResult(analyzeSuspiciousUrl(urlInput));
    } catch (err) {
      setUrlError(err instanceof Error ? err.message : "Invalid URL.");
      setUrlResult(null);
    }
  }

  function handleSamplePhishingUrl() {
    const sample = "http://sbi-kyc-update.xyz/login?redirect=https://evil-verify.top/e-challan.apk";
    setUrlInput(sample);
    setUrlError(null);
    setUrlResult(analyzeSuspiciousUrl(sample));
  }

  function handleCheckPaste() {
    setPasteResult(analyzePasteOrVerificationText(pasteText, checkedFlags));
  }

  function handleSampleClickFix() {
    const sample =
      "Cloudflare Verification: Press Win + R, press Ctrl + V, and hit Enter.   powershell -w hidden -enc JABjAGwAaQBlAG4AdAA= # Verify Human ID 8842";
    const flags = [VISUAL_RED_FLAGS[0], VISUAL_RED_FLAGS[1]];
    setPasteText(sample);
    setCheckedFlags(flags);
    setPasteResult(analyzePasteOrVerificationText(sample, flags));
  }

  function toggleFlag(flag: string) {
    setCheckedFlags((prev) =>
      prev.includes(flag) ? prev.filter((f) => f !== flag) : [...prev, flag]
    );
  }

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setTab("url")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
            tab === "url"
              ? "bg-slate-900 text-white"
              : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
          }`}
        >
          <Link2 className="h-4 w-4" />
          Suspicious URL &amp; Redirect Checker
        </button>
        <button
          type="button"
          onClick={() => setTab("paste")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
            tab === "paste"
              ? "bg-slate-900 text-white"
              : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
          }`}
        >
          <Terminal className="h-4 w-4" />
          Fake Verification &amp; Paste-Hijack Guard
        </button>
      </div>

      {tab === "url" ? (
        <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-sm font-bold text-slate-900">
              Paste Suspicious SMS / WhatsApp / Email Link
            </label>
            <button
              type="button"
              onClick={handleSamplePhishingUrl}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700 hover:border-amber-400"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-600" />
              Test Sample Scam Link
            </button>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="e.g. https://bit.ly/3xyz or http://sbi-kyc.xyz"
              className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleCheckUrl}
              className="rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-bold text-white hover:bg-slate-800"
            >
              Inspect Locally
            </button>
          </div>

          <p className="text-xs text-slate-500">
            Zero outbound requests: SafeForm inspects the link text locally in your browser without
            connecting to the suspicious website.
          </p>

          {urlError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {urlError}
            </div>
          )}

          {urlResult && (
            <div className="space-y-4 pt-2">
              <div className={`rounded-xl border p-4 ${riskBadgeStyle(urlResult.riskLevel)}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-sm font-bold">
                    {urlResult.riskLevel === "low" ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      <ShieldAlert className="h-5 w-5" />
                    )}
                    {riskLabel(urlResult.riskLevel)}
                  </span>
                  <span className="rounded-full bg-white/80 px-3 py-0.5 text-xs font-bold">
                    Risk Score: {urlResult.riskScore}/100
                  </span>
                </div>
                <div className="mt-2 break-all text-xs opacity-90">
                  <strong>Host:</strong> {urlResult.hostname}
                </div>
              </div>

              <div className="space-y-2.5">
                {urlResult.findings.map((f, idx) => (
                  <div
                    key={`${f.title}-${idx}`}
                    className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs"
                  >
                    <AlertTriangle
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        f.severity === "high"
                          ? "text-red-600"
                          : f.severity === "medium"
                            ? "text-amber-600"
                            : "text-emerald-600"
                      }`}
                    />
                    <div>
                      <div className="font-bold text-slate-900">{f.title}</div>
                      <div className="mt-0.5 text-slate-600">{f.detail}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-sm font-bold text-slate-900">
                1. Paste Popup Instructions or Copied Clipboard Text
              </label>
              <button
                type="button"
                onClick={handleSampleClickFix}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700 hover:border-amber-400"
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                Test Sample ClickFix Scam
              </button>
            </div>

            <textarea
              rows={5}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder="Paste suspicious verification text or whatever a website copied to your clipboard (DO NOT paste it into Win+R or Terminal!)..."
              className="w-full rounded-xl border border-slate-300 p-3 font-mono text-xs text-slate-800 focus:border-emerald-500 focus:outline-none"
            />

            <div className="space-y-2">
              <span className="block text-xs font-bold text-slate-700">
                2. Did the popup/screen show any of these red flags?
              </span>
              <div className="grid gap-2 sm:grid-cols-2">
                {VISUAL_RED_FLAGS.map((flag) => (
                  <label
                    key={flag}
                    className="flex cursor-pointer items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-800 hover:border-amber-400"
                  >
                    <input
                      type="checkbox"
                      checked={checkedFlags.includes(flag)}
                      onChange={() => toggleFlag(flag)}
                      className="mt-0.5"
                    />
                    <span>{flag}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                3. Optional: Load Popup Screenshot Locally (for safe visual inspection)
              </label>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-700 hover:border-emerald-500">
                <Upload className="h-4 w-4 text-slate-500" />
                Select Screenshot (never uploaded)
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) setScreenshotUrl(URL.createObjectURL(f));
                  }}
                />
              </label>
            </div>

            <button
              type="button"
              onClick={handleCheckPaste}
              className="w-full rounded-xl bg-slate-900 py-3 text-sm font-bold text-white hover:bg-slate-800"
            >
              Analyze Verification Screen Risk
            </button>
          </div>

          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
            <h3 className="text-sm font-bold text-slate-900">Safety Assessment</h3>

            {screenshotUrl && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-2">
                <Image
                  src={screenshotUrl}
                  alt="Uploaded verification popup"
                  width={400}
                  height={250}
                  unoptimized
                  className="max-h-44 w-full rounded object-contain"
                />
              </div>
            )}

            {pasteResult ? (
              <div className="space-y-3">
                <div className={`rounded-xl border p-4 ${riskBadgeStyle(pasteResult.riskLevel)}`}>
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>{riskLabel(pasteResult.riskLevel)}</span>
                    <span>{pasteResult.riskScore}/100</span>
                  </div>
                </div>

                {pasteResult.findings.map((f, i) => (
                  <div
                    key={`${f.title}-${i}`}
                    className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs"
                  >
                    <div className="font-bold text-slate-900">{f.title}</div>
                    <div className="mt-0.5 text-slate-600">{f.detail}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex min-h-[180px] items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-center text-xs text-slate-400">
                Paste suspicious text or select observed red flags to inspect risk locally.
              </div>
            )}
          </div>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-500">
        <strong>Advisory Disclaimer:</strong> Automated heuristics help catch common phishing and
        clipboard-hijack tricks, but cannot guarantee 100% safety. Never share OTPs, PINs, or run
        untrusted terminal commands.
      </div>
    </div>
  );
}