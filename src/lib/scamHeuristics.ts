export type RiskLevel = "low" | "caution" | "high";

export interface Finding {
  severity: "high" | "medium" | "info";
  title: string;
  detail: string;
}

export interface UrlAnalysisResult {
  normalizedUrl: string;
  hostname: string;
  riskScore: number;
  riskLevel: RiskLevel;
  embeddedRedirects: string[];
  findings: Finding[];
}

export interface PasteAnalysisResult {
  riskScore: number;
  riskLevel: RiskLevel;
  findings: Finding[];
}

const SHORTENERS = new Set([
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "rb.gy",
  "cutt.ly",
  "is.gd",
  "shorturl.at",
  "ow.ly",
  "tiny.cc",
  "goo.gl",
  "surl.li",
  "rebrand.ly",
]);

const RISKY_TLDS = new Set([
  "xyz",
  "top",
  "click",
  "tk",
  "ml",
  "ga",
  "cf",
  "gq",
  "buzz",
  "icu",
  "vip",
  "cfd",
  "sbs",
  "work",
  "support",
]);

const INDIAN_SENSITIVE_TERMS = [
  "gov",
  "nic",
  "uidai",
  "aadhaar",
  "aadhar",
  "epfo",
  "incometax",
  "parivahan",
  "echallan",
  "challan",
  "pmkisan",
  "sbi",
  "hdfc",
  "icici",
  "npci",
  "upi",
  "paytm",
  "phonepe",
  "irctc",
  "ssc",
  "upsc",
  "nta",
  "neet",
  "kyc",
];

const OFFICIAL_SUFFIXES = [
  ".gov.in",
  ".nic.in",
  ".ac.in",
  ".org.in",
  "sbi.co.in",
  "onlinesbi.sbi",
  "hdfcbank.com",
  "icicibank.com",
  "irctc.co.in",
  "npci.org.in",
  "ssc.gov.in",
  "upsc.gov.in",
  "nta.ac.in",
  "uidai.gov.in",
];

const REDIRECT_PARAM_KEYS = ["redirect", "redirect_uri", "url", "next", "target", "dest", "goto", "u"];

function computeRiskLevel(score: number): RiskLevel {
  if (score >= 55) return "high";
  if (score >= 25) return "caution";
  return "low";
}

function isOfficialDomain(host: string): boolean {
  return OFFICIAL_SUFFIXES.some((suffix) => host === suffix.replace(/^\./, "") || host.endsWith(suffix));
}

export function analyzeSuspiciousUrl(rawInput: string): UrlAnalysisResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    throw new Error("Please enter a URL to analyze.");
  }

  const findings: Finding[] = [];
  let riskScore = 0;

  if (/^(javascript|data|vbscript):/i.test(trimmed)) {
    return {
      normalizedUrl: trimmed,
      hostname: "(script/data URI)",
      riskScore: 95,
      riskLevel: "high",
      embeddedRedirects: [],
      findings: [
        {
          severity: "high",
          title: "Dangerous Script/Data URI",
          detail: "Links starting with javascript: or data: can execute code or spoof login screens.",
        },
      ],
    };
  }

  const hasNonAsciiBeforeParse = /[^\x00-\x7F]/.test(trimmed);
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(withScheme);
  } catch {
    throw new Error("Invalid URL format. Check the link and try again.");
  }

  if (!/^https?:\/\//i.test(trimmed)) {
    findings.push({
      severity: "info",
      title: "No Protocol Specified",
      detail: "Analyzed assuming https:// — always check whether the real link uses HTTP or HTTPS.",
    });
  } else if (parsed.protocol === "http:") {
    riskScore += 20;
    findings.push({
      severity: "medium",
      title: "Unencrypted HTTP Link",
      detail: "Sensitive forms, banking, or government logins never use plain http://.",
    });
  }

  const host = parsed.hostname.toLowerCase();

  if (parsed.username || parsed.password || trimmed.includes("@")) {
    riskScore += 60;
    findings.push({
      severity: "high",
      title: "Credential / '@' Host Masking Trick",
      detail: `Links containing '@' hide the real destination domain (${host}) behind a fake prefix.`,
    });
  }

  if (hasNonAsciiBeforeParse || host.includes("xn--")) {
    riskScore += 50;
    findings.push({
      severity: "high",
      title: "Possible Homoglyph / Punycode Spoof",
      detail: `Lookalike Unicode or punycode detected (${host}). Attackers swap letters to mimic trusted brands.`,
    });
  }

  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || /^0x[0-9a-f]+/i.test(host)) {
    riskScore += 45;
    findings.push({
      severity: "high",
      title: "Raw IP Address Host",
      detail: "Legitimate banks and exam portals use verified domains, not raw IP addresses.",
    });
  }

  if (SHORTENERS.has(host)) {
    riskScore += 30;
    findings.push({
      severity: "medium",
      title: "URL Shortener Hides Final Destination",
      detail: `${host} masks where you will land. Avoid entering credentials or OTPs after clicking shortened links.`,
    });
  }

  const tld = host.split(".").pop() ?? "";
  if (RISKY_TLDS.has(tld)) {
    riskScore += 25;
    findings.push({
      severity: "medium",
      title: `High-Risk Top-Level Domain (.${tld})`,
      detail: `The .${tld} extension is heavily abused in phishing and fake job/KYC campaigns.`,
    });
  }

  const dotCount = host.split(".").length - 1;
  if (dotCount >= 4) {
    riskScore += 20;
    findings.push({
      severity: "medium",
      title: "Excessive Subdomains",
      detail: `Host has ${dotCount} dots (${host}), often used to push the real attacker domain to the far right.`,
    });
  }

  // Brand / Govt impersonation check
  const matchedBrand = INDIAN_SENSITIVE_TERMS.find(
    (term) => host.includes(term) || parsed.pathname.toLowerCase().includes(`/${term}`)
  );
  if (matchedBrand && !isOfficialDomain(host)) {
    riskScore += 45;
    findings.push({
      severity: "high",
      title: `Possible Impersonation ("${matchedBrand}")`,
      detail: `Link references "${matchedBrand}" on "${host}", which is NOT an official .gov.in / .nic.in / verified domain.`,
    });
  }

  // Dangerous executable / APK payload in path
  if (/\.(apk|exe|msi|bat|ps1|vbs|scr|hta)(\?|#|$)/i.test(parsed.pathname)) {
    riskScore += 55;
    findings.push({
      severity: "high",
      title: "Direct App / Executable Download",
      detail: "Fake e-Challan, KYC, or bank support messages often distribute malware via .apk or .exe links.",
    });
  }

  // Embedded redirect parameters
  const embeddedRedirects: string[] = [];
  for (const key of REDIRECT_PARAM_KEYS) {
    const val = parsed.searchParams.get(key);
    if (val && (val.startsWith("http") || val.startsWith("//"))) {
      embeddedRedirects.push(val);
    }
  }
  if (embeddedRedirects.length > 0) {
    riskScore += 25;
    findings.push({
      severity: "medium",
      title: "Embedded Redirect Parameter Found",
      detail: `This URL forwards you via query parameters to: ${embeddedRedirects.join(", ")}`,
    });
  }

  if (findings.length === 0) {
    findings.push({
      severity: "info",
      title: "No Common Phishing Patterns Detected",
      detail: "Syntax looks clean, but always verify the exact domain spelling before entering OTPs or passwords.",
    });
  }

  const clampedScore = Math.min(100, riskScore);
  return {
    normalizedUrl: parsed.toString(),
    hostname: host,
    riskScore: clampedScore,
    riskLevel: computeRiskLevel(clampedScore),
    embeddedRedirects,
    findings,
  };
}

