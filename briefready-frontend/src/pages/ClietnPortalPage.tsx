import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  Check,
  Download,
  Loader2,
  Send,
  ShieldCheck,
} from "lucide-react";
import {
  getPortalBrief,
  submitClarifications,
  verifyBrief,
} from "../services/api";
import type {
  BriefAnalysisResponse,
  VerifiedBriefResponse,
} from "../types/brief";

export default function ClientPortalPage() {
  const { portalToken = "demo-token-123" } = useParams();

  const [brief, setBrief] = useState<BriefAnalysisResponse | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [verifiedSpec, setVerifiedSpec] =
    useState<VerifiedBriefResponse | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    getPortalBrief(portalToken)
      .then((data) => setBrief(data))
      .finally(() => setLoading(false));
  }, [portalToken]);

  const handleAnswerChange = (gapId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [gapId]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brief) return;

    setSubmitting(true);
    try {
      const formattedAnswers = brief.gaps.map((gap) => ({
        gap_id: gap.id,
        answer: answers[gap.id]?.trim() || "No preference specified",
      }));

      const updatedBrief = await submitClarifications(portalToken, {
        answers: formattedAnswers,
      });
      setBrief(updatedBrief);

      // Phase 4: Generate verified spec immediately after submission
      const verified = await verifyBrief(updatedBrief.brief_id);
      setVerifiedSpec(verified);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = () => {
    if (!verifiedSpec) return;
    navigator.clipboard.writeText(verifiedSpec.verified_spec_markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!verifiedSpec) return;
    const blob = new Blob([verifiedSpec.verified_spec_markdown], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${verifiedSpec.project_title
      .toLowerCase()
      .replace(/\s+/g, "-")}-verified-spec.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-surface">
        <Loader2 className="h-6 w-6 animate-spin text-brand-primary" />
      </div>
    );
  }

  if (!brief) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-brand-surface">
        <p className="text-slate-600">Portal link not found.</p>
        <Link to="/" className="text-sm font-medium text-brand-primary underline">
          Back to Workspace
        </Link>
      </div>
    );
  }

  const answeredCount = brief.gaps.filter(
    (g) => (answers[g.id] || "").trim().length > 0
  ).length;

  return (
    <div className="min-h-screen bg-brand-surface text-slate-900">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white px-6 py-4">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <div className="flex items-center gap-2 text-lg font-bold text-brand-primary">
            <ShieldCheck className="h-5 w-5" />
            BriefReady Portal
          </div>
          <Link
            to="/"
            className="flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Workspace
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-8">
        {/* Phase 4: Verified Brief Export */}
        {verifiedSpec ? (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-teal-200 bg-teal-50/60 p-6">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-6 w-6 text-brand-primary" />
                <div>
                  <h1 className="text-xl font-bold text-slate-900">
                    Brief Verified & Ready for Dev
                  </h1>
                  <p className="text-sm text-slate-600">
                    {verifiedSpec.resolved_gaps_count} gaps resolved ·{" "}
                    {verifiedSpec.open_gaps_count} open
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs font-medium uppercase text-slate-500">
                  Final Readiness
                </div>
                <div className="text-2xl font-bold text-brand-primary">
                  {verifiedSpec.readiness_score}/100
                </div>
              </div>
            </div>

            {/* Verified Spec Preview */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <h2 className="font-semibold text-slate-900">
                  Verified Specification (Markdown)
                </h2>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-teal-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-brand-primary px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download .md
                  </button>
                </div>
              </div>

              <pre className="whitespace-pre-wrap rounded-lg bg-slate-50 p-4 font-mono text-sm leading-relaxed text-slate-800">
                {verifiedSpec.verified_spec_markdown}
              </pre>
            </div>
          </div>
        ) : (
          /* Phase 3: Client Clarification Form */
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h1 className="text-xl font-bold">{brief.project_title}</h1>
                  <p className="mt-1 text-sm text-slate-600">
                    Please clarify the {brief.gaps.length} items below so we can
                    lock in your project scope.
                  </p>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                  {answeredCount} / {brief.gaps.length} answered
                </span>
              </div>
            </div>

            {brief.gaps.map((gap, index) => (
              <div
                key={gap.id}
                className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Question {index + 1}
                  </span>
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-600">
                    {gap.category.replace("_", " ")}
                  </span>
                </div>

                <blockquote className="border-l-2 border-brand-accent bg-slate-50 px-3 py-1.5 text-xs italic text-slate-600">
                  From your brief: "{gap.quote.source_quote}"
                </blockquote>

                <label className="block text-sm font-semibold text-slate-900">
                  {gap.clarification_question}
                </label>

                {/* Quick-select chips */}
                {gap.suggested_options && gap.suggested_options.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {gap.suggested_options.map((option) => {
                      const isSelected = answers[gap.id] === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => handleAnswerChange(gap.id, option)}
                          className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                            isSelected
                              ? "border-brand-primary bg-brand-primary text-white"
                              : "border-slate-300 bg-white text-slate-700 hover:border-brand-primary"
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                )}

                <input
                  type="text"
                  required
                  value={answers[gap.id] || ""}
                  onChange={(e) => handleAnswerChange(gap.id, e.target.value)}
                  placeholder="Select an option above or type your answer..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-primary focus:outline-none"
                />
              </div>
            ))}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-primary px-4 py-3 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Verifying answers & generating spec...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Submit Clarifications & Lock Scope
                </>
              )}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}