from __future__ import annotations

from datetime import datetime, timezone

from bson import ObjectId

from app.services.skill_extractor import extract_skills
from app.utils.hashing import sha256_text
from app.utils.mongodb import get_db


async def create_resume(*, user_id: str, filename: str, resume_text: str) -> dict:
    skills = extract_skills(resume_text)
    doc = {
        "created_at": datetime.now(timezone.utc),
        "user_id": user_id,
        "filename": filename,
        "resume_text": resume_text,
        "skills": skills,
        "sha256": sha256_text(resume_text),
    }
    db = get_db()
    res = await db["resumes"].insert_one(doc)
    doc["_id"] = res.inserted_id
    return doc


async def get_resume(resume_id: str, user_id: str | None = None) -> dict | None:
    try:
        oid = ObjectId(resume_id)
    except Exception:
        return None
    db = get_db()
    query: dict = {"_id": oid}
    if user_id is not None:
        query["user_id"] = user_id
    return await db["resumes"].find_one(query)
