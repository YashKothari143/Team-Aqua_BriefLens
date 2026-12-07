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

interface RequirementItem {
  id: string;
  label: string;
  checked: boolean;
}

interface QALocationState {
  projectName?: string;
  portalToken?: string;
  confirmed?: RequirementItem[];
  unclear?: RequirementItem[];
  missing?: RequirementItem[];
}

const FALLBACK_CONFIRMED: RequirementItem[] = [
  { id: "c-1", label: "Requirement 1: User Authentication & Login", checked: true },
  { id: "c-2", label: "Requirement 2: Document Upload & Storage", checked: true },
];

const FALLBACK_MISSING: RequirementItem[] = [
  { id: "mi-1", label: "Requirement 1: Email notification service", checked: true },
  { id: "mi-2", label: "Requirement 2: Activity logs & audit trail", checked: true },
  { id: "mi-3", label: "Requirement 3: Role-based permissions", checked: true },
];

const FALLBACK_UNCLEAR: RequirementItem[] = [
  { id: "u-1", label: "Requirement 1: Document file size limits?", checked: true },
  { id: "u-2", label: "Requirement 2: Admin approval workflow?", checked: true },
];

export default function QAGeneratedPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as QALocationState | null) ?? {};

  const projectName = state.projectName || "Project 1";
  const portalToken = state.portalToken || "demo-token-123";
  const knownReqs = state.confirmed?.length ? state.confirmed : FALLBACK_CONFIRMED;
  const missingReqs = state.missing?.length ? state.missing : FALLBACK_MISSING;
  const unclearReqs = state.unclear?.length ? state.unclear : FALLBACK_UNCLEAR;

  const qaUrl = `${window.location.origin}/portal/${portalToken}`;

  const storedUser = localStorage.getItem("brieflens_user");
  const user = storedUser
    ? JSON.parse(storedUser)
    : { name: "Demo User", email: "demo@brieflens.com" };

  const [isGenerating, setIsGenerating] = useState(true);
  const [copied, setCopied] = useState(false);
  const [nextPrompt, setNextPrompt] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Modals
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [autoGenerateQA, setAutoGenerateQA] = useState(true);
  const [strictQuoteCheck, setStrictQuoteCheck] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsGenerating(false), 1600);
    return () => clearTimeout(timer);
  }, []);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(qaUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleNextPromptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nextPrompt.trim();
    if (!trimmed) return;
    navigate("/analyze", {
      state: { projectName, prompt: trimmed },
    });
  };

  const handleLogout = () => {
    localStorage.removeItem("brieflens_user");
    navigate("/login");
  };

  const renderRequirementGroup = (title: string, items: RequirementItem[]) => (
    <div>
      <h3 className="mb-2.5 text-xs font-semibold tracking-wide text-slate-300">
        {title}
      </h3>
      <ul className="space-y-2">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex items-start gap-2.5 text-xs text-slate-300"
          >
            <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded bg-navy-accent text-white">
              <Check className="h-3 w-3 stroke-[3]" />
            </span>
            <span className="leading-snug">{item.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-navy-bg text-slate-100">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
        />
      )}

      {/* Left Sidebar: Requirements Summary */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-navy-border bg-navy-sidebar transition-transform duration-200 md:static md:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-navy-border px-5 py-4">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="flex items-center gap-2.5 text-lg font-semibold text-white hover:opacity-90"
          >
            <Aperture className="h-6 w-6 text-slate-300" />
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

        {/* Done Status Pill */}
        <div className="px-4 pt-4 pb-2">
          <button
            type="button"
            onClick={() =>
              navigate("/response", {
                state: {
                  projectName,
                  confirmed: knownReqs,
                  unclear: unclearReqs,
                  missing: missingReqs,
                },
              })
            }
            title="View User Response"
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-navy-border bg-navy-elevated py-2 text-sm font-medium text-white transition hover:bg-navy-accent"
          >
            <CheckCircle2 className="h-4 w-4 text-slate-200" />
            Done
          </button>
        </div>

        {/* Scrollable Requirements Summary */}
        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4">
          {renderRequirementGroup("Known Requirements", knownReqs)}
          {renderRequirementGroup("Missing Requirements", missingReqs)}
          {renderRequirementGroup("Unclear Requirements", unclearReqs)}
        </div>

        {/* Sidebar Footer: Settings */}
        <div className="border-t border-navy-border px-4 py-3.5 text-sm text-slate-300">
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="flex items-center gap-2 rounded-md px-2 py-1 hover:bg-navy-surface hover:text-white"
          >
            <Settings className="h-4 w-4 text-slate-400" />
            Settings
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Desktop Top Bar (Account on right) */}
        <header className="hidden items-center justify-end border-b border-navy-border bg-navy-sidebar/60 px-6 py-3.5 md:flex">
          <button
            type="button"
            onClick={() => setAccountOpen(true)}
            className="flex items-center gap-2 rounded-md px-2.5 py-1 text-sm text-slate-300 hover:bg-navy-surface hover:text-white"
          >
            <UserCircle2 className="h-4 w-4 text-slate-400" />
            Account
          </button>
        </header>

        {/* Mobile Top Bar */}
        <header className="flex items-center justify-between border-b border-navy-border bg-navy-sidebar px-4 py-3.5 md:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="rounded-md p-1 text-slate-300 hover:bg-navy-surface"
            aria-label="Open requirements summary"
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

        {/* Center Section: Thanks + Q&A Link Card */}
        <main className="flex flex-1 flex-col items-center justify-center px-5 py-8">
          <div className="w-full max-w-md space-y-6">
            <h1 className="text-center text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Thanks for using Brief Lens
            </h1>

            {/* Q&A Generation & Link Card */}
            <div className="overflow-hidden rounded-2xl border border-navy-border bg-navy-surface shadow-xl">
              {/* Top Half: Status */}
              <div className="flex flex-col items-center justify-center border-b border-navy-border px-6 py-7 text-center">
                {isGenerating ? (
                  <>
                    <Loader2 className="mb-3 h-9 w-9 animate-spin text-slate-300" />
                    <h2 className="text-base font-semibold text-white">
                      Generating Q&amp;A
                    </h2>
                    <p className="mt-1 text-xs text-slate-400">
                      Processing clarifying questions...
                    </p>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="mb-3 h-9 w-9 text-teal-400" />
                    <h2 className="text-base font-semibold text-white">
                      Q&amp;A Ready
                    </h2>
                    <p className="mt-1 text-xs text-slate-400">
                      Share the link below with your client to collect answers.
                    </p>
                  </>
                )}
              </div>

              {/* Bottom Half: Shareable Link */}
              <div className="flex flex-col items-center justify-center px-6 py-6 text-center">
                <span className="text-sm font-semibold text-white">
                  Link for Q&amp;A
                </span>
                <div className="mt-2 flex items-center gap-2 rounded-lg border border-navy-border bg-navy-bg/60 px-3 py-2">
                  <button
                    type="button"
                    onClick={() => navigate(`/portal/${portalToken}`)}
                    className="max-w-[230px] truncate text-xs text-slate-300 hover:text-white hover:underline sm:max-w-[280px]"
                    title="Open Client Q&A Portal"
                  >
                    {qaUrl}
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    title="Copy Q&A link"
                    className="rounded p-1 text-slate-400 transition hover:bg-navy-elevated hover:text-white"
                  >
                    {copied ? (
                      <Check className="h-4 w-4 text-teal-400" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/portal/${portalToken}`)}
                    title="Open Q&A link"
                    className="rounded p-1 text-slate-400 transition hover:bg-navy-elevated hover:text-white"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </button>
                </div>
                {copied && (
                  <span className="mt-2 text-xs text-teal-400">
                    Link copied to clipboard!
                  </span>
                )}
              </div>
            </div>
          </div>
        </main>

        {/* Bottom Bar: Text box for Next Prompt */}
        <form
          onSubmit={handleNextPromptSubmit}
          className="border-t border-navy-border bg-navy-sidebar/60 px-5 py-4"
        >
          <div className="mx-auto flex max-w-2xl items-center gap-2 rounded-xl border border-navy-border bg-navy-surface px-4 py-2.5 focus-within:border-slate-400">
            <input
              type="text"
              value={nextPrompt}
              onChange={(e) => setNextPrompt(e.target.value)}
              placeholder="Text box for Next Prompt"
              className="flex-1 bg-transparent text-sm text-slate-100 placeholder-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!nextPrompt.trim()}
              className="rounded-lg p-1.5 text-slate-300 transition hover:bg-navy-elevated hover:text-white disabled:opacity-40"
              aria-label="Send next prompt"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>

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