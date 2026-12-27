import type { Metadata } from "next";
import { FeedbackClient } from "@/components/FeedbackClient";

export const metadata: Metadata = {
  title: "Feedback",
  description: "Share feedback or request new Indian exam form presets on FormShield.",
};

export default function FeedbackPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Share Feedback</h1>
        <p className="text-sm text-slate-600">
          Found a bug or want us to add a specific exam preset (IBPS, GATE, CUET, State PSC)? Let
          us know!
        </p>
      </div>
      <FeedbackClient mode="feedback" />
    </div>
  );
}