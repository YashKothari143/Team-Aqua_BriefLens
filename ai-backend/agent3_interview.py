# from google.genai import types
# from schemas.interview import InterviewQuestionsResult
# from services.gemini_service import client, generate_content_with_fallback
# from schemas.ambiguity import GapAnalysisResult


# def generate_clarification_questions(gap_analysis: GapAnalysisResult, project_id: str = "proj_001") -> InterviewQuestionsResult:
#     print("Agent 3: Generating clarification questions...", flush=True)

#     prompt = f"""
# You are Agent 3 of BriefLens, the Suggestion & Interview Agent.
# Your task is to take ALL unclear and missing requirements from the gap analysis and turn them into sharp, concise, prioritized clarification questions for the client.

# RULES:
# 1. Generate one clear question for each significant unclear item or critical missing requirement provided in the gap analysis. Do not arbitrarily limit the count if more are needed.
# 2. Focus strictly on critical gaps (like technical choices, deadlines, user accounts, content, etc.).
# 3. Provide multiple-choice options where applicable to make it easy for the client to answer.
# 4. Maintain a professional, helpful tone.

# GAP ANALYSIS JSON:
# {gap_analysis.model_dump_json(indent=2)}

# Return ONLY valid JSON matching this exact structure:
# {{
#   "project_id": "{project_id}",
#   "questions": [
#     {{
#       "id": "Q1",
#       "target_issue": "string",
#       "question": "string",
#       "options": ["Option A", "Option B"]
#     }}
#   ]
# }}
# """

#     response = generate_content_with_fallback(
#         prompt=prompt,
#         config=types.GenerateContentConfig(
#             response_mime_type="application/json",
#             temperature=0.0,
#         ),
#     )

#     result = InterviewQuestionsResult.model_validate_json(response.text)
#     print("Agent 3: Clarification questions generated!", flush=True)
#     return result

from google.genai import types
from schemas.interview import InterviewQuestionsResult
from services.gemini_service import client, generate_content_with_fallback
from schemas.ambiguity import GapAnalysisResult


def generate_clarification_questions(
    gap_analysis: GapAnalysisResult,
    project_id: str = "proj_001",
    min_questions: int = 8,
    max_questions: int = 12,
) -> InterviewQuestionsResult:
    print("Agent 3: Generating clarification questions...", flush=True)

    prompt = f"""
You are Agent 3 of BriefLens, the Suggestion & Interview Agent.
Your task is to turn the unclear and missing items from the gap analysis into sharp, concise, prioritized clarification questions for the client.

RULES:
1. Aim to generate {min_questions} to {max_questions} distinct, high-value questions covering the unclear and missing items in the gap analysis (only generate fewer if there genuinely aren't enough ambiguities left).
2. Break broad areas into specific, actionable questions (for example, separate payments/checkout, shipping/returns, user roles/auth, admin controls, content/assets, integrations, and timeline/milestones).
3. Provide concise multiple-choice options where helpful so the client can answer quickly.
4. Keep every question non-redundant and easy to answer.

GAP ANALYSIS JSON:
{gap_analysis.model_dump_json(indent=2)}

Return ONLY valid JSON matching this exact structure:
{{
  "project_id": "{project_id}",
  "questions": [
    {{
      "id": "Q1",
      "target_issue": "string",
      "question": "string",
      "options": ["Option A", "Option B"]
    }}
  ]
}}
"""

    response = generate_content_with_fallback(
        prompt=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            temperature=0.0,
        ),
    )

    result = InterviewQuestionsResult.model_validate_json(response.text)
    print(f"Agent 3: Generated {len(result.questions)} clarification questions!", flush=True)
    return result