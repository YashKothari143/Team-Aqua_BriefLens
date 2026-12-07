from google.genai import types
from schemas.ambiguity import GapAnalysisResult
from services.gemini_service import client, generate_content_with_fallback
from schemas.requirements import RequirementExtraction

def analyze_gaps(extracted_requirements: RequirementExtraction) -> GapAnalysisResult:
    print("Agent 2: Analyzing gaps and ambiguities...", flush=True)

    prompt = f"""
You are Agent 2 of BriefLens, a Gap & Ambiguity Detector.
Your task is to analyze the extracted project requirements and evaluate them for completeness, clarity, contradictions, and scope risks.

RULES:
1. Identify fully clear items as confirmed_requirements.
2. Flag vague words (like "modern", "quickly", "user-friendly") as unclear_requirements with issue_type "unclear".
3. Identify standard missing features for this type of project as missing_requirements with issue_type "missing".
4. Flag potential scope expansion risks as potential_risks.
5. Do NOT invent fake client answers; only flag what needs attention.

EXTRACTED REQUIREMENTS JSON:
{extracted_requirements.model_dump_json(indent=2)}

Return ONLY valid JSON matching this exact structure:
{{
  "confirmed_requirements": ["string"],
  "unclear_requirements": [
    {{
      "requirement_description": "string",
      "issue_type": "unclear",
      "explanation": "string"
    }}
  ],
  "missing_requirements": [
    {{
      "requirement_description": "string",
      "issue_type": "missing",
      "explanation": "string"
    }}
  ],
  "potential_risks": ["string"]
}}
"""

    response = generate_content_with_fallback(
        prompt=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            temperature=0.0,
        ),
    )

    result = GapAnalysisResult.model_validate_json(response.text)
    print("Agent 2: Gap analysis completed!", flush=True)
    return result