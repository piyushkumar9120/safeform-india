export interface CompressOptions {
  targetWidth: number;
  targetHeight: number;
  minKB: number;
  maxKB: number;
  fitMode?: "cover" | "contain";
}

export interface CompressResult {
  blob: Blob;
  dataUrl: string;
  sizeKB: number;
  width: number;
  height: number;
  qualityUsed: number;
  warning?: string;
}

export function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Image load failed. Please use JPG, PNG, or WEBP."));
    };
    img.src = url;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) reject(new Error("Canvas compression failed."));
        else resolve(blob);
      },
      "image/jpeg",
      quality
    );
  });
}

function drawResizedCanvas(
  source: HTMLImageElement | HTMLCanvasElement,
  width: number,
  height: number,
  fitMode: "cover" | "contain"
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D context unavailable.");

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, width, height);

  const srcW = source instanceof HTMLImageElement ? source.naturalWidth : source.width;
  const srcH = source instanceof HTMLImageElement ? source.naturalHeight : source.height;

  const scale =
    fitMode === "cover"
      ? Math.max(width / srcW, height / srcH)
      : Math.min(width / srcW, height / srcH);

  const drawW = srcW * scale;
  const drawH = srcH * scale;
  const offsetX = (width - drawW) / 2;
  const offsetY = (height - drawH) / 2;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, offsetX, offsetY, drawW, drawH);

  return canvas;
}

/**
 * Adds standard JPEG COM (0xFF 0xFE) comment segment(s) after SOI (0xFF 0xD8)
 * so small/white signatures safely meet portal minimum KB without changing pixels.
 */
async function padJpegToMinKB(blob: Blob, minKB: number, maxKB: number): Promise<Blob> {
  const minBytes = Math.round(minKB * 1024);
  const maxBytes = Math.round(maxKB * 1024);
  if (blob.size >= minBytes || minBytes > maxBytes) return blob;

  const buffer = await blob.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  // Verify valid JPEG SOI (FF D8)
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return blob;

  const desiredBytes = Math.min(maxBytes - 64, minBytes + Math.min(1024, Math.floor((maxBytes - minBytes) / 2)));
  let remaining = Math.max(0, desiredBytes - bytes.length);
  if (remaining < 4) return blob;

  const segments: Uint8Array[] = [];
  while (remaining >= 4) {
    const payloadLen = Math.min(remaining - 4, 60000);
    const segLen = payloadLen + 2;
    const seg = new Uint8Array(4 + payloadLen);
    seg[0] = 0xff;
    seg[1] = 0xfe; // Standard JPEG COM marker
    seg[2] = (segLen >> 8) & 0xff;
    seg[3] = segLen & 0xff;
    seg.fill(0x20, 4); // ASCII spaces
    segments.push(seg);
    remaining -= 4 + payloadLen;
  }

  const totalExtra = segments.reduce((sum, s) => sum + s.length, 0);
  const out = new Uint8Array(bytes.length + totalExtra);
  out[0] = bytes[0];
  out[1] = bytes[1];
  let offset = 2;
  for (const seg of segments) {
    out.set(seg, offset);
    offset += seg.length;
  }
  out.set(bytes.subarray(2), offset);

  return new Blob([out], { type: "image/jpeg" });
}

