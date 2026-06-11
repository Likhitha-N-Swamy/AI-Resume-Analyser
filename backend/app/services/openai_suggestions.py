from __future__ import annotations

import json
import re

from openai import OpenAI

from app.core.config import settings


def fallback_suggestions(missing_skills: list[str]) -> list[str]:
    suggestions: list[str] = []
    if missing_skills:
        suggestions.append(
            "Add 2–4 bullet points demonstrating experience with: " + ", ".join(missing_skills[:10]) + "."
        )
    suggestions.extend(
        [
            "Mirror key job-description keywords in your summary and recent experience (without keyword stuffing).",
            "Quantify impact (metrics, scale, latency, cost, revenue) for your top 3 projects.",
            "Ensure your skills section groups technologies by category (Languages, Frameworks, Databases, Cloud, Tools).",
        ]
    )
    return suggestions[:8]


def _try_parse_json_array(text: str) -> list[str] | None:
    text = (text or "").strip()
    if not text:
        return None

    # Direct parse
    if text.startswith("["):
        try:
            arr = json.loads(text)
            if isinstance(arr, list) and all(isinstance(x, str) for x in arr):
                return [x.strip() for x in arr if x.strip()]
        except Exception:
            pass

    # Extract first JSON array inside the output (best-effort)
    m = re.search(r"\[[\s\S]*\]", text)
    if not m:
        return None
    try:
        arr = json.loads(m.group(0))
        if isinstance(arr, list) and all(isinstance(x, str) for x in arr):
            return [x.strip() for x in arr if x.strip()]
    except Exception:
        return None
    return None


def generate_suggestions_ai(*, resume_text: str, job_description: str, missing_skills: list[str]) -> list[str]:
    if not settings.openai_api_key:
        return fallback_suggestions(missing_skills)

    client = OpenAI(api_key=settings.openai_api_key)
    prompt = (
        "You are an expert resume reviewer optimizing for ATS and clarity.\n"
        "Given the resume text and job description, return 6-10 concise, actionable suggestions.\n"
        "Focus on: missing skills, measurable outcomes, keyword alignment, and project framing.\n"
        "Respond ONLY as a JSON array of strings.\n\n"
        f"Missing skills (detected): {missing_skills}\n\n"
        f"Job description:\n{job_description}\n\n"
        f"Resume:\n{resume_text}\n"
    )

    resp = client.chat.completions.create(
        model=settings.openai_model,
        messages=[{"role": "user", "content": prompt}],
        temperature=0.4,
    )

    text = (resp.choices[0].message.content or "").strip()
    parsed = _try_parse_json_array(text)
    if parsed:
        return parsed[:10]

    return fallback_suggestions(missing_skills)


def generate_resume_improvement_suggestions(
    *,
    resume_content: str,
    missing_skills: list[str],
    job_description: str,
    max_suggestions: int = 8,
) -> list[str]:
    """
    Generate practical, actionable resume improvement suggestions using OpenAI.

    Input:
    - resume_content: raw resume text
    - missing_skills: skills required by job but missing from resume
    - job_description: raw job description text

    Output:
    - list[str] suggestions (JSON-serializable). Falls back to non-AI suggestions if no API key.
    """
    resume_content = (resume_content or "").strip()
    job_description = (job_description or "").strip()
    missing_skills = [s.strip().lower() for s in (missing_skills or []) if s and s.strip()]

    if not settings.openai_api_key:
        return fallback_suggestions(missing_skills)[:max_suggestions]

    client = OpenAI(api_key=settings.openai_api_key)

    prompt = (
        "You are an expert resume writer optimizing for ATS alignment and hiring-manager clarity.\n"
        "Task: Provide practical, actionable improvements to the resume so it matches the job description better.\n"
        "Constraints:\n"
        "- Return ONLY a JSON array of strings.\n"
        "- Each suggestion must be specific and doable (e.g., what to add/change and where: summary, skills, project bullets).\n"
        "- Avoid generic advice (e.g., 'improve wording').\n"
        "- Do NOT invent experience. If a missing skill is not present, suggest how to truthfully demonstrate it (projects, coursework, labs) or remove if irrelevant.\n"
        f"- Provide {max(4, min(max_suggestions, 10))}-{min(max_suggestions, 10)} suggestions.\n\n"
        f"Missing skills detected: {missing_skills}\n\n"
        f"Job description:\n{job_description[:12000]}\n\n"
        f"Resume:\n{resume_content[:12000]}\n"
    )

    resp = client.chat.completions.create(
        model=settings.openai_model,
        messages=[{"role": "user", "content": prompt}],
        temperature=0.3,
    )

    parsed = _try_parse_json_array((resp.choices[0].message.content or "").strip())
    if parsed:
        return parsed[:max_suggestions]

    return fallback_suggestions(missing_skills)[:max_suggestions]

