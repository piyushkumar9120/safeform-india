"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Upload, Download, CheckCircle2, AlertTriangle, Layers, Sliders } from "lucide-react";
import { EXAM_PRESETS, PRESET_LIST, type ExamPreset } from "@/lib/examPresets";
import {
  loadImageFromFile,
  compressToTargetKB,
  buildCompositeCanvas,
  type CompressResult,
} from "@/lib/imageCompressor";

interface Props {
  initialPresetSlug?: string;
}

export function ExamPhotoTool({ initialPresetSlug = "ssc-cgl" }: Props) {
  const preset: ExamPreset = EXAM_PRESETS[initialPresetSlug] ?? EXAM_PRESETS["ssc-cgl"];
  return <ExamPhotoToolInner key={preset.slug} preset={preset} />;
}

function ExamPhotoToolInner({ preset }: { preset: ExamPreset }) {
  const [tab, setTab] = useState<"resizer" | "joiner">("resizer");
  const [assetType, setAssetType] = useState<"photo" | "signature">("photo");
  const [fitMode, setFitMode] = useState<"cover" | "contain">("cover");

  const [width, setWidth] = useState<number>(preset.photoWidth);
  const [height, setHeight] = useState<number>(preset.photoHeight);
  const [minKB, setMinKB] = useState<number>(preset.minKB);
  const [maxKB, setMaxKB] = useState<number>(preset.maxKB);

  const [candidateName, setCandidateName] = useState("");
  const [photoDate, setPhotoDate] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [sigFile, setSigFile] = useState<File | null>(null);

  const [result, setResult] = useState<CompressResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    return () => {
      if (result?.dataUrl) URL.revokeObjectURL(result.dataUrl);
    };
  }, [result]);

  function handleAssetTypeChange(type: "photo" | "signature") {
    setAssetType(type);
    if (type === "photo") {
      setWidth(preset.photoWidth);
      setHeight(preset.photoHeight);
      setMinKB(preset.minKB);
      setMaxKB(preset.maxKB);
      setFitMode("cover");
    } else {
      setWidth(preset.sigWidth);
      setHeight(preset.sigHeight);
      setMinKB(preset.sigMinKB);
      setMaxKB(preset.sigMaxKB);
      setFitMode("contain");
    }
  }

  async function handleProcess() {
    setError(null);
    if (!photoFile) {
      setError("Pehle photo (ya signature) file select karein.");
      return;
    }

    setProcessing(true);
    try {
      const mainImg = await loadImageFromFile(photoFile);
      let compressed: CompressResult;

      if (tab === "resizer") {
        compressed = await compressToTargetKB(mainImg, {
          targetWidth: width,
          targetHeight: height,
          minKB,
          maxKB,
          fitMode,
        });
      } else {
        const sigImg = sigFile ? await loadImageFromFile(sigFile) : null;
        const composite = buildCompositeCanvas({
          photo: mainImg,
          signature: sigImg,
          candidateName,
          photoDate,
          baseWidth: width,
          baseHeight: height,
        });
        compressed = await compressToTargetKB(composite, {
          targetWidth: composite.width,
          targetHeight: composite.height,
          minKB,
          maxKB,
          fitMode: "contain",
        });
      }

      setResult(compressed);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Processing failed.");
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {PRESET_LIST.map((item) => {
          const active = item.slug === preset.slug;
          return (
            <Link
              key={item.slug}
              href={`/tools/exam-photo-resizer/${item.slug}`}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-700 hover:border-emerald-400"
              }`}
            >
              {item.name}
            </Link>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setTab("resizer")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
            tab === "resizer"
              ? "bg-slate-900 text-white"
              : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
          }`}
        >
          <Sliders className="h-4 w-4" />
          Target-KB Resizer
        </button>
        <button
          type="button"
          onClick={() => setTab("joiner")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
            tab === "joiner"
              ? "bg-slate-900 text-white"
              : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
          }`}
        >
          <Layers className="h-4 w-4" />
          Photo + Name/Date + Signature Joiner
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7">
          {tab === "resizer" && (
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => handleAssetTypeChange("photo")}
                className={`flex-1 rounded-lg border py-2 text-sm font-semibold ${
                  assetType === "photo"
                    ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                    : "border-slate-200 text-slate-600"
                }`}
              >
                Passport Photo Preset
              </button>
              <button
                type="button"
                onClick={() => handleAssetTypeChange("signature")}
                className={`flex-1 rounded-lg border py-2 text-sm font-semibold ${
                  assetType === "signature"
                    ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                    : "border-slate-200 text-slate-600"
                }`}
              >
                Signature Preset
              </button>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-800">
              {tab === "resizer" && assetType === "signature"
                ? "Upload Signature Image (JPG/PNG)"
                : "Upload Passport Photo (JPG/PNG)"}
            </label>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center transition hover:border-emerald-500 hover:bg-emerald-50/40">
              <Upload className="mb-2 h-6 w-6 text-slate-500" />
              <span className="text-sm font-medium text-slate-700">
                {photoFile ? photoFile.name : "Click to choose image from device"}
              </span>
              <span className="mt-1 text-xs text-slate-500">
                Browser ke bahar koi file nahi jayegi
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)}
              />
            </label>
          </div>

          {tab === "joiner" && (
            <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Candidate Name (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. RAHUL SHARMA"
                    value={candidateName}
                    onChange={(e) => setCandidateName(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Date of Photo (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 26/12/2026"
                    value={photoDate}
                    onChange={(e) => setPhotoDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Signature Image (Optional — neeche jodne ke liye)
                </label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setSigFile(e.target.files?.[0] ?? null)}
                  className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-slate-200 file:px-3 file:py-1.5 file:font-semibold file:text-slate-800 hover:file:bg-slate-300"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Width (px)</label>
              <input
                type="number"
                value={width}
                onChange={(e) => setWidth(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Height (px)</label>
              <input
                type="number"
                value={height}
                onChange={(e) => setHeight(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Min KB</label>
              <input
                type="number"
                value={minKB}
                onChange={(e) => setMinKB(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Max KB</label>
              <input
                type="number"
                value={maxKB}
                onChange={(e) => setMaxKB(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
              />
            </div>
          </div>

          {tab === "resizer" && (
            <div className="flex items-center gap-4 text-xs text-slate-700">
              <span className="font-semibold">Fit Mode:</span>
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="radio"
                  checked={fitMode === "cover"}
                  onChange={() => setFitMode("cover")}
                />
                Center Crop (Photo)
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="radio"
                  checked={fitMode === "contain"}
                  onChange={() => setFitMode("contain")}
                />
                Pad White (Signature)
              </label>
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
            onClick={handleProcess}
            className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
          >
            {processing ? "Processing Locally..." : "Resize & Compress to Target KB"}
          </button>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Output Preview</h3>
            <p className="mt-0.5 text-xs text-slate-500">{preset.notes}</p>

            <div className="mt-4 flex min-h-[260px] items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-4">
              {result ? (
                <Image
                  src={result.dataUrl}
                  alt="Processed output"
                  width={result.width}
                  height={result.height}
                  unoptimized
                  className="max-h-72 w-auto rounded border border-slate-300 object-contain shadow-sm"
                />
              ) : (
                <span className="text-xs text-slate-400">
                  Image upload karke button dabayein — preview yahan aayega
                </span>
              )}
            </div>
          </div>

          {result && (
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Final Size: {result.sizeKB} KB
                </span>
                <span>
                  {result.width}×{result.height}px • Q:{result.qualityUsed}
                </span>
              </div>

              {result.warning && (
                <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <span>{result.warning}</span>
                </div>
              )}

              <a
                href={result.dataUrl}
                download={`safeform-${preset.slug}-${result.sizeKB}kb.jpg`}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-2.5 text-sm font-bold text-white hover:bg-slate-800"
              >
                <Download className="h-4 w-4" />
                Download JPG ({result.sizeKB} KB)
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}