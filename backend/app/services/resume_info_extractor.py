from __future__ import annotations

import re
from dataclasses import dataclass
from functools import lru_cache
from typing import Any

import spacy
from spacy.matcher import PhraseMatcher

from app.core.config import settings
from app.services.skill_extractor import extract_skills


SECTION_ALIASES: dict[str, str] = {
    "education": "education",
    "academics": "education",
    "academic background": "education",
    "experience": "experience",
    "work experience": "experience",
    "professional experience": "experience",
    "employment": "experience",
    "certifications": "certifications",
    "certification": "certifications",
    "licenses": "certifications",
    "licenses & certifications": "certifications",
}


DEGREE_PATTERNS: list[re.Pattern[str]] = [
    re.compile(r"\b(b\.?s\.?|bsc|bachelors?|bachelor of)\b", re.I),
    re.compile(r"\b(m\.?s\.?|msc|masters?|master of|mba)\b", re.I),
    re.compile(r"\b(ph\.?d\.?|doctorate)\b", re.I),
    re.compile(r"\b(b\.?e\.?|beng|b\.?tech|m\.?tech)\b", re.I),
]


DATE_RANGE_RE = re.compile(
    r"\b("
    r"(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\s+\d{4}"
    r"|\d{4}"
    r")\s*[-–—to]+\s*(present|current|"
    r"(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\s+\d{4}"
    r"|\d{4}"
    r")\b",
    re.I,
)


@dataclass(frozen=True)
class EducationItem:
    degree: str | None
    field: str | None
    institution: str | None
    dates: str | None
    text: str


@dataclass(frozen=True)
class ExperienceItem:
    title: str | None
    company: str | None
    dates: str | None
    location: str | None
    highlights: list[str]
    text: str


@lru_cache(maxsize=1)
def _nlp():
    """
    Use spaCy NER + sentence segmentation for information extraction.
    """
    try:
        nlp = spacy.load(settings.spacy_model)
    except OSError as e:
        raise RuntimeError(
            f"spaCy model '{settings.spacy_model}' is not installed. "
            f"Run: python -m spacy download {settings.spacy_model}"
        ) from e

    if "sentencizer" not in nlp.pipe_names:
        nlp.add_pipe("sentencizer", first=True)
    return nlp


@lru_cache(maxsize=1)
def _cert_matcher() -> tuple[Any, PhraseMatcher]:
    nlp = _nlp()
    matcher = PhraseMatcher(nlp.vocab, attr="LOWER")

    cert_phrases = [
        "aws certified solutions architect",
        "aws certified developer",
        "aws certified cloud practitioner",
        "microsoft certified: azure fundamentals",
        "microsoft certified: azure developer associate",
        "microsoft certified: azure solutions architect expert",
        "google cloud professional cloud architect",
        "google cloud associate cloud engineer",
        "pmp",
        "project management professional",
        "certified scrum master",
        "professional scrum master",
        "itil",
        "ccna",
        "comptia security+",
        "comptia network+",
        "comptia a+",
        "ckad",
        "cka",
        "terraform associate",
    ]
    matcher.add("CERTS", [nlp.make_doc(p) for p in cert_phrases])
    return nlp, matcher


def _normalize_heading(line: str) -> str:
    line = re.sub(r"[:\-–—]+$", "", line.strip())
    line = re.sub(r"\s+", " ", line)
    return line.lower()


def split_sections(text: str) -> dict[str, str]:
    """
    Best-effort section splitting based on common headings.
    Returns a map of canonical section -> section text.
    """
    lines = [ln.rstrip() for ln in (text or "").splitlines()]
    sections: dict[str, list[str]] = {}
    current: str | None = None

    for ln in lines:
        stripped = ln.strip()
        if not stripped:
            if current:
                sections.setdefault(current, []).append("")
            continue

        # Detect "heading-like" lines (short, mostly letters/spaces, often uppercase)
        heading_like = (
            len(stripped) <= 60
            and re.fullmatch(r"[A-Za-z][A-Za-z\s&/,\-]+[:]*", stripped) is not None
            and (stripped.isupper() or stripped.istitle() or stripped.endswith(":"))
        )

        if heading_like:
            normalized = _normalize_heading(stripped)
            canonical = SECTION_ALIASES.get(normalized)
            if canonical:
                current = canonical
                sections.setdefault(current, [])
                continue

        if current is not None:
            sections.setdefault(current, []).append(stripped)

    return {k: "\n".join(v).strip() for k, v in sections.items() if "\n".join(v).strip()}


def _dedupe_keep_order(items: list[str]) -> list[str]:
    out: list[str] = []
    seen: set[str] = set()
    for x in items:
        t = (x or "").strip()
        if not t:
            continue
        key = t.lower()
        if key in seen:
            continue
        seen.add(key)
        out.append(t)
    return out