export function analyzePasteOrVerificationText(
  rawText: string,
  checkedFlags: string[] = []
): PasteAnalysisResult {
  const text = rawText.trim();
  const findings: Finding[] = [];
  let riskScore = 0;

  if (/\b(win\s*\+\s*r|windows\s*\+\s*r|ctrl\s*\+\s*v|powershell|terminal)\b/i.test(text) &&
      /\b(verify|human|robot|captcha|cloudflare|update)\b/i.test(text)) {
    riskScore += 60;
    findings.push({
      severity: "high",
      title: "ClickFix / Fake Captcha Paste-Hijack Pattern",
      detail:
        "Real CAPTCHAs NEVER ask you to press Win+R, open PowerShell/Terminal, or paste Ctrl+V commands. Close that tab immediately.",
    });
  }

  if (/\b(powershell|pwsh|cmd\.exe|cmd\s+\/c|mshta|certutil|bitsadmin|regsvr32|rundll32|wscript)\b/i.test(text)) {
    riskScore += 55;
    findings.push({
      severity: "high",
      title: "System Shell / Living-off-the-Land Command",
      detail: "Contains Windows execution utilities commonly abused to download hidden malware.",
    });
  }

  if (/(curl|wget|irm|iwr)\b.*(\||iex|invoke-expression|sh\b|bash\b)/i.test(text) ||
      /\b(-enc|-encodedcommand)\b/i.test(text)) {
    riskScore += 55;
    findings.push({
      severity: "high",
      title: "Remote Script Pipe / Encoded Payload",
      detail: "Downloads and executes remote instructions or obfuscated Base64 commands in memory.",
    });
  }

  if (/\s{12,}#/.test(rawText)) {
    riskScore += 35;
    findings.push({
      severity: "medium",
      title: "Hidden Whitespace Comment Padding",
      detail: "Long spaces before '#' hide malicious commands off-screen in the Run/Terminal box.",
    });
  }

  if (/\b(anydesk|teamviewer|rustdesk|quicksupport|ultraviewer)\b/i.test(text)) {
    riskScore += 40;
    findings.push({
      severity: "high",
      title: "Remote Screen-Sharing App Requested",
      detail: "Never install AnyDesk/TeamViewer for bank KYC, courier, or exam support calls.",
    });
  }

  // Factor in visual checklist flags observed by the user
  riskScore += checkedFlags.length * 25;
  if (checkedFlags.length > 0) {
    findings.push({
      severity: "high",
      title: `${checkedFlags.length} Visual Scam Indicator(s) Confirmed`,
      detail: `Observed behaviors: ${checkedFlags.join("; ")}.`,
    });
  }

  if (findings.length === 0 && text.length > 0) {
    findings.push({
      severity: "info",
      title: "No Command-Execution Red Flags Found",
      detail: "No shell commands or paste-hijack patterns matched, though never run pasted commands you don't understand.",
    });
  }

  const clampedScore = Math.min(100, riskScore);
  return {
    riskScore: clampedScore,
    riskLevel: computeRiskLevel(clampedScore),
    findings,
  };
}