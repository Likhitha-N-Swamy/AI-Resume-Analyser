from __future__ import annotations

from datetime import datetime, timezone
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException

from app.core.dependencies import get_current_user
from app.models.schemas import (
    JobSkillsRequest,
    JobSkillsResponse,
    JobSubmitRequest,
    JobSubmitResponse,
)
from app.services.ats import calculate_ats_match
from app.services.job_service import extract_required_skills
from app.services.openai_suggestions import generate_resume_improvement_suggestions
from app.services.resume_service import get_resume
from app.utils.hashing import sha256_text
from app.utils.mongodb import get_db

router = APIRouter(prefix="/jobs")


@router.post("/skills", response_model=JobSkillsResponse)
async def job_skills(
    payload: JobSkillsRequest,
    _user: Annotated[dict, Depends(get_current_user)],
):
    jd = payload.job_description.strip()
    if not jd:
        raise HTTPException(status_code=400, detail="Job description cannot be empty.")
    skills = extract_required_skills(jd)
    return JobSkillsResponse(job_description=jd, required_skills=skills)


@router.post("/submit", response_model=JobSubmitResponse)
async def submit_job_description(
    payload: JobSubmitRequest,
    user: Annotated[dict, Depends(get_current_user)],
):
    doc = await get_resume(payload.resume_id, user_id=user["user_id"])
    if not doc:
        raise HTTPException(
            status_code=404,
            detail="Resume not found or you do not have access.",
        )

    jd = payload.job_description.strip()
    if not jd:
        raise HTTPException(status_code=400, detail="Job description cannot be empty.")

    required_skills = extract_required_skills(jd)
    extracted_skills = doc.get("skills", [])

    ats = calculate_ats_match(extracted_skills, required_skills)

    suggestions = generate_resume_improvement_suggestions(
        resume_content=doc.get("resume_text", ""),
        missing_skills=ats.get("missing_skills", []),
        job_description=jd,
        max_suggestions=8,
    )

    db = get_db()
    await db["jobs"].insert_one(
        {
            "created_at": datetime.now(timezone.utc),
            "user_id": user["user_id"],
            "resume_id": doc["_id"],
            "job_description": jd,
            "job_sha256": sha256_text(jd),
            "ats_score": ats.get("score"),
        }
    )

    return JobSubmitResponse(
        resume_id=payload.resume_id,
        resume_text=doc.get("resume_text", ""),
        extracted_skills=extracted_skills,
        job_description=jd,
        required_skills=required_skills,
        ats=ats,
        suggestions=suggestions,
    )