def extract_education(text: str) -> list[dict[str, Any]]:
    nlp = _nlp()
    sections = split_sections(text)
    edu_text = sections.get("education", text)

    doc = nlp(edu_text)
    items: list[EducationItem] = []

    for sent in doc.sents:
        s = sent.text.strip()
        if not s:
            continue

        degree = None
        for pat in DEGREE_PATTERNS:
            m = pat.search(s)
            if m:
                degree = m.group(0)
                break

        if not degree and "university" not in s.lower() and "college" not in s.lower():
            continue

        ents = list(sent.ents)
        institution = next((e.text for e in ents if e.label_ == "ORG"), None)
        dates = next((e.text for e in ents if e.label_ == "DATE"), None)
        if dates is None:
            mdr = DATE_RANGE_RE.search(s)
            dates = mdr.group(0) if mdr else None

        # Field of study: heuristic "in X" / "of X"
        field = None
        mfield = re.search(r"\b(in|of)\s+([A-Za-z][A-Za-z &/]+)\b", s, re.I)
        if mfield:
            field = mfield.group(2).strip()

        items.append(
            EducationItem(
                degree=degree,
                field=field,
                institution=institution,
                dates=dates,
                text=s,
            )
        )

    # Merge duplicates by text
    out: list[dict[str, Any]] = []
    seen: set[str] = set()
    for it in items:
        key = it.text.lower()
        if key in seen:
            continue
        seen.add(key)
        out.append(
            {
                "degree": it.degree,
                "field": it.field,
                "institution": it.institution,
                "dates": it.dates,
                "raw": it.text,
            }
        )
    return out


def extract_certifications(text: str) -> list[str]:
    sections = split_sections(text)
    cert_text = sections.get("certifications", text)

    nlp, matcher = _cert_matcher()
    doc = nlp(cert_text)
    hits: list[str] = []

    for _, start, end in matcher(doc):
        hits.append(doc[start:end].text.strip())

    # Line-based fallback: include lines that look like certs
    for ln in cert_text.splitlines():
        l = ln.strip()
        if not l:
            continue
        if re.search(r"\b(certified|certification|certificate|license)\b", l, re.I):
            hits.append(l)

    return _dedupe_keep_order(hits)


def extract_experience(text: str) -> list[dict[str, Any]]:
    nlp = _nlp()
    sections = split_sections(text)
    exp_text = sections.get("experience", text)

    # Split into blocks by blank lines, then parse each block with spaCy.
    blocks = [b.strip() for b in re.split(r"\n\s*\n+", exp_text) if b.strip()]
    results: list[ExperienceItem] = []

    for block in blocks[:40]:
        doc = nlp(block)
        ents = list(doc.ents)
        company = next((e.text for e in ents if e.label_ == "ORG"), None)
        location = next((e.text for e in ents if e.label_ in ("GPE", "LOC")), None)

        dates = None
        for e in ents:
            if e.label_ == "DATE":
                dates = e.text
                break
        if dates is None:
            mdr = DATE_RANGE_RE.search(block)
            dates = mdr.group(0) if mdr else None

        # Title: take first line that isn't just dates/location/company-ish
        first_line = block.splitlines()[0].strip()
        title = first_line if first_line and len(first_line) <= 120 else None

        highlights: list[str] = []
        for sent in doc.sents:
            s = sent.text.strip()
            if not s:
                continue
            if len(s) < 25:
                continue
            # Prefer bullet-ish sentences
            if s.startswith(("-", "•", "*")) or re.search(r"\b(led|built|developed|designed|improved|reduced|increased|optimized)\b", s, re.I):
                highlights.append(s.lstrip("-•* ").strip())
        highlights = highlights[:6]

        # Skip blocks that don't look like work history (no org/date and too short)
        if not company and not dates and len(block) < 80:
            continue

        results.append(
            ExperienceItem(
                title=title,
                company=company,
                dates=dates,
                location=location,
                highlights=highlights,
                text=block,
            )
        )

    out: list[dict[str, Any]] = []
    for it in results:
        out.append(
            {
                "title": it.title,
                "company": it.company,
                "dates": it.dates,
                "location": it.location,
                "highlights": it.highlights,
                "raw": it.text,
            }
        )
    return out


def extract_resume_information(resume_text: str) -> dict[str, Any]:
    """
    Main entry point.
    Returns a JSON-serializable dict.
    """
    resume_text = (resume_text or "").strip()
    return {
        "skills": extract_skills(resume_text),
        "education": extract_education(resume_text),
        "experience": extract_experience(resume_text),
        "certifications": extract_certifications(resume_text),
    }