export async function compressToTargetKB(
  source: HTMLImageElement | HTMLCanvasElement,
  options: CompressOptions
): Promise<CompressResult> {
  const { targetWidth, targetHeight, minKB, maxKB, fitMode = "cover" } = options;
  let width = Math.max(50, Math.round(targetWidth));
  let height = Math.max(50, Math.round(targetHeight));

  let canvas = drawResizedCanvas(source, width, height, fitMode);

  const findBestQuality = async (c: HTMLCanvasElement) => {
    const maxQBlob = await canvasToBlob(c, 1.0);
    if (maxQBlob.size / 1024 <= maxKB) {
      return { blob: maxQBlob, quality: 1.0 };
    }

    let low = 0.05;
    let high = 1.0;
    let bestBlob: Blob | null = null;
    let bestQ = 0.85;

    for (let i = 0; i < 9; i++) {
      const mid = (low + high) / 2;
      const blob = await canvasToBlob(c, mid);
      const kb = blob.size / 1024;

      if (kb <= maxKB) {
        bestBlob = blob;
        bestQ = mid;
        low = mid;
      } else {
        high = mid;
      }
    }

    if (!bestBlob) {
      bestBlob = await canvasToBlob(c, 0.05);
      bestQ = 0.05;
    }
    return { blob: bestBlob, quality: bestQ };
  };

  let { blob, quality } = await findBestQuality(canvas);

  let downscaleTries = 0;
  while (blob.size / 1024 > maxKB && downscaleTries < 5) {
    width = Math.max(80, Math.round(width * 0.85));
    height = Math.max(80, Math.round(height * 0.85));
    canvas = drawResizedCanvas(source, width, height, fitMode);
    const res = await findBestQuality(canvas);
    blob = res.blob;
    quality = res.quality;
    downscaleTries++;
  }

  // Ensure small signatures/photos also stay inside [minKB, maxKB]
  if (blob.size / 1024 < minKB && minKB <= maxKB) {
    blob = await padJpegToMinKB(blob, minKB, maxKB);
  }

  const sizeKB = Number((blob.size / 1024).toFixed(1));
  let warning: string | undefined;
  if (sizeKB > maxKB) {
    warning = `Output ${sizeKB} KB hai (target max ${maxKB} KB se thoda zyada). Chhote dimensions try karein.`;
  } else if (sizeKB < minKB) {
    warning = `Output ${sizeKB} KB hai (min ${minKB} KB se kam).`;
  }

  const dataUrl = URL.createObjectURL(blob);
  return {
    blob,
    dataUrl,
    sizeKB,
    width,
    height,
    qualityUsed: Number(quality.toFixed(2)),
    warning,
  };
}

export function buildCompositeCanvas(params: {
  photo: HTMLImageElement;
  signature?: HTMLImageElement | null;
  candidateName?: string;
  photoDate?: string;
  baseWidth?: number;
  baseHeight?: number;
}): HTMLCanvasElement {
  const {
    photo,
    signature,
    candidateName = "",
    photoDate = "",
    baseWidth = 413,
    baseHeight = 531,
  } = params;

  const hasTextStrip = Boolean(candidateName.trim() || photoDate.trim());
  const stripHeight = hasTextStrip ? 74 : 0;
  const sigHeight = signature ? Math.round(baseWidth * 0.34) : 0;
  const dividerHeight = signature ? 4 : 0;

  const totalHeight = baseHeight + stripHeight + dividerHeight + sigHeight;
  const canvas = document.createElement("canvas");
  canvas.width = baseWidth;
  canvas.height = totalHeight;

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context unavailable.");

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, baseWidth, totalHeight);

  const photoCanvas = drawResizedCanvas(photo, baseWidth, baseHeight, "cover");
  ctx.drawImage(photoCanvas, 0, 0);

  if (hasTextStrip) {
    const stripY = baseHeight;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, stripY, baseWidth, stripHeight);

    ctx.strokeStyle = "#CBD5E1";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, stripY);
    ctx.lineTo(baseWidth, stripY);
    ctx.stroke();

    ctx.fillStyle = "#0F172A";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (candidateName.trim() && photoDate.trim()) {
      ctx.font = "bold 20px Arial, sans-serif";
      ctx.fillText(candidateName.trim().toUpperCase(), baseWidth / 2, stripY + 24, baseWidth - 20);
      ctx.font = "bold 17px Arial, sans-serif";
      ctx.fillText(`DOP: ${photoDate.trim()}`, baseWidth / 2, stripY + 52, baseWidth - 20);
    } else {
      const singleLine = candidateName.trim()
        ? candidateName.trim().toUpperCase()
        : `DOP: ${photoDate.trim()}`;
      ctx.font = "bold 20px Arial, sans-serif";
      ctx.fillText(singleLine, baseWidth / 2, stripY + stripHeight / 2, baseWidth - 20);
    }
  }

  if (signature) {
    const sigY = baseHeight + stripHeight + dividerHeight;
    ctx.strokeStyle = "#94A3B8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, sigY - 2);
    ctx.lineTo(baseWidth, sigY - 2);
    ctx.stroke();

    const sigCanvas = drawResizedCanvas(signature, baseWidth, sigHeight, "contain");
    ctx.drawImage(sigCanvas, 0, sigY);
  }

  return canvas;
}