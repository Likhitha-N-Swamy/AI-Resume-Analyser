from __future__ import annotations

import re
from functools import lru_cache

import spacy
from spacy.matcher import PhraseMatcher

from app.core.config import settings
from app.services.skill_extractor import extract_skills


_CONTEXT_TRIGGERS = (
    "experience with",
    "proficient in",
    "proficiency in",
    "knowledge of",
    "familiar with",
    "familiarity with",
    "hands-on with",
    "hands on with",
    "must have",
    "required",
    "requirements",
    "technologies",
    "tools",
    "tech stack",
    "stack",
)


_SPLIT_RE = re.compile(r"\s*(?:,|/|;|\||\band\b|\bor\b)\s*", re.I)
_ACRONYM_RE = re.compile(r"^[A-Z]{2,10}$")
_TECH_TOKEN_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9.+#_-]{1,25}$")


def _norm(s: str) -> str:
    s = (s or "").strip()
    s = re.sub(r"\s+", " ", s)
    return s.lower()


def _looks_like_skill(s: str) -> bool:
    if not s:
        return False
    if len(s) < 2 or len(s) > 40:
        return False
    if re.fullmatch(r"[\W_]+", s):
        return False
    # Avoid very generic words
    if s.lower() in {"tools", "technology", "technologies", "stack", "requirements", "required", "skills"}:
        return False
    return True


@lru_cache(maxsize=1)
def _jd_nlp_and_matcher():
    """
    Lightweight spaCy pipeline (tokenization only) + PhraseMatcher for common tool/tech cues.
    """
    nlp = spacy.load(settings.spacy_model, disable=["parser", "ner", "tagger", "lemmatizer", "attribute_ruler"])
    matcher = PhraseMatcher(nlp.vocab, attr="LOWER")
    patterns = [nlp.make_doc(p) for p in _CONTEXT_TRIGGERS]
    matcher.add("CTX", patterns)
    return nlp, matcher


def analyze_job_description(job_description: str, *, max_skills: int = 200) -> list[str]:
    """
    Extract required skills (technical skills / tools / technologies) from a job description.

    NLP approach:
    - spaCy PhraseMatcher on a seeded skill dictionary (via `extract_skills`)
    - spaCy tokenization + context-window parsing after trigger phrases (e.g., "experience with ...")
    - heuristic tech token harvesting (acronyms like AWS, tools like GitHub, tech tokens like C++, Node.js)
    """
    jd = (job_description or "").strip()
    if not jd:
        return []

    # 1) High-precision matches from our skills dictionary
    seed_hits = extract_skills(jd, max_skills=max_skills)

    # 2) Context-based extraction: capture text after "experience with", "tools", etc.
    nlp, ctx_matcher = _jd_nlp_and_matcher()
    doc = nlp(jd)
    ctx_matches = sorted(ctx_matcher(doc), key=lambda m: (m[1], m[2]))

    candidates: list[str] = []
    for _, start, end in ctx_matches:
        # Take a window after the trigger phrase up to punctuation/newline-ish
        window = doc[end : min(len(doc), end + 24)].text
        window = re.split(r"[\n\r•\-\u2022:]", window, maxsplit=1)[0]
        window = re.split(r"[.()]", window, maxsplit=1)[0]
        window = window.strip()
        if not window:
            continue

        for part in _SPLIT_RE.split(window):
            part = part.strip().strip(".")
            if not part:
                continue
            # Trim leading filler
            part = re.sub(r"^(?:strong|solid|deep|good|excellent)\s+", "", part, flags=re.I).strip()
            if _looks_like_skill(part):
                candidates.append(part)

    # 3) Heuristic harvesting: acronyms + techy tokens
    tokens: list[str] = []
    for t in doc:
        if t.is_space:
            continue
        raw = t.text.strip()
        if not raw:
            continue
        if _ACRONYM_RE.match(raw):
            tokens.append(raw)
            continue
        if _TECH_TOKEN_RE.match(raw) and any(ch in raw for ch in (".", "+", "#")):
            tokens.append(raw)

    # Normalize + merge
    merged = []
    seen: set[str] = set()

    def add(x: str):
        nx = _norm(x)
        if not _looks_like_skill(nx):
            return
        if nx in seen:
            return
        seen.add(nx)
        merged.append(nx)

    for s in seed_hits:
        add(s)
    for s in candidates:
        add(s)
    for s in tokens:
        add(s)

    return merged[:max_skills]


# Backwards-compatible alias used by routers
def extract_required_skills(job_description: str) -> list[str]:
    return analyze_job_description(job_description)

