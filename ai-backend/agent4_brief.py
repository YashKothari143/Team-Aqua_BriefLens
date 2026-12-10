import json
from typing import Dict, Optional
from google.genai import types
from schemas.brief import FinalProjectBrief
from services.gemini_service import client, generate_content_with_fallback
from schemas.requirements import RequirementExtraction
from schemas.ambiguity import GapAnalysisResult
from schemas.interview import InterviewQuestionsResult


def _format_client_answers(client_answers: Optional[Dict[str, str]]) -> str:
    if not client_answers:
        return "None provided"

    formatted_lines = []
    for question, answer in client_answers.items():
        clean_q = str(question).strip()
        clean_a = str(answer).strip()
        if not clean_a or clean_a.lower() == "no preference specified":
            formatted_lines.append(f"- Question: {clean_q} | Answer: Unanswered / No preference")
        else:
            formatted_lines.append(f"- Question: {clean_q} | Client Answer: {clean_a}")

    return "\n".join(formatted_lines)


def generate_final_brief(
    extracted: RequirementExtraction,
    gaps: GapAnalysisResult,
    questions: InterviewQuestionsResult,
    client_answers: Optional[Dict[str, str]] = None,
) -> FinalProjectBrief:
    print("Agent 4: Generating final structured project brief...", flush=True)

    answers_block = _format_client_answers(client_answers)

    prompt = f"""
You are Agent 4 of BriefLens, the Project Brief Generator.
Your task is to synthesize the extracted requirements, gap analysis, clarification questions, and any client clarification answers into a clean, developer-ready project brief.

RULES:
1. Never invent or assume missing answers; keep unanswered items marked as "To be confirmed" or in unresolved_questions.
2. For every item in Client Clarification Answers that has a concrete answer:
   - Rewrite it into a clean, concise, declarative requirement statement (NOT a question and NOT a raw Q&A transcript) and place it in `confirmed_requirements`.
     Examples:
     * "Which payment processor would you like to integrate?" -> "Razorpay"  ==>  "Payment Gateway: Razorpay checkout integration"
     * "Will customers need to create accounts to checkout, or is guest checkout sufficient?" -> "Guest checkout only"  ==>  "Checkout Flow: Guest checkout enabled without mandatory account creation"
     * "Do you require an admin dashboard to manage orders and inventory?" -> "Yes, I need a dashboard"  ==>  "Admin Dashboard: Order and inventory management panel"
   - Remove the resolved topic/question from `unclear_or_pending_requirements` and `unresolved_questions`.
3. If a client answer says "No preference specified" or is empty, keep it out of `confirmed_requirements` and list it under `unresolved_questions` as needing freelancer/client confirmation.
4. Create a concrete `deliverables_checklist` and realistic `potential_risks` that reflect the confirmed scope, timeline, and asset readiness.
5. Do not duplicate the exact same requirement across multiple lists.

EXTRACTED DATA:
- Requirements: {extracted.model_dump_json(indent=2)}
- Gap Analysis: {gaps.model_dump_json(indent=2)}
- Interview Questions: {questions.model_dump_json(indent=2)}

CLIENT CLARIFICATION ANSWERS:
{answers_block}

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