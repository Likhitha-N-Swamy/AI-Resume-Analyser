from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class ResumeUploadResponse(BaseModel):
    resume_id: str
    filename: str
    created_at: datetime
    resume_text: str
    skills: list[str]


class JobSkillsRequest(BaseModel):
    job_description: str = Field(min_length=1)


class JobSkillsResponse(BaseModel):
    job_description: str
    required_skills: list[str]


class JobSubmitRequest(BaseModel):
    resume_id: str = Field(min_length=1)
    job_description: str = Field(min_length=1)

class AtsMatch(BaseModel):
    model_config = ConfigDict(extra="ignore")

    score: float = Field(ge=0, le=100)
    matched_skills: list[str]
    missing_skills: list[str]
    extra_skills: list[str]
    counts: dict[str, int] | None = None


class JobSubmitResponse(BaseModel):
    resume_id: str
    resume_text: str
    extracted_skills: list[str]
    job_description: str
    required_skills: list[str]
    ats: AtsMatch
    suggestions: list[str]
