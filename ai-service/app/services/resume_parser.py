from io import BytesIO
from app.services.text_preprocessor import detect_sections, normalize_text

try:
    import fitz  # PyMuPDF
except ImportError:
    fitz = None

try:
    from docx import Document as DocxDocument
except ImportError:
    DocxDocument = None


def parse_resume_bytes(file_bytes: bytes, filename: str) -> dict:
    """Extract readable text and structured sections from PDF or DOCX bytes."""
    if not file_bytes:
        raise ValueError("Uploaded file is empty.")

    lower_name = (filename or "").lower()
    if lower_name.endswith(".pdf"):
        text = _extract_pdf_text(file_bytes)
        file_type = "PDF"
    elif lower_name.endswith(".docx"):
        text = _extract_docx_text(file_bytes)
        file_type = "DOCX"
    else:
        raise ValueError("Unsupported file format. Only PDF and DOCX are supported.")

    normalized = normalize_text(text)
    if not normalized or len(normalized) < 20:
        return {
            "file_type": file_type,
            "readable": False,
            "raw_text": normalized,
            "sections": {},
            "warning": (
                "No sufficient extractable text found. If this is a scanned PDF, "
                "please upload a text-readable PDF or DOCX resume (OCR is not enabled)."
            ),
        }

    return {
        "file_type": file_type,
        "readable": True,
        "raw_text": normalized,
        "sections": detect_sections(normalized),
        "warning": None,
    }


def _extract_pdf_text(file_bytes: bytes) -> str:
    if not file_bytes.startswith(b"%PDF"):
        raise ValueError("Invalid PDF signature.")

    if fitz is not None:
        try:
            doc = fitz.open(stream=file_bytes, filetype="pdf")
            if doc.is_encrypted:
                raise ValueError("Password-protected PDF files are not supported.")
            pages = [page.get_text("text") for page in doc]
            doc.close()
            return "\n".join(pages)
        except ValueError:
            raise
        except Exception as exc:
            raise ValueError(f"Failed to parse PDF document: {exc}") from exc

    # Honest fallback when PyMuPDF is not installed: never fabricate text
    raise ValueError(
        "PyMuPDF (fitz) is not installed in the current Python environment. "
        "Install PyMuPDF to enable PDF text extraction, or upload a DOCX file."
    )


def _extract_docx_text(file_bytes: bytes) -> str:
    if not file_bytes.startswith(b"PK\x03\x04"):
        raise ValueError("Invalid DOCX file signature.")
    if DocxDocument is None:
        raise ValueError("python-docx is not installed in the current Python environment.")

    try:
        doc = DocxDocument(BytesIO(file_bytes))
        paragraphs = [p.text for p in doc.paragraphs if p.text and p.text.strip()]
        for table in doc.tables:
            for row in table.rows:
                row_text = " | ".join(cell.text.strip() for cell in row.cells if cell.text.strip())
                if row_text:
                    paragraphs.append(row_text)
        return "\n".join(paragraphs)
    except Exception as exc:
        raise ValueError(f"Failed to parse DOCX document: {exc}") from exc
