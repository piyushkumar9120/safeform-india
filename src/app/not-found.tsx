import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <span className="inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
        404 — Page Not Found
      </span>
      <h1 className="mt-3 text-2xl font-extrabold text-slate-900">This page does not exist</h1>
      <p className="mt-2 text-sm text-slate-600">
        The link may be mistyped or moved. Return to FormShield to access all browser-local tools.
      </p>
      <Link
        href="/"
        className="mt-6 inline-block rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
      >
        Back to FormShield Home
      </Link>
    </div>
  );
}