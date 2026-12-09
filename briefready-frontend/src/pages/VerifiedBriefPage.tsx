import { useEffect, useState } from "react";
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
import { verifyBrief } from "../services/api";
import type { VerifiedBriefResponse } from "../types/brief";

interface ConfirmedFeature {
  id: string;
  label: string;
  checked: boolean;
}

interface VerifiedLocationState {
  projectName?: string;
  verifiedSpec?: VerifiedBriefResponse;
  confirmedItems?: ConfirmedFeature[];
}

function GhostSpecCard() {
  return (
    <div className="space-y-5 rounded-2xl border border-[#2a3d5c] bg-gradient-to-b from-[#1b2940] to-[#152134] p-6 shadow-[0_14px_38px_rgba(4,9,18,0.45)] animate-pulse">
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

  const isFreelancer = Boolean(localStorage.getItem("brieflens_user"));

  const [verifiedSpec, setVerifiedSpec] =
    useState<VerifiedBriefResponse | null>(state.verifiedSpec ?? null);
  const [loading, setLoading] = useState(!state.verifiedSpec);
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    if (verifiedSpec) return;
    let active = true;
    setLoading(true);

    verifyBrief(briefId)
      .then((data) => {
        if (active) setVerifiedSpec(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [briefId, verifiedSpec]);

  const displayTitle =
    verifiedSpec?.project_title || state.projectName || "Verified Project Brief";
  const readinessScore = verifiedSpec?.readiness_score ?? 0;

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
    const printWindow = window.open("", "_blank", "width=800,height=650");
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>${displayTitle} — Verified Specification</title>
          <style>
            body { font-family: system-ui, -apple-system, sans-serif; padding: 40px; color: #0f172a; line-height: 1.6; }
            pre { white-space: pre-wrap; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 13px; background: #f8fafc; padding: 20px; border-radius: 8px; border: 1px solid #e2e8f0; }
            .meta { color: #64748b; font-size: 13px; margin-bottom: 20px; }
          </style>
        </head>
        <body>
          <h1>${displayTitle}</h1>
          <div class="meta">Final Readiness: ${verifiedSpec.readiness_score}/100 · ${verifiedSpec.resolved_gaps_count} gaps resolved · Verified by Brief Lens</div>
          <pre>${verifiedSpec.verified_spec_markdown}</pre>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#0c1421] text-slate-100">
      {/* Left Sidebar (Matches Brief Lens Pages 1, 3, 4 & Client Portal) */}
      <aside className="hidden w-72 shrink-0 flex-col border-r border-[#24354f] bg-gradient-to-b from-[#172438] via-[#131e30] to-[#101929] md:flex">
        {/* Brand Header (Aligned h-16) */}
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

        {/* Project & Readiness Overview */}
        <div className="border-b border-[#24354f]/70 px-5 py-5">
          <p className="text-[11px] font-semibold tracking-wider text-[#7f95b5] uppercase">
            Verified Project
          </p>

          {loading ? (
            <div className="mt-2 space-y-2.5 animate-pulse">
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

              {/* Readiness Score Box */}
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

        {/* Verification Checklist Summary */}
        <div className="flex-1 overflow-y-auto px-4 py-5">
          <p className="px-1 pb-3 text-xs font-medium tracking-wide text-[#8fa4c2]">
            Verification Summary
          </p>

          {loading ? (
            <div className="space-y-2.5 px-1 animate-pulse">
              <div className="h-4 w-40 rounded bg-[#1e2f4a]" />
              <div className="h-4 w-32 rounded bg-[#1e2f4a]" />
              <div className="h-4 w-36 rounded bg-[#1e2f4a]" />
            </div>
          ) : verifiedSpec ? (
            <ul className="space-y-2">
              <li className="flex items-start gap-2.5 rounded-lg px-2 py-1.5 text-[13px] text-[#c8d6e8]">
                <Check className="mt-0.5 h-4 w-4 shrink-0 stroke-[2.75] text-[#6d98cf]" />
                <span>
                  {verifiedSpec.resolved_gaps_count} clarifying{" "}
                  {verifiedSpec.resolved_gaps_count === 1 ? "gap" : "gaps"}{" "}
                  resolved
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

        {/* Sidebar Footer */}
        <div className="flex h-14 shrink-0 items-center gap-2 border-t border-[#24354f]/80 px-5 text-xs text-[#7f95b5]">
          <ShieldCheck className="h-4 w-4 text-[#6d98cf]" />
          Verified by Brief Lens
        </div>
      </aside>

      {/* Right Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden bg-[radial-gradient(ellipse_at_top,_#132036_0%,_#0c1421_55%,_#09101b_100%)]">
        {/* Aligned Top Bar (h-16) */}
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

        {/* Full-Width Scrollable Main Canvas */}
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
                {/* Full-Width Verification Status Banner */}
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

                  {/* Mobile-visible readiness badge (also shown in sidebar on desktop) */}
                  <div className="rounded-xl border border-[#2d405e] bg-[#101a2a]/90 px-4 py-2 text-right md:hidden">
                    <div className="text-[10px] font-medium tracking-wider text-[#7f95b5] uppercase">
                      Readiness
                    </div>
                    <div className="text-lg font-bold text-[#8ab4eb]">
                      {readinessScore}/100
                    </div>
                  </div>

                  {/* Desktop Quick Action on Banner */}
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

                {/* Full-Width Verified Specification Card */}
                <div className="overflow-hidden rounded-2xl border border-[#324766] bg-gradient-to-b from-[#1b2940] to-[#152134] shadow-[0_14px_38px_rgba(4,9,18,0.55)]">
                  {/* Card Toolbar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2a3d5c] px-6 py-4">
                    <div className="flex items-center gap-2.5">
                      <FileText className="h-4 w-4 text-[#8ab4eb]" />
                      <h3 className="text-sm font-semibold text-white">
                        Verified Specification (Markdown)
                      </h3>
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
                            Copy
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

                  {/* Recessed Spec Content */}
                  <div className="p-6">
                    <pre className="min-h-[300px] overflow-x-auto whitespace-pre-wrap rounded-xl border border-[#263854] bg-[#0e1726]/95 p-6 font-mono text-sm leading-7 text-[#d5e0ee] shadow-inner">
                      {verifiedSpec.verified_spec_markdown}
                    </pre>
                  </div>
                </div>

                {/* Mobile-only Freelancer Action Button */}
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