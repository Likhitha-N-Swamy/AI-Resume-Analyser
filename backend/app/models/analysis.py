from __future__ import annotations

from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field


class AnalysisResult(BaseModel):
    ats_score: float = Field(ge=0, le=100)
    extracted_skills: list[str]
    required_skills: list[str]
    matched_skills: list[str]
    missing_skills: list[str]
    suggestions: list[str]


class AnalysisDocument(BaseModel):
    id: str | None = None
    created_at: datetime
    resume_sha256: str
    job_sha256: str
    resume_text: str
    job_description: str
    result: AnalysisResult

