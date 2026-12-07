import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Aperture,
  Check,
  Copy,
  Download,
  FileText,
  LogOut,
  Menu,
  MessageSquare,
  Printer,
  Search,
  Send,
  Settings,
  UserCircle2,
  X,
} from "lucide-react";

interface FeatureItem {
  id: string;
  label: string;
  checked: boolean;
}

interface ProjectResponseData {
  id: string;
  name: string;
  confirmed: FeatureItem[];
  unsure: FeatureItem[];
}

interface ResponseLocationState {
  projectName?: string;
  confirmed?: FeatureItem[];
  unclear?: FeatureItem[];
  missing?: FeatureItem[];
}

const INITIAL_PROJECTS: ProjectResponseData[] = [
  {
    id: "proj-1",
    name: "Project 1",
    confirmed: [
      { id: "c-1", label: "Functionality 1: User Authentication & Login", checked: true },
      { id: "c-2", label: "Functionality 2: Document Upload & Storage (25MB limit)", checked: true },
      { id: "c-3", label: "Functionality 3: Client Portal Dashboard", checked: true },
    ],
    unsure: [
      { id: "u-1", label: "Function 1: Admin multi-step approval workflow", checked: false },
      { id: "u-2", label: "Function 2: Automated email notifications", checked: false },
      { id: "u-3", label: "Function 3: Activity logs & audit trail export", checked: false },
    ],
  },
  {
    id: "proj-2",
    name: "Project 2",
    confirmed: [
      { id: "p2-c1", label: "Functionality 1: Mobile Product Catalog & Cart", checked: true },
      { id: "p2-c2", label: "Functionality 2: Phased MVP Launch in 6 Weeks", checked: true },
      { id: "p2-c3", label: "Functionality 3: Strict $15k Budget Cap", checked: true },
    ],
    unsure: [
      { id: "p2-u1", label: "Function 1: SAP vs NetSuite ERP Middleware", checked: false },
      { id: "p2-u2", label: "Function 2: Push Notification Engine", checked: false },
    ],
  },
  {
    id: "proj-3",
    name: "Project 3",
    confirmed: [
      { id: "p3-c1", label: "Functionality 1: Employee Onboarding Checklist", checked: true },
      { id: "p3-c2", label: "Functionality 2: Automated Email Reminders", checked: true },
    ],
    unsure: [
      { id: "p3-u1", label: "Function 1: Slack Integration", checked: false },
      { id: "p3-u2", label: "Function 2: Payroll System Sync", checked: false },
    ],
  },
];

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

