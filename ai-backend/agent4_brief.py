from google.genai import types
from schemas.brief import FinalProjectBrief
from services.gemini_service import client, generate_content_with_fallback
from schemas.requirements import RequirementExtraction
from schemas.ambiguity import GapAnalysisResult
from schemas.interview import InterviewQuestionsResult



def generate_final_brief(
    extracted: RequirementExtraction,
    gaps: GapAnalysisResult,
    questions: InterviewQuestionsResult
) -> FinalProjectBrief:
    print("Agent 4: Generating final structured project brief...", flush=True)

    prompt = f"""
You are Agent 4 of BriefLens, the Project Brief Generator.
Your task is to combine the extracted requirements, gap analysis, and clarification questions into a clean, professional project brief.

RULES:
1. Never invent or assume missing answers; keep unanswered items marked as "To be confirmed".
2. Create a concrete deliverables checklist.
3. Separate confirmed requirements from unresolved decisions.

EXTRACTED DATA:
- Requirements: {extracted.model_dump_json(indent=2)}
- Gap Analysis: {gaps.model_dump_json(indent=2)}
- Interview Questions: {questions.model_dump_json(indent=2)}

Return ONLY valid JSON matching this exact structure:
{{
  "project_title": "string",
  "project_overview": "string",
  "confirmed_requirements": ["string"],
  "unclear_or_pending_requirements": ["string"],
  "deliverables_checklist": ["string"],
  "potential_risks": ["string"],
  "unresolved_questions": ["string"]
}}
"""

    response = generate_content_with_fallback(
        prompt=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            temperature=0.0,
        ),
    )

    result = FinalProjectBrief.model_validate_json(response.text)
    print("Agent 4: Final project brief generated successfully!", flush=True)
    return result