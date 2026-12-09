import type { BriefAnalysisResponse } from "../types/brief";

export const mockBriefAnalysis: BriefAnalysisResponse = {
  brief_id: "brief_01",
  portal_token: "demo-token-123",
  project_title: "Retail E-Commerce Mobile App",
  client_name: "Acme Retail",
  raw_brief:
    "We need a fast e-commerce app by next month. It must integrate with our existing ERP and stay around $15k.",
  readiness_score: 48,
  entities: [
    { text: "next month", label: "DATE", start_char: 33, end_char: 43 },
    { text: "ERP", label: "SYSTEM", start_char: 81, end_char: 84 },
    { text: "$15k", label: "MONEY", start_char: 101, end_char: 105 },
  ],
  gaps: [
    {
      id: "gap_1",
      category: "timeline_conflict",
      severity: "critical",
      rule_triggered: "RULE_VAGUE_DEADLINE",
      summary: "Ambiguous launch deadline",
      explanation:
        "'by next month' has no fixed calendar date and conflicts with typical mobile + ERP integration timelines.",
      quote: {
        source_quote: "by next month",
        start_char: 30,
        end_char: 43,
        verified_in_source: true,
      },
      clarification_question:
        "What is the exact target launch date, and is a phased MVP acceptable?",
      suggested_options: [
        "Hard deadline — MVP only",
        "Flexible — 6 to 8 weeks",
        "Phased rollout",
      ],
      status: "open",
    },
    {
      id: "gap_2",
      category: "missing_spec",
      severity: "critical",
      rule_triggered: "RULE_UNSPECIFIED_INTEGRATION",
      summary: "ERP vendor and API details missing",
      explanation:
        "The brief mentions an 'existing ERP' without specifying the platform (e.g., SAP, NetSuite, Tally) or whether REST APIs exist.",
      quote: {
        source_quote: "existing ERP",
        start_char: 72,
        end_char: 84,
        verified_in_source: true,
      },
      clarification_question:
        "Which ERP system do you use, and does it have documented API access?",
      suggested_options: ["SAP", "NetSuite", "Odoo", "Custom / In-house"],
      status: "open",
    },
    {
      id: "gap_3",
      category: "budget_undefined",
      severity: "warning",
      rule_triggered: "RULE_SOFT_BUDGET_CAP",
      summary: "Soft budget range needs a hard ceiling",
      explanation:
        "'around $15k' leaves ambiguity around whether third-party hosting, app store fees, and ERP middleware are included.",
      quote: {
        source_quote: "around $15k",
        start_char: 94,
        end_char: 105,
        verified_in_source: true,
      },
      clarification_question:
        "Is $15k a strict maximum including third-party infrastructure costs?",
      suggested_options: [
        "Strict $15k cap",
        "Flexible up to $20k",
        "Excludes infra/licensing",
      ],
      status: "open",
    },
  ],
  pipeline_meta: {
    entities_found: 3,
    rules_checked: 14,
    nli_contradictions: 1,
    quotes_verified: 3,
    processing_ms: 1420,
  },
  created_at: new Date().toISOString(),
};