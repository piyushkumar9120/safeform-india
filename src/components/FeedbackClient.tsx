"use client";

import { useState } from "react";
import { Send, Star, CheckCircle2, Copy, AlertTriangle } from "lucide-react";
import { SITE_CONFIG } from "@/lib/siteConfig";

interface Props {
  mode: "feedback" | "contact";
}

export function FeedbackClient({ mode }: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState(mode === "feedback" ? "Exam Photo Kit" : "General Question");
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState("");
  const [botcheck, setBotcheck] = useState(false);

  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const formattedBody =
    mode === "feedback"
      ? `Name: ${name || "Anonymous"}\nTool/Area: ${topic}\nRating: ${rating}/5\nReply Email: ${email || "N/A"}\n\nFeedback:\n${message}`
      : `Name: ${name}\nEmail: ${email}\nSubject: ${topic}\n\nMessage:\n${message}`;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    if (!message.trim()) return;

    if (botcheck) {
      setSubmitted(true);
      return;
    }

    const key = SITE_CONFIG.web3FormsAccessKey;
    const hasWeb3Key = key && !key.startsWith("YAHAN_");

    if (!hasWeb3Key) {
      const subject = encodeURIComponent(`[${SITE_CONFIG.name}] ${topic}`);
      const body = encodeURIComponent(formattedBody);
      window.location.href = `mailto:${SITE_CONFIG.contactEmail}?subject=${subject}&body=${body}`;
      setSubmitted(true);
      return;
    }

    setSending(true);
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: key,
          from_name: `${SITE_CONFIG.name} Website`,
          subject: `[${SITE_CONFIG.name} ${mode === "feedback" ? "Feedback" : "Contact"}] ${topic}`,
          name: name || "Anonymous",
          email: email || "no-reply@formshield.local",
          topic,
          rating: mode === "feedback" ? `${rating}/5` : undefined,
          message,
          botcheck: false,
        }),
      });

      const data = (await res.json()) as { success?: boolean; message?: string };
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Could not send message right now.");
      }

      setSubmitted(true);
      setName("");
      setEmail("");
      setMessage("");
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? `${err.message} You can also email ${SITE_CONFIG.contactEmail} directly.`
          : "Submission failed. Please try copying the message."
      );
    } finally {
      setSending(false);
    }
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(formattedBody);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <input
        type="checkbox"
        checked={botcheck}
        onChange={(e) => setBotcheck(e.target.checked)}
        className="hidden"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Your Name</label>
          <input
            type="text"
            required={mode === "contact"}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Rahul Sharma"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Email {mode === "feedback" ? "(Optional)" : "(Required)"}
          </label>
          <input
            type="email"
            required={mode === "contact"}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            {mode === "feedback" ? "Which Tool Did You Use?" : "Topic"}
          </label>
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
          >
            {mode === "feedback" ? (
              <>
                <option>Exam Photo Kit</option>
                <option>Client-Side PDF Kit</option>
                <option>Instant ATS &amp; Resume Check</option>
                <option>Scam &amp; Verification Guard</option>
                <option>Request New Exam Preset</option>
              </>
            ) : (
              <>
                <option>General Question</option>
                <option>Report a Bug</option>
                <option>Request New Exam Preset</option>
                <option>Security / Privacy Inquiry</option>
              </>
            )}
          </select>
        </div>

        {mode === "feedback" && (
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Rating</label>
            <div className="flex items-center gap-1.5 pt-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="rounded p-1 transition hover:scale-110"
                  aria-label={`Rate ${star} stars`}
                >
                  <Star
                    className={`h-5 w-5 ${
                      star <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300"
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 text-xs font-semibold text-slate-600">{rating}/5</span>
            </div>
          </div>
        )}
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">
          {mode === "feedback" ? "Your Feedback / Suggestion" : "Your Message"}
        </label>
        <textarea
          rows={5}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={
            mode === "feedback"
              ? "Tell us what worked well or which exam preset/feature you want next..."
              : "How can we help you?"
          }
          className="w-full rounded-lg border border-slate-300 p-3 text-sm focus:border-emerald-500 focus:outline-none"
        />
      </div>

      {errorMsg && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={sending}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
          {sending ? "Sending..." : mode === "feedback" ? "Submit Feedback" : "Send Message"}
        </button>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Copy className="h-4 w-4" />
          {copied ? "Copied!" : "Copy Message"}
        </button>
      </div>

      {submitted && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-900">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          Thank you! Your message has been sent directly to FormShield support.
        </div>
      )}
    </form>
  );
}