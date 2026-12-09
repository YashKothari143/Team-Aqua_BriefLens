export type GapSeverity = "critical" | "warning" | "info";

export type GapCategory =
  | "scope_ambiguity"
  | "missing_spec"
  | "timeline_conflict"
  | "budget_undefined"
  | "contradiction";

export type GapStatus = "open" | "answered" | "resolved";

// Phase 1: Intake request
export interface AnalyzeBriefRequest {
  project_title: string;
  raw_brief: string;
  client_name?: string;
}

// Deterministic NLP & Quote Verifier outputs
export interface ExtractedEntity {
  text: string;
  label: string; // e.g., "DATE", "MONEY", "ORG", "DELIVERABLE" (from spaCy NER)
  start_char: number;
  end_char: number;
}

export interface QuoteVerification {
  source_quote: string;
  start_char: number;
  end_char: number;
  verified_in_source: boolean; // true = exact match confirmed by Python quote verifier
}

export interface DetectedGap {
  id: string;
  category: GapCategory;
  severity: GapSeverity;
  rule_triggered: string; // e.g., "RULE_VAGUE_QUANTIFIER", "NLI_CONTRADICTION"
  summary: string;
  explanation: string;
  quote: QuoteVerification;
  clarification_question: string;
  suggested_options?: string[]; // Optional quick-select chips for the client portal
  status: GapStatus;
  client_answer?: string;
}

export interface PipelineMetadata {
  entities_found: number;
  rules_checked: number;
  nli_contradictions: number;
  quotes_verified: number;
  processing_ms: number;
}

// Phase 2: Gap-detection dashboard response
export interface BriefAnalysisResponse {
  brief_id: string;
  portal_token: string; // Used for /portal/:portal_token
  project_title: string;
  client_name?: string;
  raw_brief: string;
  readiness_score: number; // 0-100 deterministic score
  entities: ExtractedEntity[];
  gaps: DetectedGap[];
  pipeline_meta: PipelineMetadata;
  created_at: string;
}

// Phase 3: Client clarification portal submission
export interface ClarificationAnswer {
  gap_id: string;
  answer: string;
}

export interface ClarificationSubmission {
  answers: ClarificationAnswer[];
}

// Phase 4: Verified brief export
export interface VerifiedBriefResponse {
  brief_id: string;
  project_title: string;
  readiness_score: number;
  resolved_gaps_count: number;
  open_gaps_count: number;
  verified_spec_markdown: string;
  verified_at: string;
}