"use client";

import { useState, useEffect } from "react";
import {
  FileText,
  Layers,
  Scissors,
  Gauge,
  Upload,
  Download,
  ArrowUp,
  ArrowDown,
  Trash2,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import {
  getPdfInfo,
  mergePdfs,
  splitPdf,
  compressPdfToTargetKB,
  type PdfOutputResult,
} from "@/lib/pdfTools";

type TabMode = "merge" | "split" | "compress";

const KB_PRESETS = [100, 200, 300, 500, 1024];

export function PdfToolsClient() {
  const [tab, setTab] = useState<TabMode>("compress");

  // Merge state
  const [mergeFiles, setMergeFiles] = useState<File[]>([]);

  // Split & Compress single-file state
  const [singleFile, setSingleFile] = useState<File | null>(null);
  const [singleInfo, setSingleInfo] = useState<{ pageCount: number; sizeKB: number } | null>(null);
  const [pageRange, setPageRange] = useState("1-2");
  const [targetKB, setTargetKB] = useState(200);

  const [processing, setProcessing] = useState(false);
  const [progressMsg, setProgressMsg] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PdfOutputResult | null>(null);

  useEffect(() => {
    return () => {
      if (result?.url) URL.revokeObjectURL(result.url);
    };
  }, [result]);

  function switchTab(next: TabMode) {
    setTab(next);
    setError(null);
    setResult(null);
    setProgressMsg("");
  }

  async function handleSingleFileSelect(file: File | null) {
    setError(null);
    setResult(null);
    setSingleFile(file);
    setSingleInfo(null);
    if (!file) return;

    try {
      const info = await getPdfInfo(file);
      setSingleInfo(info);
      setPageRange(info.pageCount > 1 ? `1-${Math.min(2, info.pageCount)}` : "1");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to read PDF.");
    }
  }

  function handleAddMergeFiles(files: FileList | null) {
    if (!files) return;
    setError(null);
    setResult(null);
    setMergeFiles((prev) => [...prev, ...Array.from(files)]);
  }

  function moveMergeFile(idx: number, dir: -1 | 1) {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= mergeFiles.length) return;
    setMergeFiles((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, item);
      return copy;
    });
  }

  function removeMergeFile(idx: number) {
    setMergeFiles((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleRun() {
    setError(null);
    setResult(null);
    setProcessing(true);
    setProgressMsg("Processing locally in browser...");

    try {
      if (tab === "merge") {
        const res = await mergePdfs(mergeFiles);
        setResult(res);
      } else if (tab === "split") {
        if (!singleFile) throw new Error("Please select a PDF file first.");
        const res = await splitPdf(singleFile, pageRange);
        setResult(res);
      } else {
        if (!singleFile) throw new Error("Please select a PDF file first.");
        if (targetKB < 20) throw new Error("Target KB must be at least 20 KB.");
        const res = await compressPdfToTargetKB(singleFile, targetKB, setProgressMsg);
        setResult(res);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "PDF processing failed.");
    } finally {
      setProcessing(false);
      setProgressMsg("");
    }
  }

  const savingsPct =
    result && result.originalKB > 0
      ? Math.max(0, Math.round(((result.originalKB - result.sizeKB) / result.originalKB) * 100))
      : 0;

  return (
    <div className="space-y-6">
      {/* Mode Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => switchTab("compress")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
            tab === "compress"
              ? "bg-slate-900 text-white"
              : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
          }`}
        >
          <Gauge className="h-4 w-4" />
          Target-KB Compressor
        </button>
        <button
          type="button"
          onClick={() => switchTab("merge")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
            tab === "merge"
              ? "bg-slate-900 text-white"
              : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
          }`}
        >
          <Layers className="h-4 w-4" />
          Merge PDFs
        </button>
        <button
          type="button"
          onClick={() => switchTab("split")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
            tab === "split"
              ? "bg-slate-900 text-white"
              : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
          }`}
        >
          <Scissors className="h-4 w-4" />
          Split / Extract Pages
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Controls */}
        <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7">
          {tab === "merge" ? (
            <div className="space-y-4">
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center transition hover:border-emerald-500 hover:bg-emerald-50/40">
                <Upload className="mb-2 h-6 w-6 text-slate-500" />
                <span className="text-sm font-medium text-slate-700">
                  Click to add PDF files (select 2 or more)
                </span>
                <span className="mt-1 text-xs text-slate-500">
                  Files stay strictly inside your browser
                </span>
                <input
                  type="file"
                  accept="application/pdf"
                  multiple
                  className="hidden"
                  onChange={(e) => handleAddMergeFiles(e.target.files)}
                />
              </label>

              {mergeFiles.length > 0 && (
                <ul className="space-y-2">
                  {mergeFiles.map((file, idx) => (
                    <li
                      key={`${file.name}-${idx}`}
                      className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                    >
                      <span className="flex items-center gap-2 truncate font-medium text-slate-800">
                        <FileText className="h-4 w-4 shrink-0 text-emerald-600" />
                        <span className="truncate">{file.name}</span>
                        <span className="text-slate-400">
                          ({(file.size / 1024).toFixed(0)} KB)
                        </span>
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveMergeFile(idx, -1)}
                          className="rounded p-1 text-slate-500 hover:bg-slate-200"
                          title="Move up"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveMergeFile(idx, 1)}
                          className="rounded p-1 text-slate-500 hover:bg-slate-200"
                          title="Move down"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeMergeFile(idx)}
                          className="rounded p-1 text-red-500 hover:bg-red-100"
                          title="Remove"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center transition hover:border-emerald-500 hover:bg-emerald-50/40">
                <Upload className="mb-2 h-6 w-6 text-slate-500" />
                <span className="text-sm font-medium text-slate-700">
                  {singleFile ? singleFile.name : "Click to select a PDF file"}
                </span>
                <span className="mt-1 text-xs text-slate-500">
                  {singleInfo
                    ? `Loaded: ${singleInfo.pageCount} page(s) • ${singleInfo.sizeKB} KB`
                    : "Files never leave your browser"}
                </span>
                <input
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={(e) => handleSingleFileSelect(e.target.files?.[0] ?? null)}
                />
              </label>

              {tab === "compress" && (
                <div className="space-y-3">
                  <label className="block text-xs font-semibold text-slate-700">
                    Target Max Size (KB)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {KB_PRESETS.map((kb) => (
                      <button
                        key={kb}
                        type="button"
                        onClick={() => setTargetKB(kb)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                          targetKB === kb
                            ? "bg-emerald-600 text-white"
                            : "border border-slate-200 bg-white text-slate-700 hover:border-emerald-400"
                        }`}
                      >
                        {kb >= 1024 ? "1 MB (1024 KB)" : `${kb} KB`}
                      </button>
                    ))}
                  </div>
                  <input
                    type="number"
                    min={20}
                    value={targetKB}
                    onChange={(e) => setTargetKB(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                  <p className="text-xs text-slate-500">
                    Best for scanned documents, marksheets, and certificates. Large PDFs are
                    automatically optimized locally to fit under your KB limit.
                  </p>
                </div>
              )}

              {tab === "split" && (
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    Pages to Extract (e.g., 1-3, 5)
                  </label>
                  <input
                    type="text"
                    value={pageRange}
                    onChange={(e) => setPageRange(e.target.value)}
                    placeholder="e.g. 1-3, 5"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                  <p className="text-xs text-slate-500">
                    Enter individual page numbers or ranges separated by commas.
                  </p>
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <button
            type="button"
            disabled={processing}
            onClick={handleRun}
            className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
          >
            {processing
              ? progressMsg || "Processing Locally..."
              : tab === "merge"
                ? "Merge PDFs Locally"
                : tab === "split"
                  ? "Extract Selected Pages"
                  : `Compress PDF under ${targetKB} KB`}
          </button>
        </div>

        {/* Right Output Panel */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Output Summary</h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Zero server uploads • Runs offline-capable in browser
            </p>

            {result ? (
              <div className="mt-5 space-y-4">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-emerald-900">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    PDF Ready for Download
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-emerald-900">
                    <div className="rounded-lg bg-white/80 p-2.5">
                      <span className="block text-slate-500">Original Size</span>
                      <strong className="text-sm">{result.originalKB} KB</strong>
                    </div>
                    <div className="rounded-lg bg-white/80 p-2.5">
                      <span className="block text-slate-500">Final Size</span>
                      <strong className="text-sm text-emerald-700">{result.sizeKB} KB</strong>
                    </div>
                    <div className="rounded-lg bg-white/80 p-2.5">
                      <span className="block text-slate-500">Pages</span>
                      <strong className="text-sm">{result.pageCount}</strong>
                    </div>
                    <div className="rounded-lg bg-white/80 p-2.5">
                      <span className="block text-slate-500">Size Saved</span>
                      <strong className="text-sm">{savingsPct}%</strong>
                    </div>
                  </div>
                </div>

                {result.note && (
                  <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-900">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <span>{result.note}</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-5 flex min-h-[220px] items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-400">
                Select your PDF(s) and click the action button to generate your file locally.
              </div>
            )}
          </div>

          {result && (
            <a
              href={result.url}
              download={`safeform-${tab}-${result.sizeKB}kb.pdf`}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-2.5 text-sm font-bold text-white hover:bg-slate-800"
            >
              <Download className="h-4 w-4" />
              Download PDF ({result.sizeKB} KB)
            </a>
          )}
        </div>
      </div>
    </div>
  );
}