from __future__ import annotations

import json
import re
from functools import lru_cache
from pathlib import Path

import spacy
from spacy.matcher import PhraseMatcher

from app.core.config import settings


def _normalize_skill(s: str) -> str:
    s = s.strip().lower()
    s = re.sub(r"\s+", " ", s)
    s = re.sub(r"[.,;:]+$", "", s)
    return s


# Map common JD phrasing → canonical seed skill (synonym / normalization)
_CANONICAL_ALIASES: dict[str, str] = {
    "rest apis": "rest api",
    "restful api": "rest api",
    "restful apis": "rest api",
    "restful web services": "rest api",
    "js": "javascript",
    "react.js": "react",
    "reactjs": "react",
    "node.js": "node.js",
    "nodejs": "node.js",
    "postgres": "postgresql",
    "mongo": "mongodb",
    "gcp": "gcp",
    "google cloud": "gcp",
    "aws cloud": "aws",
    "ci cd": "ci/cd",
    "cicd": "ci/cd",
}


def canonicalize_skill(skill: str) -> str:
    s = _normalize_skill(skill)
    return _CANONICAL_ALIASES.get(s, s)


@lru_cache(maxsize=1)
def _load_skill_list() -> list[str]:
    seed_path = Path(__file__).resolve().parents[1] / "data" / "skills_seed.json"
    raw = json.loads(seed_path.read_text(encoding="utf-8"))
    skills = [_normalize_skill(x) for x in raw.get("skills", []) if isinstance(x, str)]
    # Deduplicate while preserving order
    seen: set[str] = set()
    out: list[str] = []
    for s in skills:
        if s and s not in seen:
            seen.add(s)
            out.append(s)
    return out


@lru_cache(maxsize=1)
def _get_nlp_and_matcher():
    # Disable heavy components for speed; we only need tokenizer.
    nlp = spacy.load(settings.spacy_model, disable=["parser", "ner", "tagger", "lemmatizer", "attribute_ruler"])
    matcher = PhraseMatcher(nlp.vocab, attr="LOWER")
    patterns = [nlp.make_doc(s) for s in _load_skill_list()]
    matcher.add("SKILLS", patterns)
    return nlp, matcher


def extract_skills(text: str, *, max_skills: int = 150) -> list[str]:
    text = (text or "").strip()
    if not text:
        return []

    nlp, matcher = _get_nlp_and_matcher()
    doc = nlp(text)
    matches = matcher(doc)

    found: list[str] = []
    seen: set[str] = set()
    for _, start, end in sorted(matches, key=lambda m: (m[1], m[2])):
        span = doc[start:end].text
        norm = canonicalize_skill(span)
        if norm and norm not in seen:
            seen.add(norm)
            found.append(norm)
        if len(found) >= max_skills:
            break

    return found

