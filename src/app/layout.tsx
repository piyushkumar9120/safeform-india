import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { Navbar, PrivacyBanner } from "@/components/PrivacyBanner";
import { SITE_CONFIG } from "@/lib/siteConfig";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: `${SITE_CONFIG.name} — Privacy-First Exam Form, PDF & Scam-Safety Hub`,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description:
    "FormShield: Exact-KB exam photo resizer (SSC, NEET, UPSC, AKTU), client-side PDF tools, ATS resume check, and scam link analyzer — 100% in your browser.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${inter.className} flex min-h-screen flex-col bg-slate-50 text-slate-900 antialiased`}>
        <PrivacyBanner />
        <Navbar />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>

        <footer className="mt-16 border-t border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-6 text-xs text-slate-600 sm:flex-row">
            <p>
              &copy; {SITE_CONFIG.year} <strong>{SITE_CONFIG.name}</strong>. All rights reserved.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-5 font-medium">
              <Link href="/privacy-policy" className="hover:text-emerald-700">
                Privacy Policy
              </Link>
              <Link href="/terms" className="hover:text-emerald-700">
                Terms
              </Link>
              <Link href="/disclaimer" className="hover:text-emerald-700">
                Disclaimer
              </Link>
              <Link href="/feedback" className="hover:text-emerald-700">
                Feedback
              </Link>
              <Link href="/contact" className="hover:text-emerald-700">
                Contact
              </Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
