export interface AnalyzePayload {
  project_description: string;
  client_answers?: Record<string, string>;
}

export interface InterviewQuestionItem {
  id: string;
  target_issue: string;
  question: string;
  options: string[];
}

export interface FinalProjectBrief {
  project_title: string;
  project_overview: string;
  confirmed_requirements: string[];
  unclear_or_pending_requirements: string[];
  deliverables_checklist: string[];
  potential_risks: string[];
  unresolved_questions: string[];
}

export interface AnalyzeApiResponse {
  status: string;
  extracted_requirements: Record<string, unknown>;
  gap_analysis: Record<string, unknown>;
  interview_questions: {
    project_id: string;
    questions: InterviewQuestionItem[];
  };
  project_brief: FinalProjectBrief;
}

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

export async function analyzeBrief(
  payload: AnalyzePayload
): Promise<AnalyzeApiResponse> {
  const res = await fetch(`${API_BASE}/api/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      project_description: payload.project_description,
      client_answers: payload.client_answers ?? {},
    }),
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const errData = await res.json();
      if (typeof errData?.detail === "string") {
        message = errData.detail;
      } else if (Array.isArray(errData?.detail) && errData.detail.length > 0) {
        message = errData.detail
          .map((d: { msg?: string }) => d.msg)
          .filter(Boolean)
          .join(", ");
      }
    } catch {
      // Keep fallback status message
    }
    throw new Error(message);
  }

  return res.json();
}

// Temporary local compatibility helpers so un-migrated pages compile cleanly
export interface SavedProject {
  id: string;
  briefId: string;
  name: string;
  prompt: string;
}

const PROJECTS_STORAGE_KEY = "brieflens_projects";

export async function getProjects(_userEmail?: string): Promise<SavedProject[]> {
  try {
    const raw = localStorage.getItem(PROJECTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore storage parse error
  }
  return [];
}

export async function createProject(input: {
  name: string;
  prompt: string;
  userEmail?: string;
}): Promise<SavedProject> {
  const existing = await getProjects(input.userEmail);
  const newProject: SavedProject = {
    id: `proj-${Date.now()}`,
    briefId: `brief-${Date.now()}`,
    name: input.name,
    prompt: input.prompt,
  };
  localStorage.setItem(
    PROJECTS_STORAGE_KEY,
    JSON.stringify([newProject, ...existing])
  );
  return newProject;
}

export async function getPortalBrief(_portalToken: string): Promise<unknown> {
  return null;
}

export async function submitClarifications(
  _portalToken: string,
  _answers: unknown
): Promise<{ status: string }> {
  return { status: "submitted" };
}

export async function verifyBrief(_briefId: string): Promise<unknown> {
  return null;
}