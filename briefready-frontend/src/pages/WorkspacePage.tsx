import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Aperture,
  CornerDownLeft,
  FileText,
  LogOut,
  Menu,
  Search,
  Settings,
  UserCircle2,
  X,
} from "lucide-react";

interface SavedProject {
  id: string;
  name: string;
  prompt: string;
}

const INITIAL_PROJECTS: SavedProject[] = [
  {
    id: "proj-1",
    name: "Project 1",
    prompt:
      "Build a client portal with secure login, document upload, and admin approval workflow.",
  },
  {
    id: "proj-2",
    name: "Project 2",
    prompt:
      "We need a fast e-commerce app by next month integrated with our existing ERP around $15k.",
  },
  {
    id: "proj-3",
    name: "Project 3",
    prompt:
      "Create an internal HR onboarding dashboard with automated email reminders.",
  },
];

export default function WorkspacePage() {
  const navigate = useNavigate();

  const storedUser = localStorage.getItem("brieflens_user");
  const user = storedUser
    ? JSON.parse(storedUser)
    : { name: "Demo User", email: "demo@brieflens.com" };

  const [projects, setProjects] = useState<SavedProject[]>(INITIAL_PROJECTS);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
    "proj-1"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [prompt, setPrompt] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Modals
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [autoGenerateQA, setAutoGenerateQA] = useState(true);
  const [strictQuoteCheck, setStrictQuoteCheck] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const filteredProjects = projects.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelectProject = (project: SavedProject) => {
    setSelectedProjectId(project.id);
    setPrompt(project.prompt);
    setMobileMenuOpen(false);
    setStatusMessage(`Loaded ${project.name}`);
  };

  const handleSubmitPrompt = () => {
    const trimmed = prompt.trim();
    if (!trimmed) return;

    const newProject: SavedProject = {
      id: `proj-${Date.now()}`,
      name: `Project ${projects.length + 1}`,
      prompt: trimmed,
    };

    setProjects((prev) => [newProject, ...prev]);
    setSelectedProjectId(newProject.id);

    navigate("/analyze", {
      state: { projectName: newProject.name, prompt: trimmed },
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmitPrompt();
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("brieflens_user");
    navigate("/login");
  };

  return (
    <div className="flex h-screen overflow-hidden bg-navy-bg text-slate-100">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
        />
      )}

      {/* Left Sidebar (Desktop fixed, Mobile slide-out drawer) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-navy-border bg-navy-sidebar transition-transform duration-200 md:static md:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between px-5 py-5">
          <button
            type="button"
            onClick={() => {
              setSelectedProjectId(null);
              setPrompt("");
              setStatusMessage(null);
            }}
            className="flex items-center gap-2.5 text-lg font-semibold text-white"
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

        {/* Search Project */}
        <div className="px-4 pb-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Project"
              className="w-full rounded-lg border border-navy-border bg-navy-surface py-2 pl-9 pr-3 text-sm text-slate-200 placeholder-slate-400 focus:border-slate-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Project History List */}
        <div className="flex-1 overflow-y-auto px-3">
          <p className="px-2 pb-2 text-xs font-medium text-slate-400">
            Project History
          </p>
          <div className="space-y-1">
            {filteredProjects.length === 0 ? (
              <p className="px-2 py-2 text-xs text-slate-500">
                No matching projects
              </p>
            ) : (
              filteredProjects.map((project) => {
                const isSelected = project.id === selectedProjectId;
                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => handleSelectProject(project)}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm transition ${
                      isSelected
                        ? "bg-navy-elevated font-medium text-white"
                        : "text-slate-300 hover:bg-navy-surface"
                    }`}
                  >
                    <FileText className="h-4 w-4 shrink-0 text-slate-400" />
                    <span className="truncate">{project.name}</span>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Sidebar Footer: Settings & Account */}
        <div className="flex items-center justify-between border-t border-navy-border px-4 py-3.5 text-sm text-slate-300">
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
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col">
        {/* Mobile Top Bar */}
        <header className="flex items-center justify-between border-b border-navy-border bg-navy-sidebar px-4 py-3.5 md:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="rounded-md p-1 text-slate-300 hover:bg-navy-surface"
            aria-label="Open project history"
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

        {/* Centered Hero & Project Input Box */}
        <main className="flex flex-1 flex-col items-center justify-center px-5 pb-12">
          <div className="w-full max-w-xl space-y-6">
            <h1 className="text-center text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Welcome to Brief Lens
            </h1>

            {/* Project Input Box */}
            <div className="rounded-xl border border-navy-border bg-navy-surface p-4 shadow-lg focus-within:border-slate-400">
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Describe your project
              </label>
              <textarea
                rows={4}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Text prompt. e.g. describe your project"
                className="w-full resize-none bg-transparent text-sm text-slate-100 placeholder-slate-400 focus:outline-none"
              />
              <div className="mt-2 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  Press Enter to analyze
                </span>
                <button
                  type="button"
                  onClick={handleSubmitPrompt}
                  disabled={!prompt.trim()}
                  title="Submit project description"
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-elevated text-slate-200 transition hover:bg-navy-accent disabled:opacity-40"
                >
                  <CornerDownLeft className="h-4 w-4" />
                </button>
              </div>
            </div>

            {statusMessage && (
              <p className="text-center text-xs text-slate-400">
                {statusMessage}
              </p>
            )}
          </div>
        </main>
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