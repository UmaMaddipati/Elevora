import sys
import os

# Add project root to sys.path to fix module resolution
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from dotenv import load_dotenv

load_dotenv()

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import List

from app.schemas import AnalysisResponse
from app.services.resume_parser import extract_text_from_file
from app.services.skills_engine import analyze_resume_for_role

app = FastAPI(title="Elevora AI Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health():
    return {"status": "ok", "service": "ai-service"}

@app.post("/analyze", response_model=AnalysisResponse)
async def analyze_resume(
    file: UploadFile = File(...),
    target_role_id: str = Form(...)
):
    """
    Analyze uploaded resume against a target role.
    Returns structured JSON: match score, skills, recommended roles, roadmap.
    """
    try:
        resume_text = await extract_text_from_file(file)
        if not resume_text.strip():
            raise HTTPException(status_code=400, detail="Could not extract text from resume")

        analysis = await analyze_resume_for_role(resume_text, target_role_id)
        return analysis
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {exc}")


