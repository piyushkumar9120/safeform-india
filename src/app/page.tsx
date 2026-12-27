import Link from "next/link";
import { ImageIcon, FileText, FileSearch, ShieldAlert, ArrowRight, CheckCircle2 } from "lucide-react";

const tools = [
  {
    title: "Exam Photo & Signature Kit",
    desc: "Exact-KB target compressor (20KB/50KB), SSC/UPSC/NEET/AKTU presets, plus Name/Date & Signature joiner.",
    href: "/tools/exam-photo-resizer/ssc-cgl",
    badge: "Ready",
    icon: ImageIcon,
  },
  {
    title: "Client-Side PDF Kit",
    desc: "Merge, split, and compress PDFs to an exact KB target without uploading files to any server.",
    href: "/tools/pdf-target-kb",
    badge: "Phase 2",
    icon: FileText,
  },
  {
    title: "Instant ATS & Resume Check",
    desc: "Instant JD vs. Resume keyword gap and 1-page spacing/readability check with no login required.",
    href: "/tools/resume-ats-check",
    badge: "Phase 3",
    icon: FileSearch,
  },
  {
    title: "Scam & Verification Guard",
    desc: "Suspicious URL analyzer, homoglyph check, and fake captcha/paste-hijack detector.",
    href: "/tools/scam-link-check",
    badge: "Phase 4",
    icon: ShieldAlert,
  },
];

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <div className="max-w-3xl space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Zero Server Storage • Zero Dark Patterns
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Privacy-First Indian Exam Form, PDF &amp; Scam-Safety Hub
          </h1>
          <p className="text-base text-slate-600 sm:text-lg">
            Prepare exact-KB exam photos &amp; signatures, merge or compress PDFs, check ATS resume
            fit, and inspect suspicious verification links — without ever uploading personal data.
          </p>
        </div>
      </section>

      <section className="grid gap-5 sm:grid-cols-2">
        {tools.map((tool) => {
          const Icon = tool.icon;
          const isReady = tool.badge === "Ready";
          return (
            <Link
              key={tool.title}
              href={tool.href}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-emerald-400 hover:shadow-md"
            >
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                    <Icon className="h-6 w-6" />
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      isReady
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {tool.badge}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-slate-900 group-hover:text-emerald-700">
                  {tool.title}
                </h2>
                <p className="mt-2 text-sm text-slate-600">{tool.desc}</p>
              </div>
              <div className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-emerald-700">
                Open Tool <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </div>
            </Link>
          );
        })}
      </section>
    </div>
  );
}