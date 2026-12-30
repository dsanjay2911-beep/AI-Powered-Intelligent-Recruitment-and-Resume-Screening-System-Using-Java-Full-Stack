import json
from datetime import datetime, timezone
from pathlib import Path
from fastapi import APIRouter, File, HTTPException, UploadFile
from pydantic import BaseModel

from app.config import get_settings
from app.schemas.health import HealthResponse
from app.services.classifier import load_model_metadata, predict_category
from app.services.education_extractor import extract_education
from app.services.experience_extractor import extract_experience
from app.services.explanation_engine import build_improvement_suggestions
from app.services.recommender import recommend_jobs
from app.services.resume_parser import parse_resume_bytes
from app.services.semantic_matcher import match_resume_to_job
from app.services.skill_extractor import extract_skills
from app.services.skill_gap import analyze_skill_gap

router = APIRouter(prefix="/api/v1", tags=["AI & ML"])

BASE_DIR = Path(__file__).resolve().parent.parent.parent
EVAL_PATH = BASE_DIR / "reports" / "model_evaluation.json"


class TextRequest(BaseModel):
    text: str
    skill_dictionary: dict[str, list[str]] | None = None


class MatchingRequest(BaseModel):
    resume_text: str
    extracted_skills: list[str] = []
    job_description: str
    required_skills: list[str] = []
    preferred_skills: list[str] = []
    estimated_years: float | None = None
    min_experience: float | None = None
    education_detected: bool = False
    weights: dict[str, float] | None = None


class SkillGapRequest(BaseModel):
    extracted_skills: list[str]
    required_skills: list[str]
    preferred_skills: list[str] = []


class RecommendRequest(BaseModel):
    resume_text: str = ""
    candidate_skills: list[str] = []
    jobs: list[dict] = []
    top_k: int = 10


@router.get("/health", response_model=HealthResponse, tags=["Health & Info"])
def health_check() -> HealthResponse:
    settings = get_settings()
    return HealthResponse(
        status="UP",
        service=settings.app_name,
        version=settings.app_version,
        environment=settings.app_env,
        timestamp=datetime.now(timezone.utc).isoformat(),
    )


@router.get("/model/info")
@router.get("/models/info")
def models_info() -> dict:
    metadata = load_model_metadata()
    if metadata is None:
        return {
            "classifier_status": "NOT_TRAINED",
            "message": "Run training/prepare_dataset.py and training/train_model.py to train the classifier.",
        }
    return {
        "classifier_status": "READY",
        **metadata,
    }


@router.get("/models/evaluation")
def models_evaluation() -> dict:
    if not EVAL_PATH.exists():
        raise HTTPException(status_code=404, detail="Model evaluation report not found. Run training/train_model.py.")
    return json.loads(EVAL_PATH.read_text(encoding="utf-8"))


@router.post("/resume/parse")
async def parse_resume(file: UploadFile = File(...)) -> dict:
    content = await file.read()
    try:
        parsed = parse_resume_bytes(content, file.filename or "resume.pdf")
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return {"success": True, "message": "Resume parsed", "data": parsed}


@router.post("/resume/extract-skills")
def extract_resume_skills(req: TextRequest) -> dict:
    result = extract_skills(req.text, req.skill_dictionary)
    return {"success": True, "message": "Skills extracted", "data": result}


@router.post("/resume/classify")
def classify_resume(req: TextRequest) -> dict:
    result = predict_category(req.text)
    return {"success": True, "message": "Classification completed", "data": result, "modelVersion": result.get("model_version")}


@router.post("/resume/analyze")
async def analyze_resume(file: UploadFile = File(...)) -> dict:
    content = await file.read()
    try:
        parsed = parse_resume_bytes(content, file.filename or "resume.pdf")
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    raw_text = parsed.get("raw_text", "")
    sections = parsed.get("sections", {})
    skills_res = extract_skills(raw_text)
    education = extract_education(sections, raw_text)
    experience = extract_experience(sections)
    category = predict_category(raw_text)
    suggestions = build_improvement_suggestions(sections, skills_res["skills"], [])

    completeness_sections = ["summary", "skills", "education", "experience", "projects", "certifications"]
    present = [s for s in completeness_sections if s in sections]
    completeness_pct = round((len(present) / len(completeness_sections)) * 100.0, 1)

    return {
        "success": True,
        "message": "Resume analysis completed",
        "modelVersion": category.get("model_version"),
        "data": {
            "file_type": parsed["file_type"],
            "readable": parsed["readable"],
            "warning": parsed["warning"],
            "sections_detected": present,
            "completeness_pct": completeness_pct,
            "skills": skills_res,
            "education": education,
            "experience": experience,
            "classification": category,
            "improvement_suggestions": suggestions,
        },
    }


@router.post("/matching/analyze")
def matching_analyze(req: MatchingRequest) -> dict:
    result = match_resume_to_job(
        resume_text=req.resume_text,
        extracted_skills=req.extracted_skills,
        job_description=req.job_description,
        required_skills=req.required_skills,
        preferred_skills=req.preferred_skills,
        estimated_years=req.estimated_years,
        min_experience=req.min_experience,
        education_detected=req.education_detected,
        weights=req.weights,
    )
    return {"success": True, "message": "Matching analysis completed", "data": result}


@router.post("/skills/gap")
def skills_gap(req: SkillGapRequest) -> dict:
    result = analyze_skill_gap(req.extracted_skills, req.required_skills, req.preferred_skills)
    return {"success": True, "message": "Skill gap analysis completed", "data": result}


@router.post("/jobs/recommend")
def jobs_recommend(req: RecommendRequest) -> dict:
    recs = recommend_jobs(req.resume_text, req.candidate_skills, req.jobs, req.top_k)
    return {"success": True, "message": "Job recommendations generated", "data": recs}
