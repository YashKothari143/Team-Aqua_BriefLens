import os
import time
from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()
api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError("GEMINI_API_KEY is missing from environment variables (.env file).")

client = genai.Client(api_key=api_key)

# Fallback sequence moving to highly stable lighter models
MODELS_TO_TRY = [
    "gemini-3.8-flash",
    "gemini-3.6-flash",
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite"
]

def generate_content_with_fallback(prompt: str, config: types.GenerateContentConfig = None):
    last_error = None
    
    for idx, model_name in enumerate(MODELS_TO_TRY):
        try:
            print(f"🤖 Trying model: {model_name}...", flush=True)
            response = client.models.generate_content(
                model=model_name,
                contents=prompt,
                config=config
            )
            return response
        except Exception as e:
            last_error = e
            err_str = str(e)
            print(f"⚠️ Model {model_name} failed: {err_str[:100]}...", flush=True)
            
            # If it's a traffic/capacity error, wait briefly and move to the next model
            if any(code in err_str for code in ["503", "ResourceExhausted", "overloaded", "429"]):
                sleep_time = (idx + 1) * 2  # Increases wait time slightly per fallback tier
                print(f"⏳ Cooling down for {sleep_time}s before switching models...", flush=True)
                time.sleep(sleep_time)
            else:
                # If it's a non-traffic error (like invalid argument), raise immediately
                raise e
                    
    raise RuntimeError(f"All Gemini fallback models exhausted due to traffic limits. Last error: {last_error}")