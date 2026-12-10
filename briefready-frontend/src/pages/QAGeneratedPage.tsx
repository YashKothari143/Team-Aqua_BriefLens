import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Aperture,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  LogOut,
  Menu,
  Send,
  Settings,
  UserCircle2,
  X,
} from "lucide-react";
import type { AnalyzeApiResponse } from "../services/api";

interface RequirementItem {
  id: string;
  label: string;
  checked: boolean;
}

interface QALocationState {
  briefId?: string;
  projectName?: string;
  project_description?: string;
  portalToken?: string;
  analysisData?: AnalyzeApiResponse;
  confirmed?: RequirementItem[];
  unclear?: RequirementItem[];
  missing?: RequirementItem[];
}

const FALLBACK_CONFIRMED: RequirementItem[] = [
  { id: "c-1", label: "Feature 1: User Authentication & Login", checked: true },
  { id: "c-2", label: "Feature 2: Document Upload & Storage", checked: true },
  { id: "c-3", label: "Feature 3: Client Portal Dashboard", checked: true },
];

const FALLBACK_MISSING: RequirementItem[] = [
  { id: "mi-1", label: "Requirement 1: Email notification service", checked: true },
  { id: "mi-2", label: "Requirement 2: Activity logs & audit trail", checked: true },
];

const FALLBACK_UNCLEAR: RequirementItem[] = [
  { id: "u-1", label: "Requirement 1: Document file size limits?", checked: true },
  { id: "u-2", label: "Requirement 2: Admin approval workflow?", checked: true },
];