export default function ResponsePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as ResponseLocationState | null) ?? {};

  const storedUser = localStorage.getItem("brieflens_user");
  const user = storedUser
    ? JSON.parse(storedUser)
    : { name: "Demo User", email: "demo@brieflens.com" };

  // Seed Project 1 with carried-over requirements if coming from Page 3
  const [projects, setProjects] = useState<ProjectResponseData[]>(() => {
    if (state.confirmed?.length || state.unclear?.length || state.missing?.length) {
      const mergedUnsure = [
        ...(state.unclear ?? []),
        ...(state.missing ?? []),
      ].map((item) => ({ ...item, checked: false }));

      return [
        {
          id: "proj-1",
          name: state.projectName || "Project 1",
          confirmed:
            state.confirmed?.length
              ? state.confirmed.map((item) => ({ ...item, checked: true }))
              : INITIAL_PROJECTS[0].confirmed,
          unsure: mergedUnsure.length ? mergedUnsure : INITIAL_PROJECTS[0].unsure,
        },
        ...INITIAL_PROJECTS.slice(1),
      ];
    }
    return INITIAL_PROJECTS;
  });

  const [selectedProjectId, setSelectedProjectId] = useState("proj-1");
  const [searchQuery, setSearchQuery] = useState("");
  const [followUpText, setFollowUpText] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Modals
  const [finalBriefOpen, setFinalBriefOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [autoGenerateQA, setAutoGenerateQA] = useState(true);
  const [strictQuoteCheck, setStrictQuoteCheck] = useState(true);

  const activeProject =
    projects.find((p) => p.id === selectedProjectId) ?? projects[0];

  const filteredProjects = projects.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleFeature = (listKey: "confirmed" | "unsure", featureId: string) => {
    setProjects((prev) =>
      prev.map((project) => {
        if (project.id !== activeProject.id) return project;
        return {
          ...project,
          [listKey]: project[listKey].map((item) =>
            item.id === featureId ? { ...item, checked: !item.checked } : item
          ),
        };
      })
    );
  };

  const handleFollowUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = followUpText.trim();
    if (!trimmed) return;

    setProjects((prev) =>
      prev.map((project) => {
        if (project.id !== activeProject.id) return project;
        return {
          ...project,
          confirmed: [
            ...project.confirmed,
            {
              id: `c-${Date.now()}`,
              label: `Functionality ${project.confirmed.length + 1}: ${trimmed}`,
              checked: true,
            },
          ],
        };
      })
    );
    setFollowUpText("");
  };

  const buildMarkdownBrief = () => {
    const confirmedItems = [
      ...activeProject.confirmed.filter((i) => i.checked),
      ...activeProject.unsure.filter((i) => i.checked),
    ];
    const openItems = [
      ...activeProject.confirmed.filter((i) => !i.checked),
      ...activeProject.unsure.filter((i) => !i.checked),
    ];

    return [
      `# ${activeProject.name} — Verified Final Brief`,
      `Generated by Brief Lens on ${new Date().toLocaleDateString()}`,
      "",
      "## Confirmed Functionality / Features",
      ...(confirmedItems.length
        ? confirmedItems.map((item) => `- [x] ${item.label}`)
        : ["- None selected"]),
      "",
      "## Unsure / Pending Items",
      ...(openItems.length
        ? openItems.map((item) => `- [ ] ${item.label}`)
        : ["- All items resolved!"]),
    ].join("\n");
  };

  const handleCopyMarkdown = () => {
    navigator.clipboard.writeText(buildMarkdownBrief());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadMarkdown = () => {
    const blob = new Blob([buildMarkdownBrief()], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeProject.name.toLowerCase().replace(/\s+/g, "-")}-final-brief.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportPDF = () => {
    const confirmedItems = [
      ...activeProject.confirmed.filter((i) => i.checked),
      ...activeProject.unsure.filter((i) => i.checked),
    ];
    const openItems = [
      ...activeProject.confirmed.filter((i) => !i.checked),
      ...activeProject.unsure.filter((i) => !i.checked),
    ];

    const printWindow = window.open("", "_blank", "width=800,height=650");
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>${activeProject.name} — Final Brief</title>
          <style>
            body { font-family: system-ui, -apple-system, sans-serif; padding: 40px; color: #0f172a; line-height: 1.6; }
            h1 { margin-bottom: 4px; color: #0c1421; }
            .meta { color: #64748b; font-size: 13px; margin-bottom: 28px; }
            h2 { font-size: 16px; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; margin-top: 24px; }
            ul { padding-left: 20px; }
            li { margin-bottom: 6px; font-size: 14px; }
          </style>
        </head>
        <body>
          <h1>${activeProject.name} — Final Brief</h1>
          <div class="meta">Verified via Brief Lens · ${new Date().toLocaleDateString()}</div>
          <h2>Confirmed Functionality / Features</h2>
          <ul>${
            confirmedItems.length
              ? confirmedItems.map((i) => `<li>&#10003; ${i.label}</li>`).join("")
              : "<li>None selected</li>"
          }</ul>
          <h2>Unsure / Pending Items</h2>
          <ul>${
            openItems.length
              ? openItems.map((i) => `<li>&#9744; ${i.label}</li>`).join("")
              : "<li>All items resolved</li>"
          }</ul>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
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

      {/* Left Sidebar: Search & Project History */}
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

        {/* Search Project */}
        <div className="px-4 py-4">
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
                const isSelected = project.id === activeProject.id;
                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => {
                      setSelectedProjectId(project.id);
                      setMobileMenuOpen(false);
                    }}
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
        {/* Desktop Top Bar */}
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

        {/* Center Card: Response from User */}
        <main className="flex flex-1 items-center justify-center overflow-y-auto px-5 py-8">
          <div className="w-full max-w-lg rounded-2xl border border-navy-border bg-navy-surface p-6 shadow-2xl sm:p-7">
            {/* Card Title */}
            <div className="mb-5 flex items-center gap-2.5">
              <MessageSquare className="h-5 w-5 text-slate-300" />
              <h1 className="text-lg font-semibold text-white sm:text-xl">
                Response from User
              </h1>
            </div>

            {/* Confirmed Functionality / Features */}
            <div className="mb-6">
              <h2 className="mb-3 text-xs font-medium tracking-wide text-slate-400">
                Confirmed Functionality / Features
              </h2>
              <div className="space-y-2.5">
                {activeProject.confirmed.map((item) => (
                  <label
                    key={item.id}
                    className="flex cursor-pointer items-start gap-2.5 text-sm text-slate-200 hover:text-white"
                  >
                    <CustomCheckbox
                      checked={item.checked}
                      onChange={() => toggleFeature("confirmed", item.id)}
                    />
                    <span>{item.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Unsure Functionality / Features */}
            <div className="mb-7">
              <h2 className="mb-3 text-xs font-medium tracking-wide text-slate-400">
                Unsure Functionality / Features
              </h2>
              <div className="space-y-2.5">
                {activeProject.unsure.map((item) => (
                  <label
                    key={item.id}
                    className="flex cursor-pointer items-start gap-2.5 text-sm text-slate-300 hover:text-white"
                  >
                    <CustomCheckbox
                      checked={item.checked}
                      onChange={() => toggleFeature("unsure", item.id)}
                    />
                    <span>{item.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Action Buttons: Desktop "Generate Final Brief" / Mobile "Generate PDF" */}
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setFinalBriefOpen(true)}
                className="hidden items-center gap-2 rounded-lg bg-navy-accent px-4 py-2.5 text-sm font-medium text-white shadow transition hover:bg-navy-accent-hover md:inline-flex"
              >
                <FileText className="h-4 w-4" />
                Generate Final Brief
              </button>

              <button
                type="button"
                onClick={handleExportPDF}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-navy-accent px-4 py-2.5 text-sm font-medium text-white shadow transition hover:bg-navy-accent-hover md:hidden"
              >
                <Download className="h-4 w-4" />
                Generate PDF
              </button>
            </div>
          </div>
        </main>

        {/* Bottom Follow-Up Text Box */}
        <form
          onSubmit={handleFollowUpSubmit}
          className="border-t border-navy-border bg-navy-sidebar/60 px-5 py-4"
        >
          <div className="mx-auto flex max-w-2xl items-center gap-2 rounded-xl border border-navy-border bg-navy-surface px-4 py-2.5 focus-within:border-slate-400">
            <input
              type="text"
              value={followUpText}
              onChange={(e) => setFollowUpText(e.target.value)}
              placeholder="Text box"
              className="flex-1 bg-transparent text-sm text-slate-100 placeholder-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!followUpText.trim()}
              className="rounded-lg p-1.5 text-slate-300 transition hover:bg-navy-elevated hover:text-white disabled:opacity-40"
              aria-label="Send follow-up edit"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>

      {/* Final Brief Modal (Preview + Copy + Download .md + Export PDF) */}
      {finalBriefOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
          <div className="flex max-h-[85vh] w-full max-w-xl flex-col rounded-2xl border border-navy-border bg-navy-sidebar p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-navy-border pb-3">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-slate-300" />
                <h2 className="text-base font-semibold text-white">
                  {activeProject.name} — Final Brief
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setFinalBriefOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <pre className="flex-1 overflow-y-auto whitespace-pre-wrap rounded-xl border border-navy-border bg-navy-bg p-4 font-mono text-xs leading-relaxed text-slate-200">
              {buildMarkdownBrief()}
            </pre>

            <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={handleCopyMarkdown}
                className="inline-flex items-center gap-1.5 rounded-lg border border-navy-border bg-navy-surface px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-navy-elevated"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-teal-400" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy Markdown
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleDownloadMarkdown}
                className="inline-flex items-center gap-1.5 rounded-lg border border-navy-border bg-navy-surface px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-navy-elevated"
              >
                <Download className="h-3.5 w-3.5" />
                Download .md
              </button>
              <button
                type="button"
                onClick={handleExportPDF}
                className="inline-flex items-center gap-1.5 rounded-lg bg-navy-accent px-4 py-2 text-xs font-semibold text-white hover:bg-navy-accent-hover"
              >
                <Printer className="h-3.5 w-3.5" />
                Generate PDF
              </button>
            </div>
          </div>
        </div>
      )}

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