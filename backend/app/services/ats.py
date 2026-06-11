from __future__ import annotations


# 🔥 Skill mapping (synonyms / equivalents)
SKILL_MAP = {
    "django": ["fastapi", "flask"],
    "fastapi": ["django", "flask"],
    "gcp": ["google cloud platform"],
    "google cloud platform": ["gcp"],
    "ml": ["machine learning"],
    "machine learning": ["ml"],
    "rest api": ["rest apis", "api"],
    "rest apis": ["rest api", "api"],

    # 🔥 extra improvements
    "javascript": ["js"],
    "react": ["react.js"],
    "node": ["node.js"],
    "mongodb": ["mongo"],
    "sql": ["mysql", "postgresql"],
}


# 🔹 Normalize skill
def _norm(s: str) -> str:
    return (s or "").strip().lower()


# 🔥 Smart skill match
def is_skill_match(skill: str, skill_set: set[str]) -> bool:
    skill = _norm(skill)

    # ✅ direct match
    if skill in skill_set:
        return True

    # ✅ synonym match
    if skill in SKILL_MAP:
        for alt in SKILL_MAP[skill]:
            if alt in skill_set:
                return True

    # ✅ reverse mapping check
    for key, values in SKILL_MAP.items():
        if skill in values and key in skill_set:
            return True

    # Light fuzzy match: substring only for longer tokens (reduces false positives)
    if len(skill) < 4:
        return False
    for s in skill_set:
        if len(s) < 4:
            continue
        if skill != s and (skill in s or s in skill):
            return True

    return False


# 🔥 Fix extra skills logic
def is_extra_skill(skill: str, req_set: set[str]) -> bool:
    for r in req_set:
        if is_skill_match(r, {skill}):
            return False
    return True


# 🔹 Compute ATS score
def compute_ats_score(required_skills: list[str], resume_skills: list[str]) -> float:
    req = {_norm(s) for s in required_skills if _norm(s)}
    res = {_norm(s) for s in resume_skills if _norm(s)}

    if not req:
        return 0.0

    matched = {s for s in req if is_skill_match(s, res)}
    score = (len(matched) / len(req)) * 100.0

    return round(score, 1)


# 🔹 Find matched + missing skills
def diff_skills(required_skills: list[str], resume_skills: list[str]) -> tuple[list[str], list[str]]:
    req = [_norm(s) for s in required_skills if _norm(s)]
    res = {_norm(s) for s in resume_skills if _norm(s)}

    matched = []
    missing = []
    seen_req: set[str] = set()

    for s in req:
        if s in seen_req:
            continue
        seen_req.add(s)

        if is_skill_match(s, res):
            matched.append(s)
        else:
            missing.append(s)

    return matched, missing


# 🔹 Main ATS function
def calculate_ats_match(
    resume_skills: list[str],
    job_required_skills: list[str],
) -> dict:

    req_list = [_norm(s) for s in job_required_skills if _norm(s)]
    res_list = [_norm(s) for s in resume_skills if _norm(s)]

    req_set = set(req_list)
    res_set = set(res_list)

    matched_skills, missing_skills = diff_skills(req_list, res_list)

    # 🔥 improved extra skills
    extra_skills: list[str] = []
    seen_extra: set[str] = set()

    for s in res_list:
        if s in seen_extra:
            continue
        seen_extra.add(s)

        if is_extra_skill(s, req_set):
            extra_skills.append(s)

    score = compute_ats_score(req_list, res_list)

    return {
        "score": score,
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "extra_skills": extra_skills,
        "counts": {
            "required_total": len({s for s in req_list}),
            "resume_total": len({s for s in res_list}),
            "matched_total": len(matched_skills),
            "missing_total": len(missing_skills),
            "extra_total": len(extra_skills),
        },
    }