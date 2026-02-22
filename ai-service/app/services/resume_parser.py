import io
from fastapi import UploadFile, HTTPException
import pypdf
import docx

async def extract_text_from_file(file: UploadFile) -> str:
    """
    Extract text content from an uploaded file (PDF or DOCX).
    """
    filename = file.filename.lower()
    content = await file.read()
    file_stream = io.BytesIO(content)

    try:
        if filename.endswith(".pdf"):
            return _extract_from_pdf(file_stream)
        elif filename.endswith(".docx"):
            return _extract_from_docx(file_stream)
        elif filename.endswith(".txt"):
            return content.decode("utf-8")
        else:
            raise HTTPException(
                status_code=400, 
                detail="Unsupported file format. Please upload PDF, DOCX, or TXT."
            )
    except Exception as e:
        print(f"Error extracting text from {filename}: {str(e)}")
        raise HTTPException(
            status_code=400,
            detail=f"Could not parse file: {str(e)}"
        )
    finally:
        # Reset file cursor just in case, though we used a copy
        await file.seek(0)

def _extract_from_pdf(stream: io.BytesIO) -> str:
    reader = pypdf.PdfReader(stream)
    text = []
    for page in reader.pages:
        extracted = page.extract_text()
        if extracted:
            text.append(extracted)
    return "\n".join(text)

def _extract_from_docx(stream: io.BytesIO) -> str:
    doc = docx.Document(stream)
    return "\n".join([para.text for para in doc.paragraphs])
