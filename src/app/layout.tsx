import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Navbar, PrivacyBanner } from "@/components/PrivacyBanner";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "SafeForm India — Privacy-First Exam Form, PDF & Scam Guard",
    template: "%s | SafeForm India",
  },
  description:
    "Exact-KB exam photo resizer (SSC, NEET, UPSC, AKTU), client-side PDF tools, ATS resume check, and scam link analyzer — 100% in your browser.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen bg-slate-50 text-slate-900 antialiased`}>
        <PrivacyBanner />
        <Navbar />
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
        <footer className="mt-16 border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
          SafeForm India — All file tools run locally in your browser via HTML5 Canvas &amp; WebAssembly.
          Automated checks are advisory only.
        </footer>
      </body>
    </html>
  );
}
