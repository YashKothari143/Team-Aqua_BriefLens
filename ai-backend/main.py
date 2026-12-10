import os
import traceback
from typing import Dict, Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from agent1_extractor import extract_requirements
from agent2_detector import analyze_gaps
from agent3_interview import generate_clarification_questions
from agent4_brief import generate_final_brief
from fast_pipeline import run_fast_4_agent_pipeline

app = FastAPI(title="BriefLens AI Backend", version="2.0")

# Reads comma-separated origins from env vars, defaulting to "*" for easy testing
raw_origins = os.getenv("ALLOWED_ORIGINS", "*").strip()
allowed_origins = (
    ["*"]
    if raw_origins == "*"
    else [o.strip() for o in raw_origins.split(",") if o.strip()]
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=(allowed_origins != ["*"]),
    allow_methods=["*"],
    allow_headers=["*"],
)


class ProjectRequest(BaseModel):
    project_description: str
    client_answers: Optional[Dict[str, str]] = None


@app.get("/")
def health_check():
    return {"status": "ok", "service": "BriefLens AI Backend"}


@app.post("/api/analyze")
def run_pipeline(request: ProjectRequest):
    if not request.project_description.strip():
        raise HTTPException(
            status_code=400, detail="project_description cannot be empty."
        )

    try:
        print("Starting BriefLens 4-Agent Pipeline...", flush=True)
        extracted = extract_requirements(request.project_description)
        gaps = analyze_gaps(extracted)
        questions = generate_clarification_questions(gaps)
        brief = generate_final_brief(
            extracted,
            gaps,
            questions,
            request.client_answers,
        )

        return {
            "status": "success",
            "extracted_requirements": extracted.model_dump(),
            "gap_analysis": gaps.model_dump(),
            "interview_questions": questions.model_dump(),
            "project_brief": brief.model_dump(),
        }
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        err_msg = str(e)
        if "all models busy" in err_msg.lower():
            raise HTTPException(status_code=503, detail=err_msg)
        raise HTTPException(status_code=500, detail=err_msg)


@app.post("/api/analyze-fast")
def run_fast_pipeline_endpoint(request: ProjectRequest):
    try:
        return run_fast_4_agent_pipeline(
            project_description=request.project_description,
            client_answers=request.client_answers,
            use_cache=True,
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))