export default function QAGeneratedPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as QALocationState | null) ?? {};

  const briefId = state.briefId || "demo-brief-1";
  const projectName = state.projectName || "Project 1";
  const portalToken =
    state.portalToken ||
    state.analysisData?.interview_questions?.project_id ||
    briefId;

  const knownReqs = state.confirmed?.length
    ? state.confirmed
    : FALLBACK_CONFIRMED;
  const missingReqs = state.missing?.length
    ? state.missing
    : FALLBACK_MISSING;
  const unclearReqs = state.unclear?.length
    ? state.unclear
    : FALLBACK_UNCLEAR;

  const qaUrl = `${window.location.origin}/portal/${portalToken}`;

  const storedUser = localStorage.getItem("brieflens_user");
  const user = storedUser
    ? JSON.parse(storedUser)
    : { name: "Demo User", email: "demo@brieflens.com" };

  const [isGenerating, setIsGenerating] = useState(!state.analysisData);
  const [copied, setCopied] = useState(false);
  const [nextPrompt, setNextPrompt] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Modals
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [autoGenerateQA, setAutoGenerateQA] = useState(true);
  const [strictQuoteCheck, setStrictQuoteCheck] = useState(true);

  useEffect(() => {
    if (state.analysisData) {
      localStorage.setItem(
        `brieflens_portal_${portalToken}`,
        JSON.stringify({
          briefId,
          projectName,
          project_description: state.project_description || "",
          analysisData: state.analysisData,
        })
      );
      setIsGenerating(false);
      return;
    }

    const timer = window.setTimeout(() => setIsGenerating(false), 800);
    return () => window.clearTimeout(timer);
  }, [briefId, portalToken, projectName, state.analysisData, state.project_description]);

  const handleCopyLink = () => {
    if (isGenerating) return;
    navigator.clipboard.writeText(qaUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const openPortal = () => {
    navigate(`/portal/${portalToken}`, {
      state: {
        briefId,
        projectName,
        project_description: state.project_description || "",
        analysisData: state.analysisData,
      },
    });
  };

  const handleNextPromptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nextPrompt.trim();
    if (!trimmed) return;
    navigate("/analyze", {
      state: {
        briefId,
        projectName,
        project_description: trimmed,
        prompt: trimmed,
      },
    });
  };

  const handleLogout = () => {
    localStorage.removeItem("brieflens_user");
    navigate("/login");
  };

  const questionCount =
    state.analysisData?.interview_questions?.questions?.length ?? 0;

  const renderRequirementGroup = (title: string, items: RequirementItem[]) => (
    <div>
      <h3 className="mb-2.5 px-1 text-xs font-semibold tracking-wide text-[#8fa4c2]">
        {title}
      </h3>
      <ul className="space-y-1">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex items-start gap-2.5 rounded-lg px-2 py-1.5 text-[13px] text-[#c8d6e8] transition hover:bg-[#1d2d45]/70 hover:text-white"
          >
            {isGenerating ? (
              <span className="mt-1 h-3.5 w-3.5 shrink-0 animate-pulse rounded-full bg-[#243754]" />
            ) : (
              <Check className="mt-0.5 h-4 w-4 shrink-0 stroke-[2.5] text-[#6d98cf]" />
            )}
            <span className="leading-snug">{item.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-[#0c1421] text-slate-100">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-[1px] md:hidden"
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-[#24354f] bg-gradient-to-b from-[#172438] via-[#131e30] to-[#101929] transition-transform duration-200 md:static md:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#24354f]/80 px-5">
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
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="text-slate-400 hover:text-white md:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-4 pt-5 pb-3">
          <button
            type="button"
            disabled={isGenerating}
            onClick={() =>
              navigate("/response", {
                state: {
                  briefId,
                  projectName,
                  project_description: state.project_description || "",
                  analysisData: state.analysisData,
                  confirmed: knownReqs,
                  unclear: unclearReqs,
                  missing: missingReqs,
                },
              })
            }
            title="View User Response"
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#47648d]/60 bg-gradient-to-r from-[#364e70] via-[#2c4160] to-[#23354f] py-2.5 text-sm font-medium text-white shadow-[0_2px_12px_rgba(12,20,33,0.45)] transition-all hover:border-[#5d82b3] hover:from-[#405d85] hover:to-[#2c4263] hover:shadow-[0_0_16px_rgba(75,110,155,0.45)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-slate-200" />
                Preparing...
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4 text-slate-100" />
                Done
              </>
            )}
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-4 py-3">
          {renderRequirementGroup("Known Requirements", knownReqs)}
          {renderRequirementGroup("Missing Requirements", missingReqs)}
          {renderRequirementGroup("Unclear Requirements", unclearReqs)}
        </div>

        <div className="flex h-14 shrink-0 items-center border-t border-[#24354f]/80 px-4 text-sm text-[#b9c8dc]">
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="flex items-center gap-2 rounded-md px-2 py-1 transition hover:bg-[#1e2e47] hover:text-white"
          >
            <Settings className="h-4 w-4 text-[#859ab8]" />
            Settings
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden bg-[radial-gradient(ellipse_at_top,_#132036_0%,_#0c1421_55%,_#09101b_100%)]">
        <header className="hidden h-16 shrink-0 items-center justify-between border-b border-[#24354f]/80 bg-[#121c2d]/50 px-7 md:flex">
          <span className="rounded-md border border-[#2b3e5c] bg-[#111b2b]/80 px-2.5 py-1 text-xs font-medium text-[#8fa4c2]">
            {projectName}
          </span>
          <button
            type="button"
            onClick={() => setAccountOpen(true)}
            className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-sm text-[#b9c8dc] transition hover:bg-[#1e2e47] hover:text-white"
          >
            <UserCircle2 className="h-4 w-4 text-[#859ab8]" />
            Account
          </button>
        </header>

        <header className="flex h-14 shrink-0 items-center justify-between border-b border-[#24354f] bg-[#141f31] px-4 md:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="rounded-md p-1 text-slate-300 hover:bg-[#1e2e47]"
            aria-label="Open requirements summary"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="text-base font-semibold text-white">Brief Lens</span>
          <button
            type="button"
            onClick={() => setAccountOpen(true)}
            className="rounded-md p-1 text-slate-300 hover:bg-[#1e2e47]"
            aria-label="Account details"
          >
            <UserCircle2 className="h-5 w-5" />
          </button>
        </header>

        <main className="flex flex-1 flex-col items-center justify-center px-6 py-8">
          <div className="w-full max-w-xl space-y-7">
            <h1 className="text-center text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Thanks for using Brief Lens
            </h1>

            <div className="overflow-hidden rounded-2xl border border-[#324766] bg-gradient-to-b from-[#1b2940] to-[#152134] shadow-[0_14px_38px_rgba(4,9,18,0.55)]">
              <div className="flex flex-col items-center justify-center border-b border-[#2a3d5c] px-8 py-9 text-center">
                {isGenerating ? (
                  <>
                    <div className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-full border border-[#3b5275] bg-[#132033]">
                      <Loader2 className="h-6 w-6 animate-spin text-[#6d98cf]" />
                    </div>
                    <h2 className="text-lg font-semibold text-white">
                      Generating Q&amp;A
                    </h2>
                    <p className="mt-1.5 text-sm text-[#8fa4c2]">
                      Building clarifying questions from your requirements...
                    </p>
                  </>
                ) : (
                  <>
                    <div className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-full border border-[#4c72a3]/60 bg-[#233754] shadow-[0_0_20px_rgba(75,110,155,0.4)]">
                      <Check className="h-6 w-6 stroke-[2.75] text-[#8ab4eb]" />
                    </div>
                    <h2 className="text-lg font-semibold text-white">
                      Q&amp;A Ready{" "}
                      {questionCount > 0 ? `(${questionCount} questions)` : ""}
                    </h2>
                    <p className="mt-1.5 text-sm text-[#8fa4c2]">
                      Share the link below with your client to collect answers.
                    </p>
                  </>
                )}
              </div>

              <div className="flex flex-col items-center justify-center bg-[#121c2d]/40 px-8 py-7 text-center">
                <span className="text-sm font-semibold tracking-wide text-white">
                  Link for Q&amp;A
                </span>

                {isGenerating ? (
                  <div className="mt-3.5 flex w-full max-w-md animate-pulse items-center justify-between gap-3 rounded-xl border border-[#2a3d5c] bg-[#101929]/80 px-4 py-3">
                    <div className="h-3.5 w-3/4 rounded-md bg-[#1e2f4a]" />
                    <div className="flex gap-2">
                      <div className="h-5 w-5 rounded bg-[#243754]" />
                      <div className="h-5 w-5 rounded bg-[#243754]" />
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="mt-3.5 flex w-full max-w-md items-center gap-2 rounded-xl border border-[#2d405e] bg-[#101a2a]/90 px-4 py-2.5 shadow-inner">
                      <button
                        type="button"
                        onClick={openPortal}
                        className="min-w-0 flex-1 truncate text-left text-xs text-[#c8d6e8] transition hover:text-white hover:underline sm:text-sm"
                        title="Open Client Q&A Portal"
                      >
                        {qaUrl}
                      </button>
                      <button
                        type="button"
                        onClick={handleCopyLink}
                        title="Copy Q&A link"
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#8fa4c2] transition-all hover:bg-[#3d5a80] hover:text-white hover:shadow-[0_0_12px_rgba(75,110,155,0.55)]"
                      >
                        {copied ? (
                          <Check className="h-4 w-4 text-[#8ab4eb]" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={openPortal}
                        title="Open Q&A link"
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#8fa4c2] transition-all hover:bg-[#3d5a80] hover:text-white hover:shadow-[0_0_12px_rgba(75,110,155,0.55)]"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </button>
                    </div>
                    {copied && (
                      <span className="mt-2 text-xs text-[#8ab4eb]">
                        Link copied to clipboard!
                      </span>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </main>

        <form onSubmit={handleNextPromptSubmit} className="px-6 pt-2 pb-6">
          <div className="mx-auto flex max-w-2xl items-center gap-2 rounded-xl border border-[#2d405e] bg-[#101a2a]/90 px-4 py-2.5 shadow-inner transition-all focus-within:border-[#4b6e9b] focus-within:bg-[#132033] focus-within:ring-1 focus-within:ring-[#4b6e9b]/40">
            <input
              type="text"
              value={nextPrompt}
              onChange={(e) => setNextPrompt(e.target.value)}
              placeholder="Text box for Next Prompt"
              className="flex-1 bg-transparent text-sm text-slate-100 placeholder-[#7187a6] focus:outline-none"
            />
            <button
              type="submit"
              disabled={!nextPrompt.trim()}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#8fa4c2] transition-all hover:bg-[#3d5a80] hover:text-white hover:shadow-[0_0_12px_rgba(75,110,155,0.55)] disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:shadow-none"
              aria-label="Send next prompt"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>

      {/* Settings Modal */}
      {settingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 px-4 backdrop-blur-[2px]">
          <div className="w-full max-w-sm rounded-xl border border-[#2c3f5e] bg-gradient-to-b from-[#172438] to-[#121c2d] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-white">Settings</h2>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4 text-sm">
              <label className="flex items-center justify-between">
                <span className="text-slate-300">Auto-suggest Q&amp;A links</span>
                <input
                  type="checkbox"
                  checked={autoGenerateQA}
                  onChange={(e) => setAutoGenerateQA(e.target.checked)}
                  className="h-4 w-4 accent-[#3d5a80]"
                />
              </label>
              <label className="flex items-center justify-between">
                <span className="text-slate-300">Strict quote verification</span>
                <input
                  type="checkbox"
                  checked={strictQuoteCheck}
                  onChange={(e) => setStrictQuoteCheck(e.target.checked)}
                  className="h-4 w-4 accent-[#3d5a80]"
                />
              </label>
            </div>
            <button
              type="button"
              onClick={() => setSettingsOpen(false)}
              className="mt-6 w-full rounded-lg bg-[#3d5a80] py-2 text-sm font-medium text-white transition hover:bg-[#4b6e9b]"
            >
              Save Preferences
            </button>
          </div>
        </div>
      )}

      {/* Account Modal */}
      {accountOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 px-4 backdrop-blur-[2px]">
          <div className="w-full max-w-sm rounded-xl border border-[#2c3f5e] bg-gradient-to-b from-[#172438] to-[#121c2d] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-white">
                Account Details
              </h2>
              <button
                type="button"
                onClick={() => setAccountOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mb-5 flex items-center gap-3 rounded-lg border border-[#2c3f5e] bg-[#18253a] p-3">
              <UserCircle2 className="h-9 w-9 text-slate-300" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-white">
                  {user.name}
                </p>
                <p className="truncate text-xs text-slate-400">{user.email}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-500/40 bg-red-500/10 py-2 text-sm font-medium text-red-300 transition hover:bg-red-500/20"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}