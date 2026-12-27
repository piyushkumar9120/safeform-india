import type { MetadataRoute } from "next";
import { PRESET_LIST } from "@/lib/examPresets";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://safeform-india.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/tools/pdf-target-kb",
    "/tools/resume-ats-check",
    "/tools/scam-link-check",
    "/feedback",
    "/contact",
    "/privacy-policy",
    "/terms",
    "/disclaimer",
  ].map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified: "2026-12-27",
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1.0 : 0.8,
  }));

  const presetRoutes = PRESET_LIST.map((preset) => ({
    url: `${BASE_URL}/tools/exam-photo-resizer/${preset.slug}`,
    lastModified: "2026-12-27",
    changeFrequency: "weekly" as const,
    priority: 0.9,
  }));

  return [...staticRoutes, ...presetRoutes];
}