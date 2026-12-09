# from agent1_extractor import extract_requirements
# from agent2_detector import analyze_gaps
# from agent3_interview import generate_clarification_questions
# from agent4_brief import generate_final_brief

# print("===== BriefLens Complete 4-Agent Pipeline Test =====")

# project_description = """
# I need an e-commerce website for my clothing business.
# Users should be able to create accounts, log in and browse products.
# I also need an admin dashboard to manage products.
# The website should work on mobile devices quickly.
# The project must be completed within 20 days.
# """

# print("\n[1/4] Running Agent 1 (Extraction)...")
# extracted = extract_requirements(project_description)

# print("\n[2/4] Running Agent 2 (Gap Analysis)...")
# gap_result = analyze_gaps(extracted)

# print("\n[3/4] Running Agent 3 (Interview Questions)...")
# interview_result = generate_clarification_questions(gap_result)

# print("\n[4/4] Running Agent 4 (Project Brief Generator)...")
# final_brief = generate_final_brief(extracted, gap_result, interview_result)

# print("\n===== FINAL PROJECT BRIEF =====")
# print(final_brief.model_dump_json(indent=4))
  
from typing import Dict, Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from agent1_extractor import extract_requirements
from agent2_detector import analyze_gaps
from agent3_interview import generate_clarification_questions
from agent4_brief import generate_final_brief

app = FastAPI(title="BriefLens AI Backend", version="2.0")

# Allow frontend dev servers / local origins to call the backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Tighten to your exact frontend URL once deployed/settled
    allow_credentials=True,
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
        raise HTTPException(status_code=400, detail="project_description cannot be empty.")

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
    from fast_pipeline import run_fast_4_agent_pipeline



import traceback
from fast_pipeline import run_fast_4_agent_pipeline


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
