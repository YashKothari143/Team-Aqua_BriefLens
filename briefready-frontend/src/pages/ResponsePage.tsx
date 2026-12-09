import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Aperture,
  Check,
  Copy,
  Download,
  FileCheck2,
  FileText,
  HelpCircle,
  Loader2,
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
import { getProjects } from "../services/api";

interface FeatureItem {
  id: string;
  label: string;
  checked: boolean;
}

interface ProjectResponseData {
  id: string;
  briefId: string;
  name: string;
  confirmed: FeatureItem[];
  unsure: FeatureItem[];
}

interface ResponseLocationState {
  briefId?: string;
  projectName?: string;
  confirmed?: FeatureItem[];
  unclear?: FeatureItem[];
  missing?: FeatureItem[];
}

const DEFAULT_PROJECTS: ProjectResponseData[] = [
  {
    id: "proj-1",
    briefId: "demo-brief-1",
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
    briefId: "demo-brief-2",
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
    briefId: "demo-brief-3",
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

function GhostFeatureRow({ widthClass }: { widthClass: string }) {
  return (
    <div className="flex items-center gap-3 px-2 py-2 animate-pulse">
      <div className="h-3.5 w-3.5 shrink-0 rounded-full bg-[#243754]" />
      <div className={`h-3.5 rounded-md bg-[#1e2f4a] ${widthClass}`} />
    </div>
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

  // Seed initial list with carried-over requirements if coming from Page 3
  const [projects, setProjects] = useState<ProjectResponseData[]>(() => {
    if (
      state.projectName ||
      state.confirmed?.length ||
      state.unclear?.length ||
      state.missing?.length
    ) {
      const mergedUnsure = [
        ...(state.unclear ?? []),
        ...(state.missing ?? []),
      ].map((item) => ({ ...item, checked: false }));

      return [
        {
          id: "proj-active",
          briefId: state.briefId || "demo-brief-1",
          name: state.projectName || "Project 1",
          confirmed: state.confirmed?.length
            ? state.confirmed.map((item) => ({ ...item, checked: true }))
            : DEFAULT_PROJECTS[0].confirmed,
          unsure: mergedUnsure.length
            ? mergedUnsure
            : DEFAULT_PROJECTS[0].unsure,
        },
        ...DEFAULT_PROJECTS.filter((p) => p.name !== state.projectName),
      ];
    }
    return DEFAULT_PROJECTS;
  });

  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    projects[0]?.id || "proj-1"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [followUpText, setFollowUpText] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Ghost loading states
  const [isLoadingResponse, setIsLoadingResponse] = useState(true);
  const [isAddingFollowUp, setIsAddingFollowUp] = useState(false);
  const timersRef = useRef<number[]>([]);

  // Modals
  const [finalBriefOpen, setFinalBriefOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [autoGenerateQA, setAutoGenerateQA] = useState(true);
  const [strictQuoteCheck, setStrictQuoteCheck] = useState(true);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const triggerResponseLoad = () => {
    clearTimers();
    setIsLoadingResponse(true);
    const t = window.setTimeout(() => setIsLoadingResponse(false), 650);
    timersRef.current.push(t);
  };

  // Sync sidebar history with saved/database projects from Page 1
  useEffect(() => {
    triggerResponseLoad();

    let active = true;
    getProjects(user.email)
      .then((saved) => {
        if (!active || !saved.length) return;
        setProjects((prev) => {
          const existingNames = new Set(prev.map((p) => p.name));
          const additions: ProjectResponseData[] = saved
            .filter((s) => !existingNames.has(s.name))
            .map((s) => ({
              id: s.id,
              briefId: s.briefId,
              name: s.name,
              confirmed: [
                {
                  id: `${s.id}-c1`,
                  label: `Functionality 1: ${s.prompt}`,
                  checked: true,
                },
              ],
              unsure: [
                {
                  id: `${s.id}-u1`,
                  label: "Function 1: Pending client clarification",
                  checked: false,
                },
              ],
            }));
          return [...prev, ...additions];
        });
      })
      .catch(() => {
        // Keep current list on fetch failure
      });

    return () => {
      active = false;
      clearTimers();
    };
  }, [user.email]);

  const activeProject =
    projects.find((p) => p.id === selectedProjectId) ?? projects[0];

  const filteredProjects = projects.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelectProject = (projectId: string) => {
    if (projectId === selectedProjectId) {
      setMobileMenuOpen(false);
      return;
    }
    setSelectedProjectId(projectId);
    setMobileMenuOpen(false);
    triggerResponseLoad();
  };

  const handleViewClientDetails = (project: ProjectResponseData) => {
    setMobileMenuOpen(false);
    navigate(`/verified/${project.briefId}`, {
      state: { projectName: project.name },
    });
  };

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
    if (!trimmed || isAddingFollowUp) return;

    setFollowUpText("");
    setIsAddingFollowUp(true);

    const t = window.setTimeout(() => {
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
      setIsAddingFollowUp(false);
    }, 650);

    timersRef.current.push(t);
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
    a.download = `${activeProject.name
      .toLowerCase()
      .replace(/\s+/g, "-")}-final-brief.md`;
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
    <div className="flex h-screen overflow-hidden bg-[#0c1421] text-slate-100">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-[1px] md:hidden"
        />
      )}

      {/* Left Sidebar: w-72 matching Page 3, layered dark-navy gradient */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-[#24354f] bg-gradient-to-b from-[#172438] via-[#131e30] to-[#101929] transition-transform duration-200 md:static md:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header (Fixed h-16 aligned with right top bar) */}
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

        {/* Search Project */}
        <div className="px-4 pt-5 pb-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#7c92b0]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Project"
              className="w-full rounded-lg border border-[#2d405e] bg-[#111b2a]/90 py-2 pl-9 pr-3 text-sm text-slate-200 placeholder-[#7c92b0] shadow-inner transition focus:border-[#4b6e9b] focus:bg-[#142033] focus:outline-none focus:ring-1 focus:ring-[#4b6e9b]/40"
            />
          </div>
        </div>

        {/* Project History List */}
        <div className="flex-1 overflow-y-auto px-3">
          <p className="px-2 pb-2.5 text-xs font-medium tracking-wide text-[#8fa4c2]">
            Project History
          </p>
          <div className="space-y-1.5">
            {filteredProjects.length === 0 ? (
              <p className="px-2 py-2 text-xs text-slate-500">
                No matching projects
              </p>
            ) : (
              filteredProjects.map((project) => {
                const isSelected = project.id === activeProject.id;
                return (
                  <div
                    key={project.id}
                    className={`group flex items-center gap-1 rounded-lg pr-1.5 transition-all duration-200 ${
                      isSelected
                        ? "border border-[#47648d]/50 bg-gradient-to-r from-[#364e70] via-[#2c4160] to-[#23354f] text-white shadow-[0_2px_12px_rgba(12,20,33,0.45)]"
                        : "border border-transparent text-[#c1d0e4] hover:border-[#2e4363]/70 hover:bg-[#1d2d45]/80 hover:text-white"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectProject(project.id)}
                      className="flex min-w-0 flex-1 items-center gap-2.5 px-3 py-2.5 text-left text-sm"
                    >
                      <FileText
                        className={`h-4 w-4 shrink-0 transition-colors ${
                          isSelected
                            ? "text-slate-100"
                            : "text-[#7d93b2] group-hover:text-slate-200"
                        }`}
                      />
                      <span
                        className={`truncate ${
                          isSelected ? "font-medium text-white" : ""
                        }`}
                      >
                        {project.name}
                      </span>
                    </button>

                    {/* Hover-glow Client Details button */}
                    <button
                      type="button"
                      onClick={() => handleViewClientDetails(project)}
                      title={`View shared brief for ${project.name}`}
                      aria-label={`View shared brief for ${project.name}`}
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md transition-all duration-200 ${
                        isSelected
                          ? "text-slate-200/80 opacity-85 hover:bg-[#4b6e9b] hover:text-white hover:opacity-100 hover:shadow-[0_0_12px_rgba(96,138,194,0.65)]"
                          : "text-[#8ca4c4] opacity-0 group-hover:opacity-100 hover:bg-[#3d5a80] hover:text-white hover:shadow-[0_0_12px_rgba(96,138,194,0.6)]"
                      }`}
                    >
                      <FileCheck2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Sidebar Footer: Settings (Fixed h-14) */}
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

      {/* Main Content Area (Deep ambient navy gradient) */}
      <div className="flex flex-1 flex-col overflow-hidden bg-[radial-gradient(ellipse_at_top,_#132036_0%,_#0c1421_55%,_#09101b_100%)]">
        {/* Desktop Top Bar (Fixed h-16 aligned seamlessly with Brand Header) */}
        <header className="hidden h-16 shrink-0 items-center justify-between border-b border-[#24354f]/80 bg-[#121c2d]/50 px-7 md:flex">
          <span className="rounded-md border border-[#2b3e5c] bg-[#111b2b]/80 px-2.5 py-1 text-xs font-medium text-[#8fa4c2]">
            {activeProject.name}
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

        {/* Mobile Top Bar */}
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-[#24354f] bg-[#141f31] px-4 md:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="rounded-md p-1 text-slate-300 hover:bg-[#1e2e47]"
            aria-label="Open project history"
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

        {/* Center Card: Response from User (max-w-xl matching Pages 1 & 3) */}
        <main className="flex flex-1 items-center justify-center overflow-y-auto px-6 py-8">
          <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#324766] bg-gradient-to-b from-[#1b2940] to-[#152134] shadow-[0_14px_38px_rgba(4,9,18,0.55)]">
            {/* Card Header */}
            <div className="flex items-center justify-between border-b border-[#2a3d5c] px-7 py-5">
              <div className="flex items-center gap-2.5">
                <MessageSquare className="h-5 w-5 text-[#8ab4eb]" />
                <h1 className="text-lg font-semibold tracking-tight text-white sm:text-xl">
                  Response from User
                </h1>
              </div>
              <span className="text-xs font-medium text-[#7f95b5]">
                {isLoadingResponse ? "Syncing..." : "Client Replied"}
              </span>
            </div>

            {/* Card Body */}
            <div className="space-y-6 px-7 py-6">
              {/* Confirmed Functionality / Features */}
              <div>
                <h2 className="mb-2.5 text-xs font-semibold tracking-wide text-[#8fa4c2]">
                  Confirmed Functionality / Features
                </h2>
                <div className="space-y-1">
                  {isLoadingResponse ? (
                    <>
                      <GhostFeatureRow widthClass="w-4/5" />
                      <GhostFeatureRow widthClass="w-3/4" />
                      <GhostFeatureRow widthClass="w-2/3" />
                    </>
                  ) : (
                    <>
                      {activeProject.confirmed.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => toggleFeature("confirmed", item.id)}
                          className="flex w-full items-start gap-2.5 rounded-lg px-2 py-1.5 text-left text-sm transition hover:bg-[#1e2f49]/70"
                        >
                          {item.checked ? (
                            <Check className="mt-0.5 h-4 w-4 shrink-0 stroke-[2.75] text-[#6d98cf]" />
                          ) : (
                            <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#5f7696]" />
                          )}
                          <span
                            className={`leading-snug ${
                              item.checked
                                ? "text-[#d5e0ee]"
                                : "text-[#7a90b0] line-through"
                            }`}
                          >
                            {item.label}
                          </span>
                        </button>
                      ))}
                      {isAddingFollowUp && (
                        <GhostFeatureRow widthClass="w-3/4" />
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Unsure Functionality / Features */}
              <div>
                <h2 className="mb-2.5 text-xs font-semibold tracking-wide text-[#8fa4c2]">
                  Unsure Functionality / Features
                </h2>
                <div className="space-y-1">
                  {isLoadingResponse ? (
                    <>
                      <GhostFeatureRow widthClass="w-3/4" />
                      <GhostFeatureRow widthClass="w-2/3" />
                    </>
                  ) : (
                    activeProject.unsure.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleFeature("unsure", item.id)}
                        title="Click to mark as confirmed"
                        className="flex w-full items-start gap-2.5 rounded-lg px-2 py-1.5 text-left text-sm transition hover:bg-[#1e2f49]/70"
                      >
                        {item.checked ? (
                          <Check className="mt-0.5 h-4 w-4 shrink-0 stroke-[2.75] text-[#6d98cf]" />
                        ) : (
                          <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#6e84a3]" />
                        )}
                        <span
                          className={`leading-snug ${
                            item.checked ? "text-white" : "text-[#a8bbd4]"
                          }`}
                        >
                          {item.label}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Card Footer: Desktop "Generate Final Brief" / Mobile "Generate PDF" */}
            <div className="flex items-center justify-between border-t border-[#2a3d5c]/80 bg-[#121c2d]/45 px-7 py-4">
              <span className="hidden text-xs text-[#6f85a6] md:inline">
                Click any item to toggle confirmation before export
              </span>

              <button
                type="button"
                disabled={isLoadingResponse}
                onClick={() => setFinalBriefOpen(true)}
                className="hidden items-center gap-2 rounded-xl border border-[#5274a3]/50 bg-gradient-to-b from-[#456691] to-[#324d70] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(8,15,28,0.5)] transition-all hover:from-[#5075a6] hover:to-[#3a5982] hover:shadow-[0_0_18px_rgba(75,110,155,0.5)] disabled:opacity-50 md:inline-flex"
              >
                <FileText className="h-4 w-4" />
                Generate Final Brief
              </button>

              <button
                type="button"
                disabled={isLoadingResponse}
                onClick={handleExportPDF}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#5274a3]/50 bg-gradient-to-b from-[#456691] to-[#324d70] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(8,15,28,0.5)] transition-all hover:from-[#5075a6] hover:to-[#3a5982] disabled:opacity-50 md:hidden"
              >
                <Download className="h-4 w-4" />
                Generate PDF
              </button>
            </div>
          </div>
        </main>

        {/* Bottom Floating Follow-Up Text Box (No misaligned full-width border bar) */}
        <form onSubmit={handleFollowUpSubmit} className="px-6 pt-2 pb-6">
          <div className="mx-auto flex max-w-2xl items-center gap-2 rounded-xl border border-[#2d405e] bg-[#101a2a]/90 px-4 py-2.5 shadow-inner transition-all focus-within:border-[#4b6e9b] focus-within:bg-[#132033] focus-within:ring-1 focus-within:ring-[#4b6e9b]/40">
            <input
              type="text"
              value={followUpText}
              onChange={(e) => setFollowUpText(e.target.value)}
              placeholder="Text box: Add a confirmed feature or final note..."
              className="flex-1 bg-transparent text-sm text-slate-100 placeholder-[#7187a6] focus:outline-none"
            />
            <button
              type="submit"
              disabled={!followUpText.trim() || isAddingFollowUp}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#8fa4c2] transition-all hover:bg-[#3d5a80] hover:text-white hover:shadow-[0_0_12px_rgba(75,110,155,0.55)] disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:shadow-none"
              aria-label="Send follow-up edit"
            >
              {isAddingFollowUp ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Final Brief Modal (Preview + Copy + Download .md + Export PDF) */}
      {finalBriefOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-[2px]">
          <div className="flex max-h-[85vh] w-full max-w-xl flex-col rounded-2xl border border-[#324766] bg-gradient-to-b from-[#172438] to-[#121c2d] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#24354f] pb-3">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-[#8ab4eb]" />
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

            <pre className="flex-1 overflow-y-auto whitespace-pre-wrap rounded-xl border border-[#2a3d5c] bg-[#0c1421] p-4 font-mono text-xs leading-relaxed text-[#d5e0ee]">
              {buildMarkdownBrief()}
            </pre>

            <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={handleCopyMarkdown}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#2d405e] bg-[#18253a] px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:bg-[#23354f] hover:text-white"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#8ab4eb]" />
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
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#2d405e] bg-[#18253a] px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:bg-[#23354f] hover:text-white"
              >
                <Download className="h-3.5 w-3.5" />
                Download .md
              </button>
              <button
                type="button"
                onClick={handleExportPDF}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#5274a3]/50 bg-gradient-to-b from-[#456691] to-[#324d70] px-4 py-2 text-xs font-semibold text-white transition hover:from-[#5075a6] hover:to-[#3a5982]"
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