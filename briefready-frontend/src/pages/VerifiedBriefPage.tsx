import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  Aperture,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Download,
  FileText,
  Link2,
  Printer,
  ShieldCheck,
} from "lucide-react";
import { isDemoSessionActive } from "../services/demoSession";
import {
  verifyBrief,
  type AnalyzeApiResponse,
  type FinalProjectBrief,
} from "../services/api";

interface ConfirmedFeature {
  id: string;
  label: string;
  checked: boolean;
}

export interface VerifiedBriefViewModel {
  brief_id: string;
  project_title: string;
  readiness_score: number;
  resolved_gaps_count: number;
  open_gaps_count: number;
  verified_spec_markdown: string;
  project_brief?: FinalProjectBrief;
  postQaConfirmed?: string[];
}

interface VerifiedLocationState {
  briefId?: string;
  projectName?: string;
  verifiedSpec?: VerifiedBriefViewModel | null;
  analysisData?: AnalyzeApiResponse;
  clientAnswers?: Record<string, string>;
  confirmedItems?: ConfirmedFeature[];
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function formatAnswerAsRequirement(question: string, answer: string): string {
  const cleanQ = question.replace(/\?+$/, "").trim();
  return `${cleanQ} — ${answer.trim()}`;
}

function getMergedConfirmedItems(
  brief?: FinalProjectBrief,
  clientAnswers?: Record<string, string>
): { initialItems: string[]; qaAddedItems: string[] } {
  const initialItems = [...(brief?.confirmed_requirements || [])];
  const qaAddedItems: string[] = [];

  if (clientAnswers && Object.keys(clientAnswers).length > 0) {
    const existingLower = initialItems.map((item) => item.toLowerCase());
    Object.entries(clientAnswers).forEach(([q, ans]) => {
      if (!ans || ans === "No preference specified") return;
      const alreadyIncluded = existingLower.some((existing) =>
        existing.includes(ans.toLowerCase())
      );
      if (!alreadyIncluded) {
        qaAddedItems.push(formatAnswerAsRequirement(q, ans));
      }
    });
  }

  return { initialItems, qaAddedItems };
}

function buildMarkdownFromBrief(
  title: string,
  brief?: FinalProjectBrief,
  clientAnswers?: Record<string, string>
): string {
  if (!brief) {
    return `# ${title}\n\nNo structured specification details available yet.`;
  }

  const { initialItems, qaAddedItems } = getMergedConfirmedItems(
    brief,
    clientAnswers
  );
  const confirmedList = [...initialItems, ...qaAddedItems];

  const lines: string[] = [
    `# ${brief.project_title || title}`,
    "",
    "## Project Overview",
    brief.project_overview || "No overview provided.",
    "",
  ];

  if (confirmedList.length) {
    lines.push("## Confirmed Requirements");
    confirmedList.forEach((item) => lines.push(`- ${item}`));
    lines.push("");
  }

  if (brief.deliverables_checklist?.length) {
    lines.push("## Deliverables Checklist");
    brief.deliverables_checklist.forEach((item) => lines.push(`- [ ] ${item}`));
    lines.push("");
  }

  if (brief.unclear_or_pending_requirements?.length) {
    lines.push("## Unclear / Pending Requirements");
    brief.unclear_or_pending_requirements.forEach((item) =>
      lines.push(`- ${item}`)
    );
    lines.push("");
  }

  if (brief.potential_risks?.length) {
    lines.push("## Potential Risks");
    brief.potential_risks.forEach((item) => lines.push(`- ${item}`));
    lines.push("");
  }

  if (brief.unresolved_questions?.length) {
    lines.push("## Unresolved Questions");
    brief.unresolved_questions.forEach((item) => lines.push(`- ${item}`));
    lines.push("");
  }

  return lines.join("\n").trim();
}

export function buildVerifiedSpecFromAnalysis(
  briefId: string,
  fallbackTitle: string,
  analysis?: AnalyzeApiResponse,
  clientAnswers?: Record<string, string>
): VerifiedBriefViewModel | null {
  const brief = analysis?.project_brief;
  if (!brief) return null;

  const title = brief.project_title || fallbackTitle || "Verified Project Brief";
  const { initialItems, qaAddedItems } = getMergedConfirmedItems(
    brief,
    clientAnswers
  );
  const resolvedCount = qaAddedItems.length;
  const openCount =
    (brief.unresolved_questions?.length ?? 0) +
    (brief.unclear_or_pending_requirements?.length ?? 0);

  const totalItems = Math.max(
    1,
    initialItems.length +
      qaAddedItems.length +
      (brief.deliverables_checklist?.length ?? 0) +
      openCount
  );
  const score = Math.min(
    100,
    Math.max(
      45,
      Math.round(
        ((initialItems.length +
          qaAddedItems.length +
          (brief.deliverables_checklist?.length ?? 0)) /
          totalItems) *
          100
      )
    )
  );

  return {
    brief_id: briefId,
    project_title: title,
    readiness_score: score,
    resolved_gaps_count: resolvedCount,
    open_gaps_count: openCount,
    verified_spec_markdown: buildMarkdownFromBrief(title, brief, clientAnswers),
    project_brief: brief,
    postQaConfirmed: qaAddedItems,
  };
}

function GhostSpecCard() {
  return (
    <div className="animate-pulse space-y-5 rounded-2xl border border-[#2a3d5c] bg-gradient-to-b from-[#1b2940] to-[#152134] p-6 shadow-[0_14px_38px_rgba(4,9,18,0.45)]">
      <div className="flex items-center justify-between border-b border-[#24354f] pb-4">
        <div className="h-4 w-52 rounded-md bg-[#243754]" />
        <div className="flex gap-2">
          <div className="h-8 w-20 rounded-lg bg-[#1e2f4a]" />
          <div className="h-8 w-28 rounded-lg bg-[#1e2f4a]" />
          <div className="h-8 w-24 rounded-lg bg-[#1e2f4a]" />
        </div>
      </div>
      <div className="space-y-3 rounded-xl bg-[#101a2a]/90 p-5">
        <div className="h-4 w-1/3 rounded bg-[#243754]" />
        <div className="h-3.5 w-1/4 rounded bg-[#1e2f4a]" />
        <div className="h-3.5 w-3/4 rounded bg-[#1e2f4a]" />
        <div className="h-3.5 w-2/3 rounded bg-[#1e2f4a]" />
        <div className="h-3.5 w-4/5 rounded bg-[#1e2f4a]" />
      </div>
    </div>
  );
}

export default function VerifiedBriefPage() {
  const { briefId = "demo-brief-1" } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as VerifiedLocationState | null) ?? {};

