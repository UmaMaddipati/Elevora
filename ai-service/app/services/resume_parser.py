from fastapi import UploadFile
import tempfile
import os
from typing import Tuple

import pdfplumber
import docx


def _extract_from_pdf(path: str) -> str:
    text = ""
    with pdfplumber.open(path) as pdf:
        for page in pdf.pages:
            text += page.extract_text() or ""
            text += "\n"
    return text


def _extract_from_docx(path: str) -> str:
    doc = docx.Document(path)
    text = "\n".join(p.text for p in doc.paragraphs)
    return text


async def extract_text_from_file(file: UploadFile) -> str:
    """
    Save uploaded file to a temp path and extract text depending on type.
    Supports PDF and DOCX. Falls back to binary decode for unknown types.
    """
    suffix = os.path.splitext(file.filename)[1].lower()

    # Write to temp file
    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
        contents = await file.read()
        tmp.write(contents)
        tmp_path = tmp.name

    try:
        if suffix == ".pdf":
            return _extract_from_pdf(tmp_path)
        if suffix in (".docx", ".doc"):
            return _extract_from_docx(tmp_path)

        # Fallback: try to decode as text
        return contents.decode("utf-8", errors="ignore")
    finally:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)


