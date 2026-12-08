import os
import time
from typing import Optional
from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()
api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError("GEMINI_API_KEY is missing from environment variables (.env file).")

client = genai.Client(api_key=api_key)

MODELS_TO_TRY = [
    "gemini-3.8-flash",
    "gemini-3.6-flash",
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
]

_preferred_model: Optional[str] = None
TRANSIENT_MARKERS = ("503", "429", "resourceexhausted", "overloaded", "unavailable", "quota")


def _ordered_models() -> list[str]:
    if _preferred_model and _preferred_model in MODELS_TO_TRY:
        return [_preferred_model] + [m for m in MODELS_TO_TRY if m != _preferred_model]
    return list(MODELS_TO_TRY)


def _is_transient_error(err: Exception) -> bool:
    msg = str(err).lower()
    return any(marker in msg for marker in TRANSIENT_MARKERS)


def generate_content_with_fallback(
    prompt: str,
    config: Optional[types.GenerateContentConfig] = None,
    max_full_retries: int = 3,
    retry_delay_seconds: int = 5,
):
    global _preferred_model
    last_error: Optional[Exception] = None

    # Total passes = initial pass + max_full_retries
    for attempt in range(max_full_retries + 1):
        all_busy_this_pass = True

        for model_name in _ordered_models():
            try:
                response = client.models.generate_content(
                    model=model_name,
                    contents=prompt,
                    config=config,
                )
                _preferred_model = model_name
                return response
            except Exception as e:
                last_error = e
                if _is_transient_error(e):
                    if _preferred_model == model_name:
                        _preferred_model = None
                    continue
                # Non-transient error (bad prompt, auth, schema/config issue) -> fail fast
                raise e

        if all_busy_this_pass and attempt < max_full_retries:
            print(
                f"All models busy. Waiting {retry_delay_seconds} seconds and retrying all again "
                f"(retry {attempt + 1}/{max_full_retries})...",
                flush=True,
            )
            time.sleep(retry_delay_seconds)

    raise RuntimeError(
        f"All models busy after {max_full_retries} full retries ({retry_delay_seconds}s each). Last error: {last_error}"
    )