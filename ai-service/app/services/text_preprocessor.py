import re
import unicodedata

SECTION_HEADERS = {
    "summary": [r"professional\s+summary", r"career\s+objective", r"objective", r"summary", r"profile"],
    "skills": [r"technical\s+skills", r"core\s+skills", r"skills", r"technologies", r"tech\s+stack"],
    "education": [r"education", r"academic\s+background", r"qualifications"],
    "experience": [r"work\s+experience", r"professional\s+experience", r"employment\s+history", r"experience", r"internships?"],
    "projects": [r"projects?", r"academic\s+projects?", r"personal\s+projects?"],
    "certifications": [r"certifications?", r"licenses?\s*&\s*certifications?", r"courses?"],
    "achievements": [r"achievements?", r"awards?", r"honors?"],
}


def normalize_text(text: str) -> str:
    """Normalize unicode, whitespace, and bullets while preserving technical symbols like C++, C#, .NET, Node.js."""
    if not text:
        return ""
    text = unicodedata.normalize("NFKC", text)
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    text = re.sub(r"[\u2022\u2023\u25E6\u2043\u2219\t]+", " ", text)
    text = re.sub(r"[ ]{2,}", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def clean_for_ml(text: str) -> str:
    """Lightweight preprocessing for TF-IDF vectorization preserving tech tokens."""
    normalized = normalize_text(text).lower()
    # Strip basic email/phone PII before ML inference
    normalized = re.sub(r"\b[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}\b", " ", normalized)
    normalized = re.sub(r"\b(?:\+?\d[\d\s\-]{7,15}\d)\b", " ", normalized)
    # Keep alphanumeric, +, #, ., -, spaces
    normalized = re.sub(r"[^a-z0-9+#.\-\s]", " ", normalized)
    normalized = re.sub(r"\s+", " ", normalized)
    return normalized.strip()


def strip_personal_identifiers(text: str) -> str:
    """Remove emails and phone numbers before semantic matching."""
    cleaned = re.sub(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b", "[email]", text)
    cleaned = re.sub(r"\b(?:\+?\d[\d\s\-]{7,15}\d)\b", "[phone]", cleaned)
    return normalize_text(cleaned)


def detect_sections(text: str) -> dict[str, str]:
    """Split resume text into common sections using heading regexes."""
    lines = normalize_text(text).split("\n")
    sections: dict[str, list[str]] = {"general": []}
    current_section = "general"

    for line in lines:
        stripped = line.strip(" :-_")
        matched_section = None
        if 1 <= len(stripped.split()) <= 4:
            for section_key, patterns in SECTION_HEADERS.items():
                if any(re.fullmatch(pat, stripped, flags=re.IGNORECASE) for pat in patterns):
                    matched_section = section_key
                    break
        if matched_section:
            current_section = matched_section
            sections.setdefault(current_section, [])
        else:
            sections.setdefault(current_section, []).append(line)

    return {k: "\n".join(v).strip() for k, v in sections.items() if "\n".join(v).strip()}
