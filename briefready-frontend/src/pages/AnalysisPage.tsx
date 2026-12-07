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
  projectName?: string;
  prompt?: string;
}

const DEFAULT_PROMPT =
  "Build a client portal with secure login and document upload";

function CustomCheckbox({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onChange}
      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${
        checked
          ? "border-navy-accent-hover bg-navy-accent text-white"
          : "border-slate-500 bg-transparent hover:border-slate-300"
      }`}
    >
      {checked && <Check className="h-3 w-3 stroke-[3]" />}
    </button>
  );
}

export default function AnalysisPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as LocationState | null) ?? {};

  const initialPrompt = state.prompt?.trim() || DEFAULT_PROMPT;
  const projectName = state.projectName || "Project 1";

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
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Live Analysis Panel state
  const [confirmed, setConfirmed] = useState<RequirementItem[]>([
    { id: "c-1", label: "Feature 1: User Authentication & Login", checked: true },
    { id: "c-2", label: "Feature 2: Document Upload & Storage", checked: true },
    { id: "c-3", label: "Feature 3: Client Portal Dashboard", checked: true },
  ]);

  const [unclear, setUnclear] = useState<RequirementItem[]>([
    { id: "u-1", label: "Requirement 1: Document file size limits?", checked: false },
    { id: "u-2", label: "Requirement 2: Admin approval workflow?", checked: false },
  ]);

  const [missing, setMissing] = useState<RequirementItem[]>([
    { id: "mi-1", label: "Requirement 1: Email notification service", checked: false },
    { id: "mi-2", label: "Requirement 2: Activity logs & audit trail", checked: false },
  ]);

  // Modals
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [autoGenerateQA, setAutoGenerateQA] = useState(true);
  const [strictQuoteCheck, setStrictQuoteCheck] = useState(true);

  // Brief initial analysis pulse
  useEffect(() => {
    const timer = setTimeout(() => setIsAnalyzing(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const runReanalyze = () => {
    setIsAnalyzing(true);
    setTimeout(() => setIsAnalyzing(false), 900);
  };

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `m-${Date.now()}`,
      role: "prompt",
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setIsAnalyzing(true);

    setTimeout(() => {
      // Add follow-up detail into Confirmed Functionality
      setConfirmed((prev) => [
        ...prev,
        {
          id: `c-${Date.now()}`,
          label: `Feature ${prev.length + 1}: ${trimmed}`,
          checked: true,
        },
      ]);

      // Auto-check matching missing/unclear items if mentioned
      const lower = trimmed.toLowerCase();
      if (lower.includes("email") || lower.includes("notification")) {
        setMissing((prev) =>
          prev.map((item) =>
            item.id === "mi-1" ? { ...item, checked: true } : item
          )
        );
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now() + 1}`,
          role: "response",
          text: "Added to the functionality list. Review the updated requirements on the right.",
        },
      ]);
      setIsAnalyzing(false);
    }, 800);
  };

  const toggleItem = (
    setter: React.Dispatch<React.SetStateAction<RequirementItem[]>>,
    id: string
  ) => {
    setter((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      )
    );
  };

  const toggleGroup = (
    items: RequirementItem[],
    setter: React.Dispatch<React.SetStateAction<RequirementItem[]>>
  ) => {
    const allChecked = items.every((item) => item.checked);
    setter((prev) => prev.map((item) => ({ ...item, checked: !allChecked })));
  };

  const handleGenerateQA = () => {
    navigate("/qa", {
      state: {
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

  const renderRequirementsPanel = () => (
    <div className="space-y-6">
      {/* Confirmed Functionality / Features */}
      <div>
        <div className="mb-3 flex items-center gap-2.5">
          <CustomCheckbox
            checked={confirmed.length > 0 && confirmed.every((i) => i.checked)}
            onChange={() => toggleGroup(confirmed, setConfirmed)}
          />
          <h3 className="text-sm font-semibold text-white">
            Confirmed Functionality / Features
          </h3>
        </div>
        <div className="space-y-2.5 pl-6">
          {confirmed.map((item) => (
            <label
              key={item.id}
              className="flex cursor-pointer items-start gap-2.5 text-sm text-slate-300 hover:text-white"
            >
              <CustomCheckbox
                checked={item.checked}
                onChange={() => toggleItem(setConfirmed, item.id)}
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Unclear Requirements */}
      <div>
        <div className="mb-3 flex items-center gap-2.5">
          <CustomCheckbox
            checked={unclear.length > 0 && unclear.every((i) => i.checked)}
            onChange={() => toggleGroup(unclear, setUnclear)}
          />
          <h3 className="text-sm font-semibold text-white">
            Unclear Requirements
          </h3>
        </div>
        <div className="space-y-2.5 pl-6">
          {unclear.map((item) => (
            <label
              key={item.id}
              className="flex cursor-pointer items-start gap-2.5 text-sm text-slate-300 hover:text-white"
            >
              <CustomCheckbox
                checked={item.checked}
                onChange={() => toggleItem(setUnclear, item.id)}
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Missing Requirements */}
      <div>
        <div className="mb-3 flex items-center gap-2.5">
          <CustomCheckbox
            checked={missing.length > 0 && missing.every((i) => i.checked)}
            onChange={() => toggleGroup(missing, setMissing)}
          />
          <h3 className="text-sm font-semibold text-white">
            Missing Requirements
          </h3>
        </div>
        <div className="space-y-2.5 pl-6">
          {missing.map((item) => (
            <label
              key={item.id}
              className="flex cursor-pointer items-start gap-2.5 text-sm text-slate-300 hover:text-white"
            >
              <CustomCheckbox
                checked={item.checked}
                onChange={() => toggleItem(setMissing, item.id)}
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-navy-bg text-slate-100">
      {/* Mobile Header */}
      <header className="flex items-center justify-between border-b border-navy-border bg-navy-sidebar px-4 py-3.5 md:hidden">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="rounded-md p-1 text-slate-300 hover:bg-navy-surface"
          aria-label="Back to projects"
        >
          <Menu className="h-5 w-5" />
        </button>
        <span className="text-base font-semibold text-white">Brief Lens</span>
        <button
          type="button"
          onClick={() => setAccountOpen(true)}
          className="rounded-md p-1 text-slate-300 hover:bg-navy-surface"
          aria-label="Account details"
        >
          <UserCircle2 className="h-5 w-5" />
        </button>
      </header>

      {/* Main Split-Screen Body (Desktop) / Stacked Body (Mobile) */}
      <div className="flex flex-1 flex-col overflow-hidden md:flex-row">
        {/* LEFT PANE (Desktop Chat Thread) */}
        <section className="hidden w-1/2 flex-col border-r border-navy-border bg-navy-sidebar md:flex">
          {/* Brand Top Bar */}
          <div className="flex items-center justify-between border-b border-navy-border px-6 py-4">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="flex items-center gap-2.5 text-lg font-semibold text-white hover:opacity-90"
            >
              <Aperture className="h-6 w-6 text-slate-300" />
              Brief Lens
            </button>
            <span className="text-xs text-slate-400">{projectName}</span>
          </div>

          {/* Chat Thread Label */}
          <div className="border-b border-navy-border/60 py-2.5 text-center text-xs font-medium tracking-wide text-slate-400">
            Chat Thread
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.role === "prompt" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[82%] rounded-xl border px-4 py-3 text-sm leading-relaxed ${
                    msg.role === "prompt"
                      ? "border-navy-border bg-navy-elevated text-slate-100"
                      : "border-navy-border/80 bg-navy-surface text-slate-200"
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
          <form
            onSubmit={handleSendMessage}
            className="border-t border-navy-border px-5 py-4"
          >
            <div className="flex items-center gap-2 rounded-xl border border-navy-border bg-navy-surface px-3.5 py-2.5 focus-within:border-slate-400">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Text box: Ask a question or add details..."
                className="flex-1 bg-transparent text-sm text-slate-100 placeholder-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!inputText.trim()}
                className="rounded-lg p-1.5 text-slate-300 transition hover:bg-navy-elevated hover:text-white disabled:opacity-40"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </form>
        </section>

        {/* RIGHT PANE (Live Analysis Panel on Desktop, Stacked Top on Mobile) */}
        <section className="flex flex-1 flex-col overflow-hidden bg-navy-bg md:w-1/2">
          {/* Analyzing Header */}
          <div className="flex items-center justify-between border-b border-navy-border px-6 py-4">
            <h2 className="text-lg font-semibold text-white">
              {isAnalyzing ? "Analyzing..." : "Analysis Ready"}
            </h2>
            <button
              type="button"
              onClick={runReanalyze}
              title="Re-analyze brief"
              className="rounded-lg p-1.5 text-slate-300 transition hover:bg-navy-surface hover:text-white"
            >
              <RefreshCw
                className={`h-5 w-5 ${isAnalyzing ? "animate-spin" : ""}`}
              />
            </button>
          </div>

          {/* Scrollable Checklists */}
          <div className="flex-1 overflow-y-auto px-6 py-6">
            {renderRequirementsPanel()}
          </div>

          {/* Generate Q&A Action Button */}
          <div className="border-t border-navy-border/60 px-6 py-4">
            <button
              type="button"
              onClick={handleGenerateQA}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-navy-accent px-5 py-3 text-sm font-semibold text-white shadow transition hover:bg-navy-accent-hover"
            >
              <RefreshCw className="h-4 w-4" />
              Generate Q&amp;A
            </button>
          </div>

          {/* Mobile Chat Dock (Visible on Mobile only) */}
          <div className="border-t border-navy-border bg-navy-sidebar px-4 py-3 md:hidden">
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
                        ? "border-navy-border bg-navy-elevated text-slate-100"
                        : "border-navy-border/70 bg-navy-surface text-slate-300"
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
              className="flex items-center gap-2 rounded-lg border border-navy-border bg-navy-surface px-3 py-2"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Text box"
                className="flex-1 bg-transparent text-xs text-slate-100 placeholder-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!inputText.trim()}
                className="text-slate-300 hover:text-white disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </section>
      </div>

      {/* Desktop Bottom Footer Bar (Settings left, Account right) */}
      <footer className="hidden items-center justify-between border-t border-navy-border bg-navy-sidebar px-6 py-3 text-sm text-slate-300 md:flex">
        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          className="flex items-center gap-2 rounded-md px-2 py-1 hover:bg-navy-surface hover:text-white"
        >
          <Settings className="h-4 w-4 text-slate-400" />
          Settings
        </button>
        <button
          type="button"
          onClick={() => setAccountOpen(true)}
          className="flex items-center gap-2 rounded-md px-2 py-1 hover:bg-navy-surface hover:text-white"
        >
          <UserCircle2 className="h-4 w-4 text-slate-400" />
          Account
        </button>
      </footer>

      {/* Settings Modal */}
      {settingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-sm rounded-xl border border-navy-border bg-navy-sidebar p-6 shadow-2xl">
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
                  className="h-4 w-4 accent-navy-accent"
                />
              </label>
              <label className="flex items-center justify-between">
                <span className="text-slate-300">Strict quote verification</span>
                <input
                  type="checkbox"
                  checked={strictQuoteCheck}
                  onChange={(e) => setStrictQuoteCheck(e.target.checked)}
                  className="h-4 w-4 accent-navy-accent"
                />
              </label>
            </div>
            <button
              type="button"
              onClick={() => setSettingsOpen(false)}
              className="mt-6 w-full rounded-lg bg-navy-accent py-2 text-sm font-medium text-white hover:bg-navy-accent-hover"
            >
              Save Preferences
            </button>
          </div>
        </div>
      )}

      {/* Account Modal */}
      {accountOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-sm rounded-xl border border-navy-border bg-navy-sidebar p-6 shadow-2xl">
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
            <div className="mb-5 flex items-center gap-3 rounded-lg border border-navy-border bg-navy-surface p-3">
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
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-500/40 bg-red-500/10 py-2 text-sm font-medium text-red-300 hover:bg-red-500/20"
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