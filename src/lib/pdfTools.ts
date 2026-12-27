import { PDFDocument } from "pdf-lib";

export interface PdfOutputResult {
  url: string;
  sizeKB: number;
  originalKB: number;
  pageCount: number;
  note?: string;
}

export async function getPdfInfo(file: File): Promise<{ pageCount: number; sizeKB: number }> {
  const bytes = await file.arrayBuffer();
  try {
    const doc = await PDFDocument.load(bytes);
    return {
      pageCount: doc.getPageCount(),
      sizeKB: Number((file.size / 1024).toFixed(1)),
    };
  } catch {
    throw new Error("Could not read PDF. If it is password-protected, please unlock it first.");
  }
}

export async function mergePdfs(files: File[]): Promise<PdfOutputResult> {
  if (files.length < 2) {
    throw new Error("Please select at least 2 PDF files to merge.");
  }

  const merged = await PDFDocument.create();
  let totalInputBytes = 0;

  for (const file of files) {
    totalInputBytes += file.size;
    const bytes = await file.arrayBuffer();
    try {
      const srcDoc = await PDFDocument.load(bytes);
      const copiedPages = await merged.copyPages(srcDoc, srcDoc.getPageIndices());
      copiedPages.forEach((p) => merged.addPage(p));
    } catch {
      throw new Error(`Failed to read "${file.name}". Ensure it is a valid, unlocked PDF.`);
    }
  }

  const outBytes = await merged.save({ useObjectStreams: true });
  const blob = new Blob([outBytes.slice()], { type: "application/pdf" });

  return {
    url: URL.createObjectURL(blob),
    sizeKB: Number((blob.size / 1024).toFixed(1)),
    originalKB: Number((totalInputBytes / 1024).toFixed(1)),
    pageCount: merged.getPageCount(),
  };
}

export function parsePageRanges(input: string, maxPages: number): number[] {
  const cleaned = input.trim();
  if (!cleaned) {
    throw new Error("Please enter page numbers or ranges (e.g., 1-3, 5).");
  }

  const indices: number[] = [];
  const parts = cleaned.split(",").map((s) => s.trim()).filter(Boolean);

  for (const part of parts) {
    if (part.includes("-")) {
      const [startStr, endStr] = part.split("-").map((s) => s.trim());
      const start = Number(startStr);
      const end = Number(endStr);
      if (!Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end > maxPages || start > end) {
        throw new Error(`Invalid range "${part}". Valid pages are 1 to ${maxPages}.`);
      }
      for (let p = start; p <= end; p++) indices.push(p - 1);
    } else {
      const page = Number(part);
      if (!Number.isInteger(page) || page < 1 || page > maxPages) {
        throw new Error(`Invalid page "${part}". Valid pages are 1 to ${maxPages}.`);
      }
      indices.push(page - 1);
    }
  }

  if (indices.length === 0) {
    throw new Error("No valid pages selected.");
  }
  return indices;
}

export async function splitPdf(file: File, rangeInput: string): Promise<PdfOutputResult> {
  const bytes = await file.arrayBuffer();
  let srcDoc: PDFDocument;
  try {
    srcDoc = await PDFDocument.load(bytes);
  } catch {
    throw new Error("Could not read PDF. Ensure it is not password-protected.");
  }

  const pageIndices = parsePageRanges(rangeInput, srcDoc.getPageCount());
  const outDoc = await PDFDocument.create();
  const copied = await outDoc.copyPages(srcDoc, pageIndices);
  copied.forEach((p) => outDoc.addPage(p));

  const outBytes = await outDoc.save({ useObjectStreams: true });
  const blob = new Blob([outBytes.slice()], { type: "application/pdf" });

  return {
    url: URL.createObjectURL(blob),
    sizeKB: Number((blob.size / 1024).toFixed(1)),
    originalKB: Number((file.size / 1024).toFixed(1)),
    pageCount: outDoc.getPageCount(),
  };
}

function canvasToJpegBytes(canvas: HTMLCanvasElement, quality: number): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      async (blob) => {
        if (!blob) reject(new Error("Canvas encoding failed."));
        else resolve(new Uint8Array(await blob.arrayBuffer()));
      },
      "image/jpeg",
      quality
    );
  });
}

