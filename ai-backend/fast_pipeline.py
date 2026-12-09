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
import services.gemini_service as base_gemini
import agent1_extractor
import agent2_detector
import agent3_interview
import agent4_brief


CACHE_FILE = Path(__file__).parent / "fast_cache.json"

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



def _normalize_key(project_description: str, client_answers: Optional[Dict[str, str]] = None) -> str:
    cleaned_desc = re.sub(r"\s+", " ", project_description).strip().lower()
    answers_part = json.dumps(client_answers or {}, sort_keys=True)
    raw = f"{cleaned_desc}||{answers_part}"
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()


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


def _fast_generate_content(
    prompt: str,
    config: Optional[types.GenerateContentConfig] = None,
    max_full_retries: int = 1,
    retry_delay_seconds: float = 1.0,
):
    api_key = os.getenv("GEMINI_API_KEY")
    fast_client = genai.Client(api_key=api_key)
    last_error: Optional[Exception] = None

    for attempt in range(max_full_retries + 1):
        hit_transient = False
        for model_name in FAST_MODELS:
            try:
                resp = fast_client.models.generate_content(
                    model=model_name,
                    contents=prompt,
                    config=config,
                )
                print(f"[FastRouter] Answered by {model_name}", flush=True)
                return resp

            except Exception as exc:
                last_error = exc
                if _is_transient(exc):
                    hit_transient = True
                    short_err = str(exc).splitlines()[0][:160]
                    print(
                        f"[FastRouter] {model_name} transient issue: {short_err}",

                        flush=True,

                    )

                    continue

                raise exc

        if hit_transient and attempt < max_full_retries:

            print(

                f"[FastRouter] Transient issue on pass {attempt + 1}; retrying in {retry_delay_seconds}s...",

                flush=True,

            )

            time.sleep(retry_delay_seconds)

    raise RuntimeError(f"[FastRouter] All fast models failed: {last_error}") 

def run_fast_4_agent_pipeline(
    project_description: str,
    client_answers: Optional[Dict[str, str]] = None,
    use_cache: bool = True,
) -> dict:
    if not project_description.strip():
        raise ValueError("project_description cannot be empty.")

    cache_key = _normalize_key(project_description, client_answers)
    if use_cache:
        cache = _load_cache()
        if cache_key in cache:
            print("[FastPipeline] Cache HIT — returning saved result immediately.", flush=True)
            return cache[cache_key]

    
    target_modules = (
        base_gemini,
        agent1_extractor,
        agent2_detector,
        agent3_interview,
        agent4_brief,
    )
    original_fns = {
        mod: mod.generate_content_with_fallback
        for mod in target_modules
        if hasattr(mod, "generate_content_with_fallback")
    }

    for mod in original_fns:
        mod.generate_content_with_fallback = _fast_generate_content

    t0 = time.perf_counter()
    try:
        extracted = extract_requirements(project_description)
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
    finally:
        # Restore original functions on every patched module
        for mod, orig_fn in original_fns.items():
            mod.generate_content_with_fallback = orig_fn
