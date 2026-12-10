import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Aperture,
  CornerDownLeft,
  FileCheck2,
  FileText,
  LogOut,
  Menu,
  Search,
  Settings,
  UserCircle2,
  X,
} from "lucide-react";
import { clearDemoSession, getDemoUser } from "../services/demoSession";

interface ActiveProject {
  id: string;
  briefId: string;
  name: string;
  prompt: string;
}

const STORAGE_KEY = "brieflens_active_project";
const LEGACY_STORAGE_KEY = "brieflens_projects";

const DEFAULT_PROJECT: ActiveProject = {
  id: "proj-active-1",
  briefId: "demo-brief-1",
  name: "Active Project",
  prompt: "",
};

function loadActiveProject(): ActiveProject {
  try {
    localStorage.removeItem(LEGACY_STORAGE_KEY);
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && parsed.id) {
        return parsed as ActiveProject;
      }
    }
  } catch {
    // Fall back to default active project
  }
  return DEFAULT_PROJECT;
}

export default function WorkspacePage() {
  const navigate = useNavigate();
  const user = getDemoUser();

  const [activeProject, setActiveProject] =
    useState<ActiveProject>(loadActiveProject);
  const [searchQuery, setSearchQuery] = useState("");
  const [prompt, setPrompt] = useState(() => loadActiveProject().prompt);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Modals
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [autoGenerateQA, setAutoGenerateQA] = useState(true);
  const [strictQuoteCheck, setStrictQuoteCheck] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const matchesSearch =
    !searchQuery.trim() ||
    activeProject.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    activeProject.prompt.toLowerCase().includes(searchQuery.toLowerCase());

  const handleSelectProject = () => {
    setPrompt(activeProject.prompt);
    setMobileMenuOpen(false);
    setStatusMessage(`Loaded ${activeProject.name}`);
  };

  const handleViewClientDetails = () => {
    setMobileMenuOpen(false);
    navigate(`/verified/${activeProject.briefId}`, {
      state: { projectName: activeProject.name },
    });
  };

  const handleSubmitPrompt = () => {
    const trimmed = prompt.trim();
    if (!trimmed) return;

    const updatedProject: ActiveProject = {
      ...activeProject,
      prompt: trimmed,
    };

    setActiveProject(updatedProject);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedProject));

    navigate("/analyze", {
      state: {
        projectId: updatedProject.id,
        briefId: updatedProject.briefId,
        projectName: updatedProject.name,
        project_description: trimmed,
        prompt: trimmed,
      },
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmitPrompt();
    }
  };

  const handleLogout = () => {
    clearDemoSession();
    navigate("/login");
  };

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
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-[#24354f] bg-gradient-to-b from-[#172438] via-[#141f31] to-[#111b2b] transition-transform duration-200 md:static md:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-[#24354f]/80 px-5 py-4">
          <button
            type="button"
            onClick={() => {
              setPrompt("");
              setStatusMessage(null);
            }}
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

        {/* Search Project */}
        <div className="px-4 pt-5 pb-4">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#7c92b0]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Project"
              className="w-full rounded-lg border border-[#2d405e] bg-[#111b2a]/90 py-2 pr-3 pl-9 text-sm text-slate-200 placeholder-[#7c92b0] shadow-inner transition focus:border-[#4b6e9b] focus:bg-[#142033] focus:ring-1 focus:ring-[#4b6e9b]/40 focus:outline-none"
            />
          </div>
        </div>

        {/* Single Active Project */}
        <div className="flex-1 overflow-y-auto px-3">
          <p className="px-2 pb-2.5 text-xs font-medium tracking-wide text-[#8fa4c2]">
            Current Project
          </p>
          <div className="space-y-1.5">
            {!matchesSearch ? (
              <p className="px-2 py-2 text-xs text-slate-500">
                No matching project
              </p>
            ) : (
              <div className="group flex items-center gap-1 rounded-lg border border-[#47648d]/50 bg-gradient-to-r from-[#364e70] via-[#2c4160] to-[#23354f] pr-1.5 text-white shadow-[0_2px_12px_rgba(12,20,33,0.45)] transition-all duration-200">
                <button
                  type="button"
                  onClick={handleSelectProject}
                  className="flex min-w-0 flex-1 items-center gap-2.5 px-3 py-2.5 text-left text-sm"
                >
                  <FileText className="h-4 w-4 shrink-0 text-slate-100" />
                  <span className="truncate font-medium text-white">
                    {activeProject.name}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleViewClientDetails}
                  title={`View verified brief for ${activeProject.name}`}
                  aria-label={`View verified brief for ${activeProject.name}`}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-200/80 opacity-85 transition-all duration-200 hover:bg-[#4b6e9b] hover:text-white hover:opacity-100 hover:shadow-[0_0_12px_rgba(96,138,194,0.65)]"
                >
                  <FileCheck2 className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Footer: Settings & Account */}
        <div className="flex items-center justify-between border-t border-[#24354f]/80 px-4 py-3.5 text-sm text-[#b9c8dc]">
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
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col bg-[radial-gradient(ellipse_at_top,_#132036_0%,_#0c1421_55%,_#09101b_100%)]">
        {/* Mobile Top Bar */}
        <header className="flex items-center justify-between border-b border-[#24354f] bg-[#141f31] px-4 py-3.5 md:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="rounded-md p-1 text-slate-300 hover:bg-[#1e2e47]"
            aria-label="Open project menu"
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

        {/* Centered Hero & Project Input Box */}
        <main className="flex flex-1 flex-col items-center justify-center px-5 pb-14">
          <div className="w-full max-w-xl space-y-6">
            <h1 className="text-center text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Welcome to Brief Lens
            </h1>

            <div className="rounded-xl border border-[#324766] bg-gradient-to-b from-[#1b2940] to-[#152134] p-5 shadow-[0_14px_38px_rgba(4,9,18,0.55)] transition-all focus-within:border-[#4b6e9b] focus-within:shadow-[0_0_0_1px_rgba(75,110,155,0.35),0_14px_38px_rgba(4,9,18,0.65)]">
              <label className="mb-3 block text-sm font-medium text-[#8ea4c2]">
                Describe your project
              </label>
              <textarea
                rows={3}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Text prompt. e.g. describe your project"
                className="w-full resize-none bg-transparent text-sm leading-relaxed text-slate-100 placeholder-[#6e84a3] focus:outline-none"
              />
              <div className="mt-3 flex items-center justify-between pt-1">
                <span className="text-xs text-[#607696]">
                  Press Enter to analyze
                </span>
                <button
                  type="button"
                  onClick={handleSubmitPrompt}
                  disabled={!prompt.trim()}
                  title="Submit project description"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#8fa4c2] transition-all hover:bg-[#3d5a80] hover:text-white hover:shadow-[0_0_12px_rgba(75,110,155,0.55)] disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:shadow-none"
                >
                  <CornerDownLeft className="h-4 w-4" />
                </button>
              </div>
            </div>

            {statusMessage && (
              <p className="text-center text-xs text-[#7c92b0]">
                {statusMessage}
              </p>
            )}
          </div>
        </main>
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
                <span className="text-slate-300">
                  Auto-suggest Q&amp;A links
                </span>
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