  const isFreelancer = isDemoSessionActive();

  const initialFromState =
    state.verifiedSpec ??
    buildVerifiedSpecFromAnalysis(
      briefId,
      state.projectName || "Verified Project Brief",
      state.analysisData,
      state.clientAnswers
    );

  const [verifiedSpec, setVerifiedSpec] =
    useState<VerifiedBriefViewModel | null>(initialFromState ?? null);
  const [loading, setLoading] = useState(!initialFromState);
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    if (verifiedSpec) {
      try {
        localStorage.setItem(
          `brieflens_verified_${briefId}`,
          JSON.stringify(verifiedSpec)
        );
      } catch {
        // Ignore storage errors
      }
      return;
    }

    let active = true;
    setLoading(true);

    verifyBrief(briefId)
      .then((data) => {
        if (!active || !data || typeof data !== "object") return;
        const record = data as Record<string, unknown>;
        if (typeof record.verified_spec_markdown === "string") {
          setVerifiedSpec({
            brief_id: String(record.brief_id || briefId),
            project_title: String(
              record.project_title ||
                state.projectName ||
                "Verified Project Brief"
            ),
            readiness_score: Number(record.readiness_score ?? 80),
            resolved_gaps_count: Number(record.resolved_gaps_count ?? 0),
            open_gaps_count: Number(record.open_gaps_count ?? 0),
            verified_spec_markdown: record.verified_spec_markdown,
          });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [briefId, state.projectName, verifiedSpec]);

  const displayTitle =
    verifiedSpec?.project_title || state.projectName || "Verified Project Brief";
  const readinessScore = verifiedSpec?.readiness_score ?? 0;

  const { initialItems, qaAddedItems } = useMemo(() => {
    return getMergedConfirmedItems(
      verifiedSpec?.project_brief,
      state.clientAnswers
    );
  }, [verifiedSpec?.project_brief, state.clientAnswers]);

  const qaSet = useMemo(() => {
    const items = verifiedSpec?.postQaConfirmed?.length
      ? verifiedSpec.postQaConfirmed
      : qaAddedItems;
    return new Set(items.map((x) => x.toLowerCase()));
  }, [verifiedSpec?.postQaConfirmed, qaAddedItems]);

  const allConfirmed = useMemo(() => {
    const merged = [...initialItems];
    qaAddedItems.forEach((item) => {
      if (!merged.some((m) => m.toLowerCase() === item.toLowerCase())) {
        merged.push(item);
      }
    });
    return merged;
  }, [initialItems, qaAddedItems]);

  const handleCopyMarkdown = () => {
    if (!verifiedSpec) return;
    navigator.clipboard.writeText(verifiedSpec.verified_spec_markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyShareLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!verifiedSpec) return;
    const blob = new Blob([verifiedSpec.verified_spec_markdown], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${displayTitle
      .toLowerCase()
      .replace(/\s+/g, "-")}-verified-spec.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportPDF = () => {
    if (!verifiedSpec) return;
    const printWindow = window.open("", "_blank", "width=850,height=700");
    if (!printWindow) return;

    const overviewHtml = verifiedSpec.project_brief?.project_overview
      ? `<div class="section">
           <h2>Project Overview</h2>
           <p>${escapeHtml(verifiedSpec.project_brief.project_overview)}</p>
         </div>`
      : "";

    const confirmedHtml = allConfirmed.length
      ? `<div class="section">
           <h2>Confirmed Requirements <span class="legend">Green = Added via Q&amp;A</span></h2>
           <ul>
             ${allConfirmed
               .map((item) => {
                 const isQa = qaSet.has(item.toLowerCase());
                 return `<li class="${isQa ? "qa-item" : "base-item"}">
                   <span>${escapeHtml(item)}</span>
                   ${isQa ? `<span class="qa-pill">Via Q&amp;A</span>` : ""}
                 </li>`;
               })
               .join("")}
           </ul>
         </div>`
      : "";

    const deliverablesHtml = verifiedSpec.project_brief?.deliverables_checklist
      ?.length
      ? `<div class="section">
           <h2>Deliverables Checklist</h2>
           <ul>
             ${verifiedSpec.project_brief.deliverables_checklist
               .map((d) => `<li class="base-item">${escapeHtml(d)}</li>`)
               .join("")}
           </ul>
         </div>`
      : "";

    const risksHtml = verifiedSpec.project_brief?.potential_risks?.length
      ? `<div class="section">
           <h2>Potential Risks</h2>
           <ul>
             ${verifiedSpec.project_brief.potential_risks
               .map((r) => `<li class="base-item">${escapeHtml(r)}</li>`)
               .join("")}
           </ul>
         </div>`
      : "";

    const fallbackPre = !verifiedSpec.project_brief
      ? `<pre>${escapeHtml(verifiedSpec.verified_spec_markdown)}</pre>`
      : "";

    printWindow.document.write(`
      <html>
        <head>
          <title>${escapeHtml(displayTitle)} — Verified Specification</title>
          <style>
            body {
              font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
              padding: 40px;
              color: #0f172a;
              background: #ffffff;
              line-height: 1.6;
            }
            h1 {
              font-size: 24px;
              margin: 0 0 6px 0;
              color: #0f172a;
            }
            .meta {
              color: #475569;
              font-size: 13px;
              margin-bottom: 24px;
              padding-bottom: 14px;
              border-bottom: 1px solid #cbd5e1;
            }
            .section {
              margin-bottom: 22px;
            }
            .section h2 {
              font-size: 13px;
              text-transform: uppercase;
              letter-spacing: 0.05em;
              color: #334155;
              margin: 0 0 10px 0;
              display: flex;
              align-items: center;
              gap: 10px;
            }
            .legend {
              font-size: 11px;
              text-transform: none;
              letter-spacing: normal;
              background: #d1fae5;
              color: #065f46;
              border: 1px solid #059669;
              padding: 1px 8px;
              border-radius: 999px;
              font-weight: 600;
            }
            ul {
              list-style: none;
              padding: 0;
              margin: 0;
            }
            li {
              padding: 8px 12px;
              margin-bottom: 6px;
              border-radius: 8px;
              font-size: 13.5px;
              display: flex;
              align-items: center;
              justify-content: space-between;
              gap: 12px;
            }
            .base-item {
              background: #f8fafc;
              border: 1px solid #e2e8f0;
              color: #0f172a;
            }
            .qa-item {
              background: #ecfdf5;
              border: 1px solid #059669;
              color: #065f46;
              font-weight: 500;
            }
            .qa-pill {
              flex-shrink: 0;
              background: #d1fae5;
              color: #065f46;
              border: 1px solid #059669;
              padding: 2px 8px;
              border-radius: 999px;
              font-size: 10px;
              font-weight: 700;
              text-transform: uppercase;
            }
            pre {
              white-space: pre-wrap;
              font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
              font-size: 13px;
              background: #f8fafc;
              padding: 20px;
              border-radius: 8px;
              border: 1px solid #cbd5e1;
            }
          </style>
        </head>
        <body>
          <h1>${escapeHtml(displayTitle)}</h1>
          <div class="meta">Final Readiness: ${verifiedSpec.readiness_score}/100 · ${verifiedSpec.resolved_gaps_count} gaps added via Q&amp;A · Verified by Brief Lens</div>
          ${overviewHtml}
          ${confirmedHtml}
          ${deliverablesHtml}
          ${risksHtml}
          ${fallbackPre}
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#0c1421] text-slate-100">
      {/* Left Sidebar */}
      <aside className="hidden w-72 shrink-0 flex-col border-r border-[#24354f] bg-gradient-to-b from-[#172438] via-[#131e30] to-[#101929] md:flex">
        <div className="flex h-16 shrink-0 items-center border-b border-[#24354f]/80 px-5">
          {isFreelancer ? (
            <button
              type="button"
              onClick={() => navigate("/")}
              className="flex items-center gap-2.5 text-lg font-semibold tracking-tight text-white transition hover:opacity-90"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#3b5275] bg-[#1e2f49] text-slate-200 shadow-inner">
                <Aperture className="h-4 w-4" />
              </span>
              Brief Lens
            </button>
          ) : (
            <div className="flex items-center gap-2.5 text-lg font-semibold tracking-tight text-white">
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#3b5275] bg-[#1e2f49] text-slate-200 shadow-inner">
                <Aperture className="h-4 w-4" />
              </span>
              Brief Lens
            </div>
          )}
        </div>

        <div className="border-b border-[#24354f]/70 px-5 py-5">
          <p className="text-[11px] font-semibold tracking-wider text-[#7f95b5] uppercase">
            Verified Project
          </p>

          {loading ? (
            <div className="mt-2 animate-pulse space-y-2.5">
              <div className="h-5 w-44 rounded bg-[#243754]" />
              <div className="h-3 w-36 rounded bg-[#1e2f4a]" />
              <div className="mt-4 h-16 rounded-xl bg-[#101a2a]" />
            </div>
          ) : (
            <>
              <h1 className="mt-1.5 text-base font-semibold leading-snug text-white">
                {displayTitle}
              </h1>
              <p className="mt-1 text-xs text-[#8fa4c2]">
                Scope locked &amp; ready for development handoff.
              </p>

              <div className="mt-4 rounded-xl border border-[#2d405e] bg-[#101a2a]/90 p-3.5 shadow-inner">
                <div className="flex items-baseline justify-between">
                  <span className="text-[11px] font-medium tracking-wider text-[#7f95b5] uppercase">
                    Final Readiness
                  </span>
                  <span className="text-xl font-bold text-[#8ab4eb]">
                    {readinessScore}
                    <span className="text-xs font-medium text-[#6f85a6]">
                      /100
                    </span>
                  </span>
                </div>
                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#09101b]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#456691] via-[#5d82b3] to-[#8ab4eb] shadow-[0_0_10px_rgba(109,152,207,0.55)] transition-all duration-500"
                    style={{ width: `${Math.min(readinessScore, 100)}%` }}
                  />
                </div>
              </div>
            </>
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-5">
          <p className="px-1 pb-3 text-xs font-medium tracking-wide text-[#8fa4c2]">
            Verification Summary
          </p>

          {loading ? (
            <div className="animate-pulse space-y-2.5 px-1">
              <div className="h-4 w-40 rounded bg-[#1e2f4a]" />
              <div className="h-4 w-32 rounded bg-[#1e2f4a]" />
              <div className="h-4 w-36 rounded bg-[#1e2f4a]" />
            </div>
          ) : verifiedSpec ? (
            <ul className="space-y-2">
              <li className="flex items-start gap-2.5 rounded-lg px-2 py-1.5 text-[13px] text-emerald-300">
                <Check className="mt-0.5 h-4 w-4 shrink-0 stroke-[2.75] text-emerald-400" />
                <span>
                  {verifiedSpec.resolved_gaps_count} clarifying{" "}
                  {verifiedSpec.resolved_gaps_count === 1 ? "gap" : "gaps"}{" "}
                  added via Q&amp;A
                </span>
              </li>
              <li className="flex items-start gap-2.5 rounded-lg px-2 py-1.5 text-[13px] text-[#c8d6e8]">
                <Check className="mt-0.5 h-4 w-4 shrink-0 stroke-[2.75] text-[#6d98cf]" />
                <span>{verifiedSpec.open_gaps_count} open items remaining</span>
              </li>
              <li className="flex items-start gap-2.5 rounded-lg px-2 py-1.5 text-[13px] text-[#c8d6e8]">
                <Check className="mt-0.5 h-4 w-4 shrink-0 stroke-[2.75] text-[#6d98cf]" />
                <span>Exportable in Markdown &amp; PDF</span>
              </li>
            </ul>
          ) : null}
        </div>

        <div className="flex h-14 shrink-0 items-center gap-2 border-t border-[#24354f]/80 px-5 text-xs text-[#7f95b5]">
          <ShieldCheck className="h-4 w-4 text-[#6d98cf]" />
          Verified by Brief Lens
        </div>
      </aside>

      {/* Right Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden bg-[radial-gradient(ellipse_at_top,_#132036_0%,_#0c1421_55%,_#09101b_100%)]">
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-[#24354f]/80 bg-[#121c2d]/50 px-5 sm:px-8">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#3b5275] bg-[#1e2f49] text-slate-200 md:hidden">
              <Aperture className="h-4 w-4" />
            </span>
            <span className="text-sm font-semibold text-white md:hidden">
              Brief Lens
            </span>
            <span className="hidden rounded-md border border-[#2b3e5c] bg-[#111b2b]/80 px-2.5 py-1 text-xs font-medium text-[#8fa4c2] md:inline-block">
              {isFreelancer ? "Freelancer View" : "Shared Verified Brief"}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2d405e] bg-[#142033]/90 px-3 py-1.5 text-xs font-medium text-[#c8d6e8] transition-all hover:border-[#4b6e9b] hover:bg-[#1e2f49] hover:text-white"
            >
              {linkCopied ? (
                <>
                  <Check className="h-3.5 w-3.5 stroke-[2.75] text-[#8ab4eb]" />
                  Link Copied
                </>
              ) : (
                <>
                  <Link2 className="h-3.5 w-3.5 text-[#8fa4c2]" />
                  Share Link
                </>
              )}
            </button>

            {isFreelancer && (
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#b9c8dc] transition hover:bg-[#1e2e47] hover:text-white sm:text-sm"
              >
                <ArrowLeft className="h-4 w-4 text-[#859ab8]" />
                Workspace
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-5 py-7 sm:px-8">
          <div className="w-full space-y-6 pb-8">
            {loading ? (
              <GhostSpecCard />
            ) : !verifiedSpec ? (
              <div className="rounded-2xl border border-[#324766] bg-gradient-to-b from-[#1b2940] to-[#152134] p-10 text-center shadow-[0_14px_38px_rgba(4,9,18,0.55)]">
                <p className="text-sm text-[#8fa4c2]">
                  Verified brief not found.
                </p>
                {isFreelancer && (
                  <Link
                    to="/"
                    className="mt-3 inline-block text-sm font-medium text-[#8ab4eb] hover:underline"
                  >
                    Back to Workspace
                  </Link>
                )}
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#435e87]/70 bg-gradient-to-r from-[#1e304a] via-[#192840] to-[#152134] p-6 shadow-[0_12px_32px_rgba(4,9,18,0.45)]">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#5274a3]/60 bg-[#233754] shadow-[0_0_16px_rgba(75,110,155,0.4)]">
                      <Check className="h-5 w-5 stroke-[2.75] text-[#8ab4eb]" />
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold tracking-tight text-white sm:text-xl">
                        Brief Verified &amp; Ready for Dev
                      </h2>
                      <p className="mt-0.5 text-xs text-[#8fa4c2] sm:text-sm">
                        {verifiedSpec.resolved_gaps_count} gaps resolved ·{" "}
                        {verifiedSpec.open_gaps_count} open
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#2d405e] bg-[#101a2a]/90 px-4 py-2 text-right md:hidden">
                    <div className="text-[10px] font-medium tracking-wider text-[#7f95b5] uppercase">
                      Readiness
                    </div>
                    <div className="text-lg font-bold text-[#8ab4eb]">
                      {readinessScore}/100
                    </div>
                  </div>

                  {isFreelancer && (
                    <button
                      type="button"
                      onClick={() =>
                        navigate("/response", {
                          state: {
                            briefId: verifiedSpec.brief_id,
                            projectName: displayTitle,
                            confirmed: state.confirmedItems,
                          },
                        })
                      }
                      className="hidden items-center gap-2 rounded-xl border border-[#5274a3]/50 bg-gradient-to-b from-[#456691] to-[#324d70] px-4 py-2.5 text-xs font-semibold text-white shadow-[0_6px_18px_rgba(8,15,28,0.5)] transition-all hover:from-[#5075a6] hover:to-[#3a5982] hover:shadow-[0_0_18px_rgba(75,110,155,0.5)] sm:text-sm md:inline-flex"
                    >
                      Open in Response Dashboard
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {/* Structured Verified Specification Card */}
                <div className="overflow-hidden rounded-2xl border border-[#324766] bg-gradient-to-b from-[#1b2940] to-[#152134] shadow-[0_14px_38px_rgba(4,9,18,0.55)]">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2a3d5c] px-6 py-4">
                    <div className="flex items-center gap-3">
                      <FileText className="h-4 w-4 text-[#8ab4eb]" />
                      <h3 className="text-sm font-semibold text-white">
                        Verified Specification
                      </h3>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        Green = Added via Q&amp;A
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleCopyMarkdown}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#2d405e] bg-[#111b2a]/90 px-3 py-1.5 text-xs font-medium text-[#c8d6e8] transition-all hover:border-[#4b6e9b] hover:bg-[#1e2f49] hover:text-white"
                      >
                        {copied ? (
                          <>
                            <Check className="h-3.5 w-3.5 stroke-[2.75] text-[#8ab4eb]" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5 text-[#8fa4c2]" />
                            Copy .md
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleDownload}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#2d405e] bg-[#111b2a]/90 px-3 py-1.5 text-xs font-medium text-[#c8d6e8] transition-all hover:border-[#4b6e9b] hover:bg-[#1e2f49] hover:text-white"
                      >
                        <Download className="h-3.5 w-3.5 text-[#8fa4c2]" />
                        Download .md
                      </button>

                      <button
                        type="button"
                        onClick={handleExportPDF}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#5274a3]/50 bg-gradient-to-b from-[#456691] to-[#324d70] px-3.5 py-1.5 text-xs font-semibold text-white shadow-[0_4px_14px_rgba(8,15,28,0.45)] transition-all hover:from-[#5075a6] hover:to-[#3a5982] hover:shadow-[0_0_14px_rgba(75,110,155,0.45)]"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        Export PDF
                      </button>
                    </div>
                  </div>

                  <div className="space-y-6 p-6">
                    {verifiedSpec.project_brief?.project_overview && (
                      <section className="rounded-xl border border-[#263854] bg-[#0e1726]/90 p-4">
                        <h4 className="mb-1.5 text-xs font-semibold tracking-wider text-[#8fa4c2] uppercase">
                          Project Overview
                        </h4>
                        <p className="text-sm leading-relaxed text-[#d5e0ee]">
                          {verifiedSpec.project_brief.project_overview}
                        </p>
                      </section>
                    )}

                    {allConfirmed.length > 0 && (
                      <section className="rounded-xl border border-[#263854] bg-[#0e1726]/90 p-4">
                        <h4 className="mb-3 text-xs font-semibold tracking-wider text-[#8fa4c2] uppercase">
                          Confirmed Requirements
                        </h4>
                        <ul className="space-y-2">
                          {allConfirmed.map((item, idx) => {
                            const isFromQa = qaSet.has(item.toLowerCase());
                            return (
                              <li
                                key={`conf-${idx}`}
                                className={`flex items-start justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-sm ${
                                  isFromQa
                                    ? "border-emerald-400/45 bg-emerald-500/15 text-emerald-200"
                                    : "border-[#23344e] bg-[#121e31]/70 text-[#d5e0ee]"
                                }`}
                              >
                                <div className="flex items-start gap-2.5">
                                  <Check
                                    className={`mt-0.5 h-4 w-4 shrink-0 stroke-[2.75] ${
                                      isFromQa
                                        ? "text-emerald-400"
                                        : "text-[#6d98cf]"
                                    }`}
                                  />
                                  <span>{item}</span>
                                </div>
                                {isFromQa && (
                                  <span className="shrink-0 rounded-full border border-emerald-400/40 bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-emerald-300 uppercase">
                                    Via Q&amp;A
                                  </span>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      </section>
                    )}

                    {verifiedSpec.project_brief?.deliverables_checklist &&
                      verifiedSpec.project_brief.deliverables_checklist.length >
                        0 && (
                        <section className="rounded-xl border border-[#263854] bg-[#0e1726]/90 p-4">
                          <h4 className="mb-3 text-xs font-semibold tracking-wider text-[#8fa4c2] uppercase">
                            Deliverables Checklist
                          </h4>
                          <ul className="space-y-1.5 text-sm text-[#c8d6e8]">
                            {verifiedSpec.project_brief.deliverables_checklist.map(
                              (item, idx) => (
                                <li
                                  key={`deliv-${idx}`}
                                  className="flex items-start gap-2.5"
                                >
                                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#6d98cf]" />
                                  <span>{item}</span>
                                </li>
                              )
                            )}
                          </ul>
                        </section>
                      )}

                    {verifiedSpec.project_brief?.potential_risks &&
                      verifiedSpec.project_brief.potential_risks.length > 0 && (
                        <section className="rounded-xl border border-[#263854] bg-[#0e1726]/90 p-4">
                          <h4 className="mb-3 text-xs font-semibold tracking-wider text-[#8fa4c2] uppercase">
                            Potential Risks
                          </h4>
                          <ul className="space-y-1.5 text-sm text-[#c8d6e8]">
                            {verifiedSpec.project_brief.potential_risks.map(
                              (item, idx) => (
                                <li
                                  key={`risk-${idx}`}
                                  className="flex items-start gap-2.5"
                                >
                                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                                  <span>{item}</span>
                                </li>
                              )
                            )}
                          </ul>
                        </section>
                      )}

                    {!verifiedSpec.project_brief && (
                      <pre className="min-h-[240px] overflow-x-auto rounded-xl border border-[#263854] bg-[#0e1726]/95 p-5 font-mono text-sm leading-7 whitespace-pre-wrap text-[#d5e0ee] shadow-inner">
                        {verifiedSpec.verified_spec_markdown}
                      </pre>
                    )}
                  </div>
                </div>

                {isFreelancer && (
                  <div className="md:hidden">
                    <button
                      type="button"
                      onClick={() =>
                        navigate("/response", {
                          state: {
                            briefId: verifiedSpec.brief_id,
                            projectName: displayTitle,
                            confirmed: state.confirmedItems,
                          },
                        })
                      }
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#5274a3]/50 bg-gradient-to-b from-[#456691] to-[#324d70] px-5 py-3 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(8,15,28,0.5)]"
                    >
                      Open in Response Dashboard
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}