import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Aperture, Check, Loader2, Send, ShieldCheck } from "lucide-react";
import {
  getPortalBrief,
  submitClarifications,
  verifyBrief,
} from "../services/api";
import type { BriefAnalysisResponse } from "../types/brief";

function GhostQuestionCard() {
  return (
    <div className="space-y-4 rounded-2xl border border-[#2a3d5c] bg-gradient-to-b from-[#1b2940] to-[#152134] p-6 shadow-[0_14px_38px_rgba(4,9,18,0.45)] animate-pulse">
      <div className="flex items-center justify-between">
        <div className="h-3.5 w-24 rounded-md bg-[#243754]" />
        <div className="h-5 w-28 rounded-md bg-[#1e2f4a]" />
      </div>
      <div className="h-4 w-3/4 rounded-md bg-[#243754]" />
      <div className="h-3.5 w-1/2 rounded-md bg-[#1e2f4a]" />
      <div className="flex gap-2 pt-1">
        <div className="h-8 w-28 rounded-full bg-[#1e2f4a]" />
        <div className="h-8 w-32 rounded-full bg-[#1e2f4a]" />
        <div className="h-8 w-24 rounded-full bg-[#1e2f4a]" />
      </div>
      <div className="h-11 w-full rounded-xl bg-[#101a2a]/90" />
    </div>
  );
}