async function buildPdfFromCanvases(
  canvases: { canvas: HTMLCanvasElement; widthPt: number; heightPt: number }[],
  quality: number
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  for (const item of canvases) {
    const jpgBytes = await canvasToJpegBytes(item.canvas, quality);
    const jpgImage = await doc.embedJpg(jpgBytes);
    const page = doc.addPage([item.widthPt, item.heightPt]);
    page.drawImage(jpgImage, {
      x: 0,
      y: 0,
      width: item.widthPt,
      height: item.heightPt,
    });
  }
  return doc.save({ useObjectStreams: true });
}

export async function compressPdfToTargetKB(
  file: File,
  targetMaxKB: number,
  onProgress?: (msg: string) => void
): Promise<PdfOutputResult> {
  const originalKB = Number((file.size / 1024).toFixed(1));
  const rawBuffer = await file.arrayBuffer();

  // Step 1: Try lossless optimization first
  onProgress?.("Checking lossless optimization...");
  let srcDoc: PDFDocument;
  try {
    srcDoc = await PDFDocument.load(rawBuffer);
  } catch {
    throw new Error("Could not read PDF. Ensure it is not password-protected.");
  }

  const losslessBytes = await srcDoc.save({ useObjectStreams: true });
  const losslessKB = Number((losslessBytes.byteLength / 1024).toFixed(1));

  if (losslessKB <= targetMaxKB) {
    const blob = new Blob([losslessBytes.slice()], { type: "application/pdf" });
    return {
      url: URL.createObjectURL(blob),
      sizeKB: losslessKB,
      originalKB,
      pageCount: srcDoc.getPageCount(),
      note:
        originalKB <= targetMaxKB
          ? "Your file is already under the target KB limit (lossless optimization applied)."
          : "Compressed losslessly while preserving crisp vector text!",
    };
  }

  // Step 2: Client-side raster compression via pdfjs-dist (loaded only in browser)
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

  const loadingTask = pdfjs.getDocument({ data: new Uint8Array(rawBuffer) });
  const pdfDoc = await loadingTask.promise;
  const numPages = pdfDoc.numPages;

  const scales = [1.5, 1.15, 0.85, 0.65];
  const qualities = [0.82, 0.64, 0.48, 0.34, 0.22];

  let bestBytes: Uint8Array = losslessBytes;

  for (const scale of scales) {
    onProgress?.(`Rendering ${numPages} page(s) at ${Math.round(scale * 100)}% scale...`);
    const renderedPages: { canvas: HTMLCanvasElement; widthPt: number; heightPt: number }[] = [];

    for (let i = 1; i <= numPages; i++) {
      const page = await pdfDoc.getPage(i);
      const baseViewport = page.getViewport({ scale: 1.0 });
      const viewport = page.getViewport({ scale });

      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.floor(viewport.width));
      canvas.height = Math.max(1, Math.floor(viewport.height));
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D canvas context unavailable.");

      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({ canvas, canvasContext: ctx, viewport }).promise;
      renderedPages.push({
        canvas,
        widthPt: baseViewport.width,
        heightPt: baseViewport.height,
      });
    }

    onProgress?.("Finding optimal quality to stay under target KB...");
    for (const q of qualities) {
      const candidate = await buildPdfFromCanvases(renderedPages, q);
      if (candidate.byteLength < bestBytes.byteLength) {
        bestBytes = candidate;
      }
      if (candidate.byteLength / 1024 <= targetMaxKB) {
        const blob = new Blob([candidate.slice()], { type: "application/pdf" });
        return {
          url: URL.createObjectURL(blob),
          sizeKB: Number((blob.size / 1024).toFixed(1)),
          originalKB,
          pageCount: numPages,
          note: `Compressed at ${Math.round(scale * 100)}% resolution (Q:${q}).`,
        };
      }
    }
  }

  const finalBlob = new Blob([bestBytes.slice()], { type: "application/pdf" });
  const finalKB = Number((finalBlob.size / 1024).toFixed(1));
  return {
    url: URL.createObjectURL(finalBlob),
    sizeKB: finalKB,
    originalKB,
    pageCount: numPages,
    note:
      finalKB > targetMaxKB
        ? `Best achievable local size is ${finalKB} KB (${numPages} pages). Try splitting pages first or raising the KB target.`
        : undefined,
  };
}