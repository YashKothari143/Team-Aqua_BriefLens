import type {
  BriefAnalysisResponse,
  VerifiedBriefResponse,
} from "../types/brief";

export interface SavedProject {
  id: string;
  briefId: string;
  name: string;
  prompt: string;
  createdAt?: string;
}

export interface ClarificationAnswerInput {
  gap_id: string;
  answer: string;
}

const API_BASE = import.meta.env.VITE_API_URL || "";
const PROJECTS_STORAGE_KEY = "brieflens_projects";
const VERIFIED_STORAGE_KEY = "brieflens_verified_specs";

const FALLBACK_PROJECTS: SavedProject[] = [
  {
    id: "proj-1",
    briefId: "demo-brief-1",
    name: "Project 1",
    prompt:
      "Build a client portal with secure login, document upload, and admin approval workflow.",
  },
  {
    id: "proj-2",
    briefId: "demo-brief-2",
    name: "Project 2",
    prompt:
      "We need a fast e-commerce app by next month integrated with our existing ERP around $15k.",
  },
  {
    id: "proj-3",
    briefId: "demo-brief-3",
    name: "Project 3",
    prompt:
      "Create an internal HR onboarding dashboard with automated email reminders.",
  },
];

const MOCK_PORTAL_BRIEF = {
  brief_id: "demo-brief-1",
  project_title: "Retail E-Commerce Mobile App",
  readiness_score: 62,
  portal_token: "demo-token-123",
  gaps: [
    {
      id: "gap-1",
      category: "timeline_conflict",
      summary: "Timeline",
      quote: { source_quote: "by next month" },
      clarification_question:
        "What is the exact target launch date, and is a phased MVP acceptable?",
      suggested_options: [
        "Hard deadline — MVP only",
        "Flexible — 6 to 8 weeks",
        "Phased rollout",
      ],
    },
    {
      id: "gap-2",
      category: "missing_spec",
      summary: "ERP Integration",
      quote: { source_quote: "existing ERP" },
      clarification_question:
        "Which ERP system do you use, and does it have documented API access?",
      suggested_options: ["SAP", "NetSuite", "Odoo", "Custom / In-house"],
    },
    {
      id: "gap-3",
      category: "budget_undefined",
      summary: "Budget",
      quote: { source_quote: "around $15k" },
      clarification_question:
        "Is $15k a strict maximum, including third-party infrastructure costs?",
      suggested_options: [
        "Strict $15k cap",
        "Flexible up to $20k",
        "Excludes infrastructure",
      ],
    },
  ],
} as unknown as BriefAnalysisResponse;

function getLocalProjects(): SavedProject[] {
  try {
    const raw = localStorage.getItem(PROJECTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Ignore malformed local storage
  }
  return FALLBACK_PROJECTS;
}

function getStoredVerifiedSpecs(): Record<string, VerifiedBriefResponse> {
  try {
    const raw = localStorage.getItem(VERIFIED_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Ignore malformed local storage
  }
  return {};
}

// --- Project History APIs ---

export async function getProjects(userEmail?: string): Promise<SavedProject[]> {
  if (API_BASE) {
    const query = userEmail ? `?email=${encodeURIComponent(userEmail)}` : "";
    const res = await fetch(`${API_BASE}/api/projects${query}`);
    if (!res.ok) throw new Error("Failed to fetch projects from database");
    return res.json();
  }

  return getLocalProjects();
}

export async function createProject(payload: {
  name: string;
  prompt: string;
  userEmail?: string;
}): Promise<SavedProject> {
  if (API_BASE) {
    const res = await fetch(`${API_BASE}/api/projects`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Failed to save project to database");
    return res.json();
  }

  const newProject: SavedProject = {
    id: `proj-${Date.now()}`,
    briefId: `brief-${Date.now()}`,
    name: payload.name,
    prompt: payload.prompt,
    createdAt: new Date().toISOString(),
  };

  const updated = [newProject, ...getLocalProjects()];
  localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(updated));
  return newProject;
}

// --- Client Portal & Verification APIs ---

export async function getPortalBrief(
  portalToken: string
): Promise<BriefAnalysisResponse> {
  if (API_BASE) {
    const res = await fetch(
      `${API_BASE}/api/portal/${encodeURIComponent(portalToken)}`
    );
    if (!res.ok) throw new Error("Failed to load portal brief");
    return res.json();
  }

  return {
    ...MOCK_PORTAL_BRIEF,
    portal_token: portalToken,
  } as unknown as BriefAnalysisResponse;
}

export async function submitClarifications(
  portalToken: string,
  payload: { answers: ClarificationAnswerInput[] }
): Promise<BriefAnalysisResponse> {
  if (API_BASE) {
    const res = await fetch(
      `${API_BASE}/api/portal/${encodeURIComponent(portalToken)}/answers`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    if (!res.ok) throw new Error("Failed to submit clarifications");
    return res.json();
  }

  const brief = MOCK_PORTAL_BRIEF;
  const scopeLines = brief.gaps.map((gap) => {
    const match = payload.answers.find((a) => a.gap_id === gap.id);
    const label = gap.summary || gap.category.replace("_", " ");
    return `- **${label}:** ${match?.answer || "Confirmed."}`;
  });

  const generatedSpec = {
    brief_id: brief.brief_id,
    project_title: brief.project_title,
    readiness_score: 94,
    resolved_gaps_count: payload.answers.length,
    open_gaps_count: 0,
    verified_spec_markdown: [
      `# ${brief.project_title}`,
      "",
      "## Verified Scope",
      ...scopeLines,
    ].join("\n"),
  } as unknown as VerifiedBriefResponse;

  const existing = getStoredVerifiedSpecs();
  existing[brief.brief_id] = generatedSpec;
  localStorage.setItem(VERIFIED_STORAGE_KEY, JSON.stringify(existing));

  return brief;
}

export async function verifyBrief(
  briefId: string
): Promise<VerifiedBriefResponse> {
  if (API_BASE) {
    const res = await fetch(
      `${API_BASE}/api/briefs/${encodeURIComponent(briefId)}/verify`
    );
    if (!res.ok) throw new Error("Failed to load verified brief");
    return res.json();
  }

  const stored = getStoredVerifiedSpecs();
  if (stored[briefId]) {
    return stored[briefId];
  }

  const matchingProject = getLocalProjects().find((p) => p.briefId === briefId);
  const title = matchingProject?.name || "Retail E-Commerce Mobile App";

  return {
    brief_id: briefId,
    project_title: title,
    readiness_score: 94,
    resolved_gaps_count: 3,
    open_gaps_count: 0,
    verified_spec_markdown: [
      `# ${title}`,
      "",
      "## Verified Scope",
      "- **Timeline:** Phased MVP rollout confirmed.",
      "- **ERP Integration:** API documentation required prior to Sprint 1.",
      "- **Budget:** $15k cap confirmed excluding third-party infrastructure.",
    ].join("\n"),
  } as unknown as VerifiedBriefResponse;
}