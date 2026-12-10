import hashlib
import json
import os
import re
import time
from pathlib import Path
from typing import Dict, Optional

from google import genai
from google.genai import types

from agent1_extractor import extract_requirements
from agent2_detector import analyze_gaps
from agent3_interview import generate_clarification_questions
from agent4_brief import generate_final_brief

CACHE_FILE = Path(__file__).parent / "fast_cache.json"
PIPELINE_VERSION = "fast_v2"

# Put faster Flash-Lite models first for quick structured responses
FAST_MODELS = [
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-3.6-flash",
    "gemini-3.8-flash",
]

TRANSIENT_MARKERS = (
    "503",
    "429",
    "404",
    "not_found",
    "resourceexhausted",
    "overloaded",
    "unavailable",
    "quota",
    "deadline",
    "timeout",
)


def build_cache_key(
    project_description: str,
    client_answers: Optional[Dict[str, str]] = None,
) -> str:
    cleaned_desc = re.sub(r"\s+", " ", project_description).strip().lower()
    normalized_payload = {
        "pipeline_version": PIPELINE_VERSION,
        "project_description": cleaned_desc,
        "client_answers": {
            str(k).strip(): str(v).strip()
            for k, v in sorted((client_answers or {}).items())
        },
    }
    encoded = json.dumps(
        normalized_payload, sort_keys=True, ensure_ascii=False
    ).encode("utf-8")
    return hashlib.sha256(encoded).hexdigest()


def _load_cache() -> dict:
    if not CACHE_FILE.exists():
        return {}
    try:
        return json.loads(CACHE_FILE.read_text(encoding="utf-8"))
    except Exception:
        return {}


def _save_cache(cache_data: dict) -> None:
    CACHE_FILE.write_text(json.dumps(cache_data, indent=2), encoding="utf-8")


def _is_transient(err: Exception) -> bool:
    msg = str(err).lower()
    return any(marker in msg for marker in TRANSIENT_MARKERS)


def generate_fast_content(
    prompt: str,
    config: Optional[types.GenerateContentConfig] = None,
    max_retries_per_model: int = 1,
    retry_delay_seconds: float = 0.75,
):
    api_key = os.getenv("GEMINI_API_KEY")
    client = genai.Client(api_key=api_key)
    last_error: Optional[Exception] = None

    for model_name in FAST_MODELS:
        for attempt in range(max_retries_per_model + 1):
            try:
                resp = client.models.generate_content(
                    model=model_name,
                    contents=prompt,
                    config=config,
                )
                print(f"[FastPipeline] Answered by {model_name}", flush=True)
                return resp
            except Exception as exc:
                last_error = exc
                if _is_transient(exc):
                    short_err = str(exc).splitlines()[0][:140]
                    print(
                        f"[FastPipeline] {model_name} transient issue (attempt {attempt + 1}): {short_err}",
                        flush=True,
                    )
                    if attempt < max_retries_per_model:
                        time.sleep(retry_delay_seconds)
                    continue
                raise exc

    raise RuntimeError(f"[FastPipeline] All fast models failed: {last_error}")


def run_fast_4_agent_pipeline(
    project_description: str,
    client_answers: Optional[Dict[str, str]] = None,
    use_cache: bool = True,
) -> dict:
    cleaned = project_description.strip()
    if not cleaned:
        raise ValueError("project_description cannot be empty.")

    cache_key = build_cache_key(cleaned, client_answers)
    if use_cache:
        cache = _load_cache()
        if cache_key in cache:
            print(
                "[FastPipeline] Cache HIT — returning saved result immediately.",
                flush=True,
            )
            return cache[cache_key]

    t0 = time.perf_counter()
    extracted = extract_requirements(cleaned)
    gaps = analyze_gaps(extracted)
    questions = generate_clarification_questions(
        gaps,
        min_questions=3,
        max_questions=6,
    )
    brief = generate_final_brief(
        extracted,
        gaps,
        questions,
        client_answers,
    )

    result = {
        "status": "success",
        "mode": "fast_4_agent",
        "elapsed_seconds": round(time.perf_counter() - t0, 2),
        "extracted_requirements": extracted.model_dump(),
        "gap_analysis": gaps.model_dump(),
        "interview_questions": questions.model_dump(),
        "project_brief": brief.model_dump(),
    }

    if use_cache:
        cache = _load_cache()
        cache[cache_key] = result
        _save_cache(cache)

    return result