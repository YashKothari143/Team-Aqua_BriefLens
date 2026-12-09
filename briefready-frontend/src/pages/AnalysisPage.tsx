import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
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
  prompt?: string;
}

type SectionKey = "confirmed" | "unclear" | "missing";

const DEFAULT_PROMPT =
  "Build a client portal with secure login and document upload";

function GhostItemRow({ widthClass }: { widthClass: string }) {
  return (
    <div className="flex items-center gap-3 px-2 py-2 animate-pulse">
      <div className="h-3.5 w-3.5 shrink-0 rounded-full bg-[#243754]" />
      <div className={`h-3.5 rounded-md bg-[#1e2f4a] ${widthClass}`} />
    </div>
  );
}

function SectionStatusIcon({ loaded }: { loaded: boolean }) {
  if (!loaded) {
    return (
      <span className="h-4 w-4 shrink-0 rounded-full bg-[#243754] animate-pulse" />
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

  const initialPrompt = state.prompt?.trim() || DEFAULT_PROMPT;
  const projectName = state.projectName || "Project 1";
  const briefId = state.briefId || "demo-brief-1";

  const storedUser = localStorage.getItem("brieflens_user");
  const user = storedUser
    ? JSON.parse(storedUser)
    : { name: "Demo User", email: "demo@brieflens.com" };

  // Chat Thread state
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: "m-1", role: "prompt", text: initialPrompt },
    {
      id: "m-2",
      role: "response",
      text: "I've identified user authentication, document storage, and portal dashboard needs. Analyzing details...",
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(true);
  const [isAddingFollowUp, setIsAddingFollowUp] = useState(false);

  // Progressive discovery state for ghost loading -> tick mark transition
  const [loadedSections, setLoadedSections] = useState<
    Record<SectionKey, boolean>
  >({
    confirmed: false,
    unclear: false,
    missing: false,
  });

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);

  // Live Analysis Panel state
  const [confirmed, setConfirmed] = useState<RequirementItem[]>([
    { id: "c-1", label: "Feature 1: User Authentication & Login", checked: true },
    { id: "c-2", label: "Feature 2: Document Upload & Storage", checked: true },
    { id: "c-3", label: "Feature 3: Client Portal Dashboard", checked: true },
  ]);

  const [unclear] = useState<RequirementItem[]>([
    { id: "u-1", label: "Requirement 1: Document file size limits?", checked: true },
    { id: "u-2", label: "Requirement 2: Admin approval workflow?", checked: true },
  ]);

  const [missing] = useState<RequirementItem[]>([
    { id: "mi-1", label: "Requirement 1: Email notification service", checked: true },
    { id: "mi-2", label: "Requirement 2: Activity logs & audit trail", checked: true },
  ]);

  // Modals
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [autoGenerateQA, setAutoGenerateQA] = useState(true);
  const [strictQuoteCheck, setStrictQuoteCheck] = useState(true);

  const clearScheduledTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const runAnalysisPass = () => {
    clearScheduledTimers();
    setIsAnalyzing(true);
    setLoadedSections({ confirmed: false, unclear: false, missing: false });

    const t1 = window.setTimeout(() => {
      setLoadedSections((prev) => ({ ...prev, confirmed: true }));
    }, 650);

    const t2 = window.setTimeout(() => {
      setLoadedSections((prev) => ({ ...prev, unclear: true }));
    }, 1250);

    const t3 = window.setTimeout(() => {
      setLoadedSections((prev) => ({ ...prev, missing: true }));
      setIsAnalyzing(false);
    }, 1850);

    timersRef.current = [t1, t2, t3];
  };

  useEffect(() => {
    runAnalysisPass();
    return () => clearScheduledTimers();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed || isAddingFollowUp) return;

    const userMsg: ChatMessage = {
      id: `m-${Date.now()}`,
      role: "prompt",
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setIsAnalyzing(true);
    setIsAddingFollowUp(true);

    const followUpTimer = window.setTimeout(() => {
      setConfirmed((prev) => [
        ...prev,
        {
          id: `c-${Date.now()}`,
          label: `Feature ${prev.length + 1}: ${trimmed}`,
          checked: true,
        },
      ]);

      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now() + 1}`,
          role: "response",
          text: "Added to the functionality list. Review the updated requirements on the right.",
        },
      ]);

      setIsAddingFollowUp(false);
      setIsAnalyzing(false);
    }, 950);

    timersRef.current.push(followUpTimer);
  };

  const handleGenerateQA = () => {
    navigate("/qa", {
      state: {
        briefId,
        projectName,
        portalToken: "demo-token-123",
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
    ghostWidths: string[],
    showFollowUpGhost = false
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
              <GhostItemRow key={`${sectionKey}-ghost-${idx}`} widthClass={w} />
            ))
          ) : (
            <>
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start gap-2.5 rounded-lg px-2 py-1.5 text-sm text-[#c8d6e8] transition hover:bg-[#192840]/60 hover:text-white"
                >
                  <Check className="mt-0.5 h-4 w-4 shrink-0 stroke-[2.5] text-[#6d98cf]" />
                  <span className="leading-snug">{item.label}</span>
                </div>
              ))}
              {showFollowUpGhost && <GhostItemRow widthClass="w-3/4" />}
            </>
          )}
        </div>
      </div>
    );
  };

  const renderRequirementsPanel = () => (
    <div className="space-y-7">
      {renderSection(
        "Confirmed Functionality / Features",
        "confirmed",
        confirmed,
        ["w-4/5", "w-3/4", "w-2/3"],
        isAddingFollowUp
      )}
      {renderSection(
        "Unclear Requirements",
        "unclear",
        unclear,
        ["w-3/4", "w-2/3"]
      )}
      {renderSection(
        "Missing Requirements",
        "missing",
        missing,
        ["w-4/5", "w-3/5"]
      )}
    </div>
  );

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

      {/* Main Split-Screen Body (Desktop) / Stacked Body (Mobile) */}
      <div className="flex flex-1 flex-col overflow-hidden md:flex-row">
        {/* LEFT PANE (Desktop Chat Thread) */}
        <section className="hidden w-1/2 flex-col border-r border-[#24354f] bg-gradient-to-b from-[#172438] via-[#131e30] to-[#101929] md:flex">
          {/* Brand Top Bar */}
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

          {/* Chat Thread Label */}
          <div className="border-b border-[#24354f]/60 bg-[#101929]/35 py-2 text-center text-xs font-medium tracking-wide text-[#7f95b5]">
            Chat Thread
          </div>

          {/* Messages */}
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

          {/* Desktop Chat Input */}
          <form onSubmit={handleSendMessage} className="px-6 pt-2 pb-5">
            <div className="flex items-center gap-2 rounded-xl border border-[#2d405e] bg-[#101a2a]/90 px-4 py-2.5 shadow-inner transition-all focus-within:border-[#4b6e9b] focus-within:bg-[#132033] focus-within:ring-1 focus-within:ring-[#4b6e9b]/40">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Text box: Ask a question or add details..."
                className="flex-1 bg-transparent text-sm text-slate-100 placeholder-[#7187a6] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!inputText.trim() || isAddingFollowUp}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#8fa4c2] transition-all hover:bg-[#3d5a80] hover:text-white hover:shadow-[0_0_12px_rgba(75,110,155,0.55)] disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:shadow-none"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </form>
        </section>

        {/* RIGHT PANE (Live Analysis Panel on Desktop, Stacked Top on Mobile) */}
        <section className="flex flex-1 flex-col overflow-hidden bg-[radial-gradient(ellipse_at_top,_#132036_0%,_#0c1421_55%,_#09101b_100%)] md:w-1/2">
          {/* Analyzing Header */}
          <div className="px-7 pt-5">
            <div className="flex items-center justify-between border-b border-[#24354f] pb-4">
              <h2 className="text-xl font-semibold tracking-tight text-white">
                {isAnalyzing ? "Analyzing..." : "Analysis Ready"}
              </h2>
              <button
                type="button"
                onClick={runAnalysisPass}
                title="Re-analyze brief"
                className="rounded-lg p-1.5 text-[#8fa4c2] transition-all hover:bg-[#1e2f49] hover:text-white hover:shadow-[0_0_12px_rgba(75,110,155,0.4)]"
              >
                <RefreshCw
                  className={`h-5 w-5 ${isAnalyzing ? "animate-spin" : ""}`}
                />
              </button>
            </div>
          </div>

          {/* Scrollable Requirements with Ghost Loading */}
          <div className="flex-1 overflow-y-auto px-7 py-6">
            {renderRequirementsPanel()}
          </div>

          {/* Generate Q&A Action Button */}
          <div className="px-7 pt-2 pb-5">
            <button
              type="button"
              onClick={handleGenerateQA}
              disabled={isAnalyzing}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#5274a3]/50 bg-gradient-to-b from-[#456691] to-[#324d70] px-5 py-3 text-sm font-semibold text-white shadow-[0_6px_22px_rgba(8,15,28,0.55)] transition-all hover:from-[#5075a6] hover:to-[#3a5982] hover:shadow-[0_0_20px_rgba(75,110,155,0.5)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                className={`h-4 w-4 ${isAnalyzing ? "animate-spin" : ""}`}
              />
              {isAnalyzing ? "Finding Requirements..." : "Generate Q&A"}
            </button>
          </div>

          {/* Mobile Chat Dock (Visible on Mobile only) */}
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
                disabled={!inputText.trim() || isAddingFollowUp}
                className="text-[#8fa4c2] hover:text-white disabled:opacity-35"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </section>
      </div>

      {/* Desktop Bottom Footer Bar (Settings left, Account right) */}
      <footer className="hidden items-center justify-between border-t border-[#24354f]/80 bg-gradient-to-r from-[#121c2d] via-[#131e30] to-[#121c2d] px-6 py-3 text-sm text-[#b9c8dc] md:flex">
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