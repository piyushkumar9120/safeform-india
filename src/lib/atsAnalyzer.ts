export interface ExtractedResumePdf {
  text: string;
  pageCount: number;
  page1PreviewUrl: string;
  previewWidth: number;
  previewHeight: number;
}

export interface AtsCheckItem {
  label: string;
  passed: boolean;
  detail: string;
}

export interface AtsAnalysisResult {
  matchScore: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  totalJdKeywords: number;
  wordCount: number;
  pageCount: number;
  checks: AtsCheckItem[];
}

const STOPWORDS = new Set([
  "a", "an", "the", "and", "or", "but", "in", "on", "at", "to", "for", "of", "with", "by",
  "from", "as", "is", "are", "was", "were", "be", "been", "being", "have", "has", "had",
  "do", "does", "did", "will", "would", "shall", "should", "can", "could", "may", "might",
  "must", "that", "this", "these", "those", "it", "its", "they", "their", "them", "we",
  "our", "you", "your", "he", "she", "who", "whom", "which", "what", "when", "where",
  "why", "how", "all", "any", "both", "each", "more", "most", "other", "some", "such",
  "no", "nor", "not", "only", "own", "same", "so", "than", "too", "very", "just", "also",
  "into", "over", "after", "before", "between", "under", "above", "through", "during",
  "about", "against", "across", "within", "without", "along", "following", "around",
  "work", "working", "worked", "role", "job", "position", "company", "team", "teams",
  "experience", "experienced", "years", "year", "plus", "requirements", "required",
  "preferred", "qualifications", "responsibilities", "ability", "skills", "skill",
  "strong", "good", "excellent", "candidate", "ideal", "looking", "join", "including",
  "include", "etc", "well", "using", "used", "use", "make", "need", "help", "ensure",
  "related", "equivalent", "degree", "bachelor", "master", "knowledge", "understanding",
  "hands", "based", "high", "new", "day", "per", "etc", "full", "time", "part", "remote",
  "hybrid", "onsite", "location", "india", "apply", "please", "description", "summary",
]);

function tokenize(text: string): string[] {
  const matches = text.toLowerCase().match(/[a-z0-9][a-z0-9+#./-]{1,30}/g) ?? [];
  return matches
    .map((t) => t.replace(/[./-]+$/g, ""))
    .filter((t) => t.length >= 2 && !/^\d+$/.test(t));
}

function normalizeToken(token: string): string {
  return token.replace(/\./g, "");
}

export async function extractResumeFromPdf(file: File): Promise<ExtractedResumePdf> {
  const buffer = await file.arrayBuffer();
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

  const loadingTask = pdfjs.getDocument({ data: new Uint8Array(buffer) });
  const pdfDoc = await loadingTask.promise;
  const pageCount = pdfDoc.numPages;

  const pageTexts: string[] = [];
  let page1PreviewUrl = "";
  let previewWidth = 0;
  let previewHeight = 0;

  for (let i = 1; i <= pageCount; i++) {
    const page = await pdfDoc.getPage(i);
    const textContent = await page.getTextContent();
    const strings = textContent.items
      .map((item) => ("str" in item ? item.str : ""))
      .filter(Boolean);
    pageTexts.push(strings.join(" "));

    if (i === 1) {
      const viewport = page.getViewport({ scale: 1.0 });
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.floor(viewport.width));
      canvas.height = Math.max(1, Math.floor(viewport.height));
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvas, canvasContext: ctx, viewport }).promise;
        page1PreviewUrl = canvas.toDataURL("image/png");
        previewWidth = canvas.width;
        previewHeight = canvas.height;
      }
    }
  }

  return {
    text: pageTexts.join("\n").trim(),
    pageCount,
    page1PreviewUrl,
    previewWidth,
    previewHeight,
  };
}

export function analyzeResumeAgainstJD(
  resumeText: string,
  jdText: string,
  pageCount = 1
): AtsAnalysisResult {
  const cleanResume = resumeText.trim();
  const cleanJd = jdText.trim();

  const resumeTokens = tokenize(cleanResume);
  const resumeNormSet = new Set(resumeTokens.map(normalizeToken));

  // Count JD keyword frequencies excluding stopwords
  const jdFreq = new Map<string, number>();
  for (const token of tokenize(cleanJd)) {
    if (STOPWORDS.has(token)) continue;
    const norm = normalizeToken(token);
    if (!jdFreq.has(norm)) {
      jdFreq.set(norm, 1);
    } else {
      jdFreq.set(norm, (jdFreq.get(norm) ?? 0) + 1);
    }
  }

  // Keep original display spelling for each normalized key
  const displayMap = new Map<string, string>();
  for (const token of tokenize(cleanJd)) {
    if (STOPWORDS.has(token)) continue;
    const norm = normalizeToken(token);
    if (!displayMap.has(norm)) displayMap.set(norm, token);
  }

  const topJdKeys = Array.from(jdFreq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 30)
    .map(([norm]) => norm);

  const matchedKeywords: string[] = [];
  const missingKeywords: string[] = [];

  for (const norm of topJdKeys) {
    const label = displayMap.get(norm) ?? norm;
    if (resumeNormSet.has(norm)) {
      matchedKeywords.push(label);
    } else {
      missingKeywords.push(label);
    }
  }

  const totalJdKeywords = topJdKeys.length;
  const matchScore =
    totalJdKeywords > 0 ? Math.round((matchedKeywords.length / totalJdKeywords) * 100) : 0;

  const wordCount = cleanResume ? cleanResume.split(/\s+/).length : 0;
  const lowerResume = cleanResume.toLowerCase();

  const hasEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(cleanResume);
  const hasPhoneOrLink =
    /(\+?\d[\d\s-]{8,14}\d|linkedin\.com|github\.com)/i.test(cleanResume);

  const standardSections = ["experience", "education", "skills", "projects"].filter((sec) =>
    lowerResume.includes(sec)
  );

  const hasMetrics = /(\d+%|\d+\+|\b\d{2,}\b)/.test(cleanResume);
  const hasActionVerbs =
    /\b(built|developed|designed|implemented|reduced|improved|led|created|automated|managed|optimized|deployed)\b/i.test(
      cleanResume
    );

  const checks: AtsCheckItem[] = [
    {
      label: "Readable Text Layer",
      passed: wordCount >= 40,
      detail:
        wordCount >= 40
          ? `${wordCount} words extracted cleanly — ATS parsers can read your resume.`
          : "Very little text found. Avoid image-only / scanned PDFs for ATS portals.",
    },
    {
      label: "1-Page Fit & Word Density",
      passed: pageCount <= 1 && wordCount >= 180 && wordCount <= 750,
      detail:
        pageCount > 1
          ? `Detected ${pageCount} pages. Most freshers & early-career roles prefer a crisp 1-page resume.`
          : wordCount < 180
            ? `Only ${wordCount} words — consider adding more bullet detail on projects & impact.`
            : wordCount > 750
              ? `${wordCount} words may feel crowded on 1 page — tighten bullets for cleaner whitespace.`
              : `${wordCount} words on 1 page — balanced density for quick recruiter scanning.`,
    },
    {
      label: "Contact & Profile Links",
      passed: hasEmail && hasPhoneOrLink,
      detail:
        hasEmail && hasPhoneOrLink
          ? "Email and phone/LinkedIn/GitHub detected."
          : "Make sure both a valid email and phone/LinkedIn/GitHub link appear as selectable text.",
    },
    {
      label: "Standard ATS Headings",
      passed: standardSections.length >= 3,
      detail:
        standardSections.length >= 3
          ? `Found standard sections: ${standardSections.join(", ")}.`
          : "Include standard headings like Experience, Projects, Skills, and Education.",
    },
    {
      label: "Quantified Impact & Action Verbs",
      passed: hasMetrics && hasActionVerbs,
      detail:
        hasMetrics && hasActionVerbs
          ? "Strong action verbs and measurable numbers detected."
          : "Add concrete numbers (e.g., 'reduced load time by 35%') and strong action verbs.",
    },
  ];

  return {
    matchScore,
    matchedKeywords,
    missingKeywords,
    totalJdKeywords,
    wordCount,
    pageCount,
    checks,
  };
}