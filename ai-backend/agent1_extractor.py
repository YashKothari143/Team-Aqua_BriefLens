import re
from google.genai import types
from services.gemini_service import client, generate_content_with_fallback
# from services.gemini_service import client, MODEL
from schemas.requirements import RequirementExtraction


def _normalize(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip().lower()


def extract_requirements(project_description: str) -> RequirementExtraction:
    if not project_description.strip():
        raise ValueError("Project description cannot be empty.")

    prompt = f"""
You are Agent 1 of BriefLens, a requirement extraction agent.
Extract ONLY explicitly stated information from the client's project description.

IMPORTANT RULES:
1. Never invent or assume requirements.
2. Every requirement must include an exact verbatim quote from the client description in "evidence".
3. If project_name or project_type is not mentioned, set it to null.
4. Allowed categories: "functional", "non_functional", "deliverable", "deadline", "budget", "platform", "constraint", "target_audience", "content", "integration", "other".

Return ONLY valid JSON matching this exact structure:
{{
  "project_name": null,
  "project_type": "string or null",
  "requirements": [
    {{
      "category": "functional",
      "description": "string",
      "evidence": "exact quote from client description"
    }}
  ]
}}

CLIENT DESCRIPTION:
{project_description}
"""

    print("Agent 1: Extracting requirements...", flush=True)

    response = generate_content_with_fallback(
        prompt=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            temperature=0.0,
        ),
    )

    result = RequirementExtraction.model_validate_json(response.text)

    normalized_desc = _normalize(project_description)
    for item in result.requirements:
        if _normalize(item.evidence) not in normalized_desc:
            raise ValueError(f"Invalid evidence detected: {item.evidence}")

    print("Agent 1: Extraction completed!", flush=True)
    return result