export default function ClientPortalPage() {
  const { portalToken = "demo-token-123" } = useParams();
  const navigate = useNavigate();

  const [brief, setBrief] = useState<BriefAnalysisResponse | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [activeGapId, setActiveGapId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    let active = true;
    setLoading(true);

    getPortalBrief(portalToken)
      .then((data) => {
        if (!active) return;
        setBrief(data);
        if (data.gaps.length > 0) setActiveGapId(data.gaps[0].id);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [portalToken]);

  const handleAnswerChange = (gapId: string, value: string) => {
    setActiveGapId(gapId);
    setAnswers((prev) => ({ ...prev, [gapId]: value }));
  };

  const scrollToQuestion = (gapId: string) => {
    setActiveGapId(gapId);
    cardRefs.current[gapId]?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brief || submitting) return;

    setSubmitting(true);
    try {
      const formattedAnswers = brief.gaps.map((gap) => ({
        gap_id: gap.id,
        answer: answers[gap.id]?.trim() || "No preference specified",
      }));

      const updatedBrief = await submitClarifications(portalToken, {
        answers: formattedAnswers,
      });

      const verified = await verifyBrief(updatedBrief.brief_id);

      const confirmedItems = brief.gaps.map((gap, idx) => ({
        id: gap.id,
        label: `Functionality ${idx + 1}: ${
          answers[gap.id]?.trim() || gap.summary
        }`,
        checked: true,
      }));

      navigate(`/verified/${updatedBrief.brief_id}`, {
        state: {
          verifiedSpec: verified,
          confirmedItems,
        },
      });
    } finally {
      setSubmitting(false);
    }
  };

  const answeredCount = brief
    ? brief.gaps.filter((g) => (answers[g.id] || "").trim().length > 0).length
    : 0;
  const totalCount = brief?.gaps.length ?? 0;
  const progressPercent = totalCount
    ? Math.round((answeredCount / totalCount) * 100)
    : 0;
  const allAnswered = totalCount > 0 && answeredCount === totalCount;

  return (
    <div className="flex h-screen overflow-hidden bg-[#0c1421] text-slate-100">
      {/* Left Sidebar (Matches Brief Lens Pages 1, 3 & 4) */}
      <aside className="hidden w-72 shrink-0 flex-col border-r border-[#24354f] bg-gradient-to-b from-[#172438] via-[#131e30] to-[#101929] md:flex">
        {/* Brand Header (Aligned h-16) */}
        <div className="flex h-16 shrink-0 items-center gap-2.5 border-b border-[#24354f]/80 px-5 text-lg font-semibold tracking-tight text-white">
          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#3b5275] bg-[#1e2f49] text-slate-200 shadow-inner">
            <Aperture className="h-4 w-4" />
          </span>
          Brief Lens
        </div>

        {/* Project Summary & Progress */}
        <div className="border-b border-[#24354f]/70 px-5 py-5">
          <p className="text-[11px] font-semibold tracking-wider text-[#7f95b5] uppercase">
            Project Scope
          </p>
          {loading ? (
            <div className="mt-2 space-y-2 animate-pulse">
              <div className="h-5 w-44 rounded bg-[#243754]" />
              <div className="h-3 w-full rounded bg-[#1e2f4a]" />
            </div>
          ) : (
            <>
              <h1 className="mt-1.5 text-base font-semibold leading-snug text-white">
                {brief?.project_title || "Client Brief"}
              </h1>
              <p className="mt-1.5 text-xs leading-relaxed text-[#8fa4c2]">
                Answer the {totalCount} quick items so we can lock in your final
                specification.
              </p>
            </>
          )}

          {/* Progress Bar */}
          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="text-[#8fa4c2]">Completion</span>
              <span className="font-medium text-white">
                {answeredCount} / {totalCount}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#0d1624]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#456691] via-[#5d82b3] to-[#8ab4eb] shadow-[0_0_10px_rgba(109,152,207,0.55)] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Interactive Question Checklist */}
        <div className="flex-1 overflow-y-auto px-3 py-4">
          <p className="px-2 pb-2.5 text-xs font-medium tracking-wide text-[#8fa4c2]">
            Clarification Items
          </p>

          {loading ? (
            <div className="space-y-2 px-2 animate-pulse">
              <div className="h-9 rounded-lg bg-[#1e2f4a]" />
              <div className="h-9 rounded-lg bg-[#1e2f4a]" />
              <div className="h-9 rounded-lg bg-[#1e2f4a]" />
            </div>
          ) : (
            <div className="space-y-1.5">
              {brief?.gaps.map((gap, index) => {
                const isAnswered = (answers[gap.id] || "").trim().length > 0;
                const isActive = activeGapId === gap.id;
                const label = gap.summary || gap.category.replace("_", " ");

                return (
                  <button
                    key={gap.id}
                    type="button"
                    onClick={() => scrollToQuestion(gap.id)}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm transition-all duration-150 ${
                      isActive
                        ? "border border-[#47648d]/50 bg-gradient-to-r from-[#364e70] via-[#2c4160] to-[#23354f] text-white shadow-[0_2px_12px_rgba(12,20,33,0.4)]"
                        : "border border-transparent text-[#c1d0e4] hover:border-[#2e4363]/70 hover:bg-[#1d2d45]/80 hover:text-white"
                    }`}
                  >
                    {isAnswered ? (
                      <Check className="h-4 w-4 shrink-0 stroke-[2.75] text-[#8ab4eb]" />
                    ) : (
                      <span className="flex h-4 w-4 shrink-0 items-center justify-center text-[11px] font-semibold text-[#7f95b5]">
                        {index + 1}
                      </span>
                    )}
                    <span className="truncate text-[13px] capitalize">
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Clean Client Footer */}
        <div className="flex h-14 shrink-0 items-center gap-2 border-t border-[#24354f]/80 px-5 text-xs text-[#7f95b5]">
          <ShieldCheck className="h-4 w-4 text-[#6d98cf]" />
          Secure Brief Lens Portal
        </div>
      </aside>

      {/* Right Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden bg-[radial-gradient(ellipse_at_top,_#132036_0%,_#0c1421_55%,_#09101b_100%)]">
        {/* Aligned Top Bar (h-16) */}
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-[#24354f]/80 bg-[#121c2d]/50 px-5 sm:px-8">
          {/* Mobile Brand / Desktop Page Title */}
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#3b5275] bg-[#1e2f49] text-slate-200 md:hidden">
              <Aperture className="h-4 w-4" />
            </span>
            <span className="text-sm font-semibold text-white md:hidden">
              Brief Lens
            </span>
            <span className="hidden rounded-md border border-[#2b3e5c] bg-[#111b2b]/80 px-2.5 py-1 text-xs font-medium text-[#8fa4c2] md:inline-block">
              Client Clarification Form
            </span>
          </div>

          {/* Right Status Pill */}
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all ${
              allAnswered
                ? "border-[#5274a3]/70 bg-gradient-to-r from-[#364e70] to-[#263a57] text-white shadow-[0_0_12px_rgba(75,110,155,0.4)]"
                : "border-[#2b3e5c] bg-[#111b2b]/80 text-[#8fa4c2]"
            }`}
          >
            {allAnswered && (
              <Check className="h-3.5 w-3.5 stroke-[2.75] text-[#8ab4eb]" />
            )}
            {answeredCount} of {totalCount} answered
          </span>
        </header>

        {/* Scrollable Questions Canvas */}
        <main className="flex-1 overflow-y-auto px-5 py-8 sm:px-8">
          <div className="w-full">
            {/* Mobile-only Project Title Banner */}
            {!loading && brief && (
              <div className="mb-6 md:hidden">
                <h1 className="text-xl font-semibold text-white">
                  {brief.project_title}
                </h1>
                <p className="mt-1 text-xs text-[#8fa4c2]">
                  Please clarify the {totalCount} items below to lock in your
                  scope.
                </p>
              </div>
            )}

            {loading ? (
              <div className="space-y-5">
                <GhostQuestionCard />
                <GhostQuestionCard />
              </div>
            ) : !brief ? (
              <div className="rounded-2xl border border-[#324766] bg-gradient-to-b from-[#1b2940] to-[#152134] p-10 text-center shadow-[0_14px_38px_rgba(4,9,18,0.55)]">
                <p className="text-sm text-[#8fa4c2]">
                  This clarification link is invalid or expired.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5 pb-10">
                {brief.gaps.map((gap, index) => {
                  const currentValue = answers[gap.id] || "";
                  const isAnswered = currentValue.trim().length > 0;
                  const isActive = activeGapId === gap.id;

                  return (
                    <div
                      key={gap.id}
                      ref={(el) => {
                        cardRefs.current[gap.id] = el;
                      }}
                      onClick={() => setActiveGapId(gap.id)}
                      className={`space-y-4 rounded-2xl border bg-gradient-to-b from-[#1b2940] to-[#152134] p-6 shadow-[0_12px_32px_rgba(4,9,18,0.45)] transition-all duration-200 ${
                        isActive
                          ? "border-[#4b6e9b]/80 shadow-[0_0_0_1px_rgba(75,110,155,0.25),0_14px_36px_rgba(4,9,18,0.55)]"
                          : "border-[#2e4260] hover:border-[#3f5980]"
                      }`}
                    >
                      {/* Top Metadata Row */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {isAnswered ? (
                            <Check className="h-4 w-4 shrink-0 stroke-[2.75] text-[#6d98cf]" />
                          ) : (
                            <span className="text-xs font-semibold text-[#6d98cf]">
                              0{index + 1}
                            </span>
                          )}
                          <span className="text-xs font-medium tracking-wider text-[#7f95b5] uppercase">
                            Question {index + 1}
                          </span>
                        </div>

                        <span className="text-xs font-mono text-[#7c92b0]">
                          {gap.category.replace("_", " ")}
                        </span>
                      </div>

                      {/* Question & Lightweight Inline Quote (No double-box clutter) */}
                      <div className="space-y-2">
                        <label className="block text-base font-semibold leading-snug text-white">
                          {gap.clarification_question}
                        </label>
                        <p className="border-l-2 border-[#4b6e9b]/70 pl-3 text-xs text-[#8fa4c2]">
                          From your brief:{" "}
                          <span className="italic text-[#c8d6e8]">
                            &ldquo;{gap.quote.source_quote}&rdquo;
                          </span>
                        </p>
                      </div>

                      {/* Quick-Select Option Chips */}
                      {gap.suggested_options &&
                        gap.suggested_options.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-0.5">
                            {gap.suggested_options.map((option) => {
                              const isSelected = currentValue === option;
                              return (
                                <button
                                  key={option}
                                  type="button"
                                  onClick={() =>
                                    handleAnswerChange(gap.id, option)
                                  }
                                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all duration-150 ${
                                    isSelected
                                      ? "border-[#5274a3]/80 bg-gradient-to-r from-[#364e70] via-[#2c4160] to-[#23354f] text-white shadow-[0_0_14px_rgba(75,110,155,0.45)]"
                                      : "border-[#2d405e] bg-[#111b2a]/70 text-[#b9c8dc] hover:border-[#4b6e9b] hover:bg-[#1a2940] hover:text-white"
                                  }`}
                                >
                                  {isSelected && (
                                    <Check className="h-3.5 w-3.5 stroke-[2.75] text-[#8ab4eb]" />
                                  )}
                                  {option}
                                </button>
                              );
                            })}
                          </div>
                        )}

                      {/* Single Recessed Answer Input */}
                      <input
                        type="text"
                        required
                        value={currentValue}
                        onFocus={() => setActiveGapId(gap.id)}
                        onChange={(e) =>
                          handleAnswerChange(gap.id, e.target.value)
                        }
                        placeholder="Select an option above or type your answer..."
                        className="w-full rounded-xl border border-[#2d405e] bg-[#101a2a]/90 px-4 py-2.5 text-sm text-slate-100 placeholder-[#6d83a3] shadow-inner transition-all focus:border-[#4b6e9b] focus:bg-[#132033] focus:outline-none focus:ring-1 focus:ring-[#4b6e9b]/40"
                      />
                    </div>
                  );
                })}

                {/* Submit Bar */}
                <div className="flex items-center justify-end pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#5274a3]/50 bg-gradient-to-b from-[#456691] to-[#324d70] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(8,15,28,0.55)] transition-all hover:from-[#5075a6] hover:to-[#3a5982] hover:shadow-[0_0_20px_rgba(75,110,155,0.5)] disabled:cursor-not-allowed disabled:opacity-55 sm:w-auto"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Verifying answers...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        Submit Clarifications &amp; Lock Scope
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}