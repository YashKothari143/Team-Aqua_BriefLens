import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  Aperture,
  Check,
  LogOut,
  Menu,
  RefreshCw,
  Send,
  Settings,
  UserCircle2,
  X,
} from "lucide-react";
import { analyzeBrief, type AnalyzeApiResponse } from "../services/api";

interface ChatMessage {
  id: string;
  role: "prompt" | "response";
  text: string;
}

interface RequirementItem {
  id: string;
  label: string;
  checked: boolean;
}

interface LocationState {
  projectId?: string;
  briefId?: string;
  projectName?: string;
  project_description?: string;
  prompt?: string;
}

type SectionKey = "confirmed" | "unclear" | "missing";

const DEFAULT_PROMPT =
  "Build a client portal with secure login and document upload";

function extractListFromUnknown(source: unknown, keys: string[]): string[] {
  if (!source || typeof source !== "object") return [];
  const record = source as Record<string, unknown>;
  for (const key of keys) {
    const val = record[key];
    if (Array.isArray(val)) {
      return val
        .map((item) => {
          if (typeof item === "string") return item;
          if (item && typeof item === "object") {
            const obj = item as Record<string, unknown>;
            const mainText =
              obj.requirement_description ||
              obj.title ||
              obj.name ||
              obj.description ||
              obj.summary ||
              obj.requirement ||
              obj.issue;
            if (mainText) {
              return obj.explanation
                ? `${String(mainText)} — ${String(obj.explanation)}`
                : String(mainText);
            }
            return JSON.stringify(obj);
          }
          return "";
        })
        .filter(Boolean);
    }
  }
  return [];
}
    
function GhostItemRow({ widthClass }: { widthClass: string }) {
  return (
    <div className="flex animate-pulse items-center gap-3 px-2 py-2">
      <div className="h-3.5 w-3.5 shrink-0 rounded-full bg-[#243754]" />
      <div className={`h-3.5 rounded-md bg-[#1e2f4a] ${widthClass}`} />
    </div>
  );
}

function SectionStatusIcon({ loaded }: { loaded: boolean }) {
  if (!loaded) {
    return (
      <span className="h-4 w-4 shrink-0 animate-pulse rounded-full bg-[#243754]" />
    );
  }
  return (
    <Check className="h-4 w-4 shrink-0 stroke-[2.75] text-[#6d98cf]" />
  );
}

