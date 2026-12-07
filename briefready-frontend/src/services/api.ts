import type {
  AnalyzeBriefRequest,
  BriefAnalysisResponse,
  ClarificationSubmission,
  VerifiedBriefResponse,
} from "../types/brief";
import { mockBriefAnalysis } from "../mocks/mockBrief";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === "true";

const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

export async function analyzeBrief(
  payload: AnalyzeBriefRequest
): Promise<BriefAnalysisResponse> {
  if (USE_MOCKS) {
    await delay(1200);
    return {
      ...mockBriefAnalysis,
      project_title: payload.project_title || mockBriefAnalysis.project_title,
      client_name: payload.client_name || mockBriefAnalysis.client_name,
    };
  }

  const res = await fetch(`${API_BASE}/api/briefs/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to analyze brief");
  return res.json();
}

export async function getPortalBrief(
  portalToken: string
): Promise<BriefAnalysisResponse> {
  if (USE_MOCKS) {
    await delay(400);
    return mockBriefAnalysis;
  }

  const res = await fetch(`${API_BASE}/api/portal/${portalToken}`);
  if (!res.ok) throw new Error("Failed to load client portal");
  return res.json();
}

export async function submitClarifications(
  portalToken: string,
  submission: ClarificationSubmission
): Promise<BriefAnalysisResponse> {
  if (USE_MOCKS) {
    await delay(600);
    const answerMap = new Map(
      submission.answers.map((a) => [a.gap_id, a.answer])
    );
    return {
      ...mockBriefAnalysis,
      readiness_score: 94,
      gaps: mockBriefAnalysis.gaps.map((gap) => ({
        ...gap,
        status: answerMap.has(gap.id) ? "answered" : gap.status,
        client_answer: answerMap.get(gap.id) ?? gap.client_answer,
      })),
    };
  }

  const res = await fetch(`${API_BASE}/api/portal/${portalToken}/submit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(submission),
  });
  if (!res.ok) throw new Error("Failed to submit clarifications");
  return res.json();
}

export async function verifyBrief(
  briefId: string
): Promise<VerifiedBriefResponse> {
  if (USE_MOCKS) {
    await delay(500);
    return {
      brief_id: briefId,
      project_title: mockBriefAnalysis.project_title,
      readiness_score: 94,
      resolved_gaps_count: 3,
      open_gaps_count: 0,
      verified_spec_markdown: `# ${mockBriefAnalysis.project_title}\n\n## Verified Scope\n- **Timeline:** Phased MVP rollout confirmed.\n- **ERP Integration:** API documentation required prior to Sprint 1.\n- **Budget:** $15k cap confirmed excluding third-party infrastructure.`,
      verified_at: new Date().toISOString(),
    };
  }

  const res = await fetch(`${API_BASE}/api/briefs/${briefId}/verify`, {
    method: "POST",
  });
  if (!res.ok) throw new Error("Failed to verify brief");
  return res.json();
}