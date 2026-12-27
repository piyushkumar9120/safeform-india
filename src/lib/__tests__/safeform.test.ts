import { describe, it, expect } from "vitest";
import { PDFDocument } from "pdf-lib";
import { PRESET_LIST } from "../examPresets";
import { parsePageRanges, mergePdfs, splitPdf } from "../pdfTools";
import { analyzeResumeAgainstJD } from "../atsAnalyzer";
import { analyzeSuspiciousUrl, analyzePasteOrVerificationText } from "../scamHeuristics";

describe("Exam Presets", () => {
  it("defines valid dimensions and KB ranges for all presets", () => {
    expect(PRESET_LIST.length).toBeGreaterThanOrEqual(5);
    for (const p of PRESET_LIST) {
      expect(p.photoWidth).toBeGreaterThan(100);
      expect(p.photoHeight).toBeGreaterThan(100);
      expect(p.minKB).toBeLessThanOrEqual(p.maxKB);
      expect(p.sigMinKB).toBeLessThanOrEqual(p.sigMaxKB);
    }
  });
});

describe("PDF Tools (Real pdf-lib, No Mocks)", () => {
  it("parses page ranges accurately and rejects out-of-bounds input", () => {
    expect(parsePageRanges("1-3, 5", 6)).toEqual([0, 1, 2, 4]);
    expect(() => parsePageRanges("4-2", 6)).toThrow();
    expect(() => parsePageRanges("9", 6)).toThrow();
  });

  it("merges and splits real PDFs locally", async () => {
    const createSamplePdf = async (pages: number, name: string) => {
      const doc = await PDFDocument.create();
      for (let i = 0; i < pages; i++) doc.addPage([300, 400]);
      const bytes = await doc.save();
      return new File([bytes.slice()], name, { type: "application/pdf" });
    };

    const pdfA = await createSamplePdf(2, "a.pdf");
    const pdfB = await createSamplePdf(3, "b.pdf");

    const merged = await mergePdfs([pdfA, pdfB]);
    expect(merged.pageCount).toBe(5);
    expect(merged.sizeKB).toBeGreaterThan(0);

    const extracted = await splitPdf(pdfB, "1, 3");
    expect(extracted.pageCount).toBe(2);
  });
});

describe("ATS Keyword Analyzer", () => {
  it("computes matched and missing JD keywords cleanly", () => {
    const resume = "Built React and TypeScript dashboards with PostgreSQL. Reduced latency by 30%.";
    const jd = "Looking for TypeScript, React, PostgreSQL, Docker, and Kubernetes skills.";
    const res = analyzeResumeAgainstJD(resume, jd, 1);

    expect(res.matchedKeywords).toEqual(expect.arrayContaining(["typescript", "react", "postgresql"]));
    expect(res.missingKeywords).toEqual(expect.arrayContaining(["docker", "kubernetes"]));
    expect(res.matchScore).toBeGreaterThan(40);
  });
});

describe("Scam & Paste-Hijack Heuristics", () => {
  it("flags phishing impersonation, @ masking, and .apk downloads", () => {
    const scam = analyzeSuspiciousUrl(
      "http://sbi-kyc.xyz/login?redirect=https://evil.top/e-challan.apk"
    );
    expect(scam.riskLevel).toBe("high");
    expect(scam.riskScore).toBeGreaterThanOrEqual(55);
    expect(scam.embeddedRedirects.length).toBe(1);

    const masked = analyzeSuspiciousUrl("https://uidai.gov.in@attacker.com/verify");
    expect(masked.riskLevel).toBe("high");
  });

  it("keeps legitimate .gov.in portal links low risk", () => {
    const official = analyzeSuspiciousUrl("https://ssc.gov.in/");
    expect(official.riskLevel).toBe("low");
  });

  it("detects ClickFix Win+R / PowerShell paste-hijack patterns", () => {
    const clickfix = analyzePasteOrVerificationText(
      "Cloudflare check: press Win + R and Ctrl + V -> powershell -enc AAAA # Verify"
    );
    expect(clickfix.riskLevel).toBe("high");
    expect(clickfix.findings.length).toBeGreaterThan(0);
  });
});