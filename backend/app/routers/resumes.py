from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile

from app.core.dependencies import get_current_user
from app.models.schemas import ResumeUploadResponse
from app.services.resume_service import create_resume, get_resume
from app.utils.pdf import extract_text_from_pdf_bytes

router = APIRouter(prefix="/resumes")


@router.post("/upload", response_model=ResumeUploadResponse)
async def upload_resume(
    user: Annotated[dict, Depends(get_current_user)],
    resume_pdf: UploadFile = File(...),
):
    if resume_pdf.content_type not in ("application/pdf", "application/x-pdf"):
        raise HTTPException(status_code=400, detail="Please upload a PDF file.")

    pdf_bytes = await resume_pdf.read()
    if not pdf_bytes:
        raise HTTPException(status_code=400, detail="Empty PDF upload.")

    resume_text = extract_text_from_pdf_bytes(pdf_bytes)
    if not resume_text:
        raise HTTPException(
            status_code=400,
            detail="Could not extract text from PDF. Try a text-based PDF.",
        )

    doc = await create_resume(
        user_id=user["user_id"],
        filename=resume_pdf.filename or "resume.pdf",
        resume_text=resume_text,
    )

    return ResumeUploadResponse(
        resume_id=str(doc["_id"]),
        filename=doc["filename"],
        created_at=doc["created_at"],
        resume_text=doc["resume_text"],
        skills=doc["skills"],
    )


@router.get("/{resume_id}")
async def fetch_resume(
    resume_id: str,
    user: Annotated[dict, Depends(get_current_user)],
):
    doc = await get_resume(resume_id, user_id=user["user_id"])
    if not doc:
        raise HTTPException(status_code=404, detail="Resume not found")

    return {
        "resume_id": resume_id,
        "created_at": doc.get("created_at"),
        "filename": doc.get("filename"),
        "resume_text": doc.get("resume_text"),
        "skills": doc.get("skills", []),
    }
