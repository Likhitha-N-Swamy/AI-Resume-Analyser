from __future__ import annotations

from io import BytesIO


def extract_text_from_pdf_bytes(pdf_bytes: bytes) -> str:
    """
    Primary extractor: PyPDF (pure python, fast).
    If you later add pdfplumber, you can swap/extend this implementation.
    """
    from pypdf import PdfReader

    reader = PdfReader(BytesIO(pdf_bytes))
    parts: list[str] = []
    for page in reader.pages:
        txt = page.extract_text() or ""
        txt = txt.replace("\x00", " ").strip()
        if txt:
            parts.append(txt)
    return "\n".join(parts).strip()