export default function AnalysisPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as LocationState | null) ?? {};

  const initialDescription =
    state.project_description?.trim() || state.prompt?.trim() || DEFAULT_PROMPT;
  const projectName = state.projectName || "Project 1";
  const briefId = state.briefId || "demo-brief-1";

  const storedUser = localStorage.getItem("brieflens_user");
  const user = storedUser
    ? JSON.parse(storedUser)
    : { name: "Demo User", email: "demo@brieflens.com" };

  const [currentDescription, setCurrentDescription] =
    useState(initialDescription);
  const [analysisData, setAnalysisData] = useState<AnalyzeApiResponse | null>(
    null
  );

  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: "m-1", role: "prompt", text: initialDescription },
    {
      id: "m-2",
      role: "response",
      text: "Analyzing your project description across the 4-agent pipeline...",
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loadedSections, setLoadedSections] = useState<
    Record<SectionKey, boolean>
  >({
    confirmed: false,
    unclear: false,
    missing: false,
  });

  const [confirmed, setConfirmed] = useState<RequirementItem[]>([]);
  const [unclear, setUnclear] = useState<RequirementItem[]>([]);
  const [missing, setMissing] = useState<RequirementItem[]>([]);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [autoGenerateQA, setAutoGenerateQA] = useState(true);
  const [strictQuoteCheck, setStrictQuoteCheck] = useState(true);

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const runRealAnalysis = useCallback(
    async (descriptionToAnalyze: string, appendChatReply = false) => {
      setIsAnalyzing(true);
      setErrorMessage(null);
      setLoadedSections({ confirmed: false, unclear: false, missing: false });

      try {
        const res = await analyzeBrief({
          project_description: descriptionToAnalyze,
          client_answers: {},
        });

        setAnalysisData(res);

        const extractedConfirmed = extractListFromUnknown(
          res.extracted_requirements,
          [
            "confirmed_requirements",
            "requirements",
            "features",
            "functional_requirements",
            "explicit_requirements",
          ]
        );
        const extractedUnclear = extractListFromUnknown(res.gap_analysis, [
          "unclear_requirements",
          "ambiguous_requirements",
          "unclear",
          "ambiguities",
        ]);
        const extractedMissing = extractListFromUnknown(res.gap_analysis, [
          "missing_requirements",
          "missing_information",
          "missing",
          "gaps",
        ]);

        setConfirmed(
          (extractedConfirmed.length > 0
            ? extractedConfirmed
            : res.project_brief?.confirmed_requirements || []
          ).map((label, idx) => ({
            id: `c-${idx + 1}`,
            label,
            checked: true,
          }))
        );

        setUnclear(
          extractedUnclear.map((label, idx) => ({
            id: `u-${idx + 1}`,
            label,
            checked: false,
          }))
        );

        setMissing(
          (extractedMissing.length > 0
            ? extractedMissing
            : res.interview_questions?.questions.map(
                (q) => `${q.target_issue}: ${q.question}`
              ) || []
          ).map((label, idx) => ({
            id: `mi-${idx + 1}`,
            label,
            checked: false,
          }))
        );

        setLoadedSections({ confirmed: true, unclear: true, missing: true });

        if (appendChatReply) {
          setMessages((prev) => [
            ...prev,
            {
              id: `m-${Date.now()}`,
              role: "response",
              text: `Analysis updated (${res.interview_questions?.questions?.length ?? 0} clarification questions prepared).`,
            },
          ]);
        }
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "Failed to analyze brief.";
        setErrorMessage(msg);
        setLoadedSections({ confirmed: true, unclear: true, missing: true });
      } finally {
        setIsAnalyzing(false);
      }
    },
    []
  );

  useEffect(() => {
    runRealAnalysis(initialDescription, false);
  }, [initialDescription, runRealAnalysis]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed || isAnalyzing) return;

    const updatedDescription = `${currentDescription}\nAdditional detail: ${trimmed}`;
    setCurrentDescription(updatedDescription);
    setInputText("");

    setMessages((prev) => [
      ...prev,
      { id: `m-${Date.now()}`, role: "prompt", text: trimmed },
    ]);

    await runRealAnalysis(updatedDescription, true);
  };

  const handleGenerateQA = () => {
    navigate("/qa", {
      state: {
        briefId,
        projectName,
        project_description: currentDescription,
        portalToken:
          analysisData?.interview_questions?.project_id || "live-session",
        analysisData,
        confirmed,
        unclear,
        missing,
      },
    });
  };

  const handleLogout = () => {
    localStorage.removeItem("brieflens_user");
    navigate("/login");
  };

  const renderSection = (
    title: string,
    sectionKey: SectionKey,
    items: RequirementItem[],
    ghostWidths: string[]
  ) => {
    const isLoaded = loadedSections[sectionKey];
    return (
      <div>
        <div className="mb-3 flex items-center gap-2.5">
          <SectionStatusIcon loaded={isLoaded} />
          <h3
            className={`text-[15px] font-semibold tracking-tight transition-colors ${
              isLoaded ? "text-white" : "text-[#7c92b0]"
            }`}
          >
            {title}
          </h3>
        </div>
        <div className="space-y-1.5 pl-6">
          {!isLoaded ? (
            ghostWidths.map((w, idx) => (
              <GhostItemRow
                key={`${sectionKey}-ghost-${idx}`}
                widthClass={w}
              />
            ))
          ) : items.length === 0 ? (
            <p className="px-2 py-1 text-xs text-[#7c92b0]">
              None detected in this pass.
            </p>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-2.5 rounded-lg px-2 py-1.5 text-sm text-[#c8d6e8] transition hover:bg-[#192840]/60 hover:text-white"
              >
                <Check className="mt-0.5 h-4 w-4 shrink-0 stroke-[2.5] text-[#6d98cf]" />
                <span className="leading-snug">{item.label}</span>
              </div>
            ))
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#0c1421] text-slate-100">
      {/* Mobile Header */}
      <header className="flex items-center justify-between border-b border-[#24354f] bg-[#141f31] px-4 py-3.5 md:hidden">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="rounded-md p-1 text-slate-300 hover:bg-[#1e2e47]"
          aria-label="Back to projects"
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

      <div className="flex flex-1 flex-col overflow-hidden md:flex-row">
        {/* LEFT PANE: Chat Thread */}
        <section className="hidden w-1/2 flex-col border-r border-[#24354f] bg-gradient-to-b from-[#172438] via-[#131e30] to-[#101929] md:flex">
          <div className="flex items-center justify-between border-b border-[#24354f]/80 px-6 py-4">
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
            <span className="rounded-md border border-[#2b3e5c] bg-[#111b2b]/80 px-2.5 py-1 text-xs font-medium text-[#8fa4c2]">
              {projectName}
            </span>
          </div>

          <div className="border-b border-[#24354f]/60 bg-[#101929]/35 py-2 text-center text-xs font-medium tracking-wide text-[#7f95b5]">
            Chat Thread
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto px-6 py-6">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.role === "prompt" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[82%] rounded-xl border px-4 py-3 text-sm leading-relaxed shadow-[0_6px_20px_rgba(6,12,22,0.35)] ${
                    msg.role === "prompt"
                      ? "border-[#435e87]/70 bg-gradient-to-br from-[#304666] to-[#23344e] text-slate-100"
                      : "border-[#2a3d5c] bg-gradient-to-br from-[#1c2b42] to-[#152236] text-[#d5e0ee]"
                  }`}
                >
                  <span className="font-semibold text-white">
                    {msg.role === "prompt" ? "Prompt: " : "Response: "}
                  </span>
                  {msg.text}
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          <form onSubmit={handleSendMessage} className="px-6 pt-2 pb-5">
            <div className="flex items-center gap-2 rounded-xl border border-[#2d405e] bg-[#101a2a]/90 px-4 py-2.5 shadow-inner transition-all focus-within:border-[#4b6e9b] focus-within:bg-[#132033] focus-within:ring-1 focus-within:ring-[#4b6e9b]/40">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Add follow-up details or refinements..."
                className="flex-1 bg-transparent text-sm text-slate-100 placeholder-[#7187a6] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!inputText.trim() || isAnalyzing}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#8fa4c2] transition-all hover:bg-[#3d5a80] hover:text-white hover:shadow-[0_0_12px_rgba(75,110,155,0.55)] disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:shadow-none"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </form>
        </section>

        {/* RIGHT PANE: Live Analysis Panel */}
        <section className="flex flex-1 flex-col overflow-hidden bg-[radial-gradient(ellipse_at_top,_#132036_0%,_#0c1421_55%,_#09101b_100%)] md:w-1/2">
          <div className="px-7 pt-5">
            <div className="flex items-center justify-between border-b border-[#24354f] pb-4">
              <h2 className="text-xl font-semibold tracking-tight text-white">
                {isAnalyzing ? "Analyzing..." : "Analysis Ready"}
              </h2>
              <button
                type="button"
                onClick={() => runRealAnalysis(currentDescription, false)}
                disabled={isAnalyzing}
                title="Re-analyze brief"
                className="rounded-lg p-1.5 text-[#8fa4c2] transition-all hover:bg-[#1e2f49] hover:text-white hover:shadow-[0_0_12px_rgba(75,110,155,0.4)] disabled:opacity-40"
              >
                <RefreshCw
                  className={`h-5 w-5 ${isAnalyzing ? "animate-spin" : ""}`}
                />
              </button>
            </div>
          </div>

          <div className="flex-1 space-y-7 overflow-y-auto px-7 py-6">
            {errorMessage && (
              <div className="flex items-start gap-3 rounded-xl border border-red-500/40 bg-red-950/35 px-4 py-3 text-sm text-red-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                <div className="flex-1">
                  <p className="font-medium">Backend Analysis Error</p>
                  <p className="mt-0.5 text-xs text-red-200/85">
                    {errorMessage}
                  </p>
                </div>
              </div>
            )}

            {renderSection(
              "Confirmed Functionality / Features",
              "confirmed",
              confirmed,
              ["w-4/5", "w-3/4", "w-2/3"]
            )}
            {renderSection("Unclear Requirements", "unclear", unclear, [
              "w-3/4",
              "w-2/3",
            ])}
            {renderSection("Missing Requirements", "missing", missing, [
              "w-4/5",
              "w-3/5",
            ])}
          </div>

          <div className="px-7 pt-2 pb-5">
            <button
              type="button"
              onClick={handleGenerateQA}
              disabled={isAnalyzing || !analysisData}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#5274a3]/50 bg-gradient-to-b from-[#456691] to-[#324d70] px-5 py-3 text-sm font-semibold text-white shadow-[0_6px_22px_rgba(8,15,28,0.55)] transition-all hover:from-[#5075a6] hover:to-[#3a5982] hover:shadow-[0_0_20px_rgba(75,110,155,0.5)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                className={`h-4 w-4 ${isAnalyzing ? "animate-spin" : ""}`}
              />
              {isAnalyzing ? "Analyzing Brief..." : "Generate Q&A"}
            </button>
          </div>

          {/* Mobile Chat Dock */}
          <div className="border-t border-[#24354f] bg-[#121c2d] px-4 py-3 md:hidden">
            <div className="mb-2.5 max-h-28 space-y-2 overflow-y-auto">
              {messages.slice(-2).map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.role === "prompt" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-lg border px-3 py-1.5 text-xs ${
                      msg.role === "prompt"
                        ? "border-[#435e87]/70 bg-[#2a3f5e] text-slate-100"
                        : "border-[#2a3d5c] bg-[#18263b] text-slate-300"
                    }`}
                  >
                    <span className="font-semibold text-white">
                      {msg.role === "prompt" ? "Prompt: " : "Response: "}
                    </span>
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>
            <form
              onSubmit={handleSendMessage}
              className="flex items-center gap-2 rounded-lg border border-[#2d405e] bg-[#101a2a] px-3 py-2"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Text box"
                className="flex-1 bg-transparent text-xs text-slate-100 placeholder-[#7187a6] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!inputText.trim() || isAnalyzing}
                className="text-[#8fa4c2] hover:text-white disabled:opacity-35"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </section>
      </div>

      {/* Desktop Footer */}
      <footer className="hidden h-14 shrink-0 items-center justify-between border-t border-[#24354f]/80 bg-gradient-to-r from-[#121c2d] via-[#131e30] to-[#121c2d] px-6 text-sm text-[#b9c8dc] md:flex">
        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          className="flex items-center gap-2 rounded-md px-2 py-1 transition hover:bg-[#1e2e47] hover:text-white"
        >
          <Settings className="h-4 w-4 text-[#859ab8]" />
          Settings
        </button>
        <button
          type="button"
          onClick={() => setAccountOpen(true)}
          className="flex items-center gap-2 rounded-md px-2 py-1 transition hover:bg-[#1e2e47] hover:text-white"
        >
          <UserCircle2 className="h-4 w-4 text-[#859ab8]" />
          Account
        </button>
      </footer>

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