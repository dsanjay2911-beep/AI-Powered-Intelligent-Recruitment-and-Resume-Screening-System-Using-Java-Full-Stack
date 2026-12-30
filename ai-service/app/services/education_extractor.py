import re

DEGREE_PATTERNS = [
    r"\bB\.?\s*Tech\b", r"\bB\.?\s*E\.?\b", r"\bM\.?\s*Tech\b", r"\bM\.?\s*E\.?\b",
    r"\bMCA\b", r"\bBCA\b", r"\bB\.?\s*Sc\.?\b", r"\bM\.?\s*Sc\.?\b", r"\bPh\.?\s*D\.?\b",
    r"\bBachelor(?:'s)?\s+(?:of|in)\s+[A-Za-z\s]+", r"\bMaster(?:'s)?\s+(?:of|in)\s+[A-Za-z\s]+",
]


def extract_education(sections: dict[str, str], raw_text: str) -> list[dict]:
    """Extract degree lines from the education section (never fabricates missing fields)."""
    source = sections.get("education") or raw_text
    if not source:
        return []

    records: list[dict] = []
    seen: set[str] = set()
    for line in source.split("\n"):
        cleaned = line.strip()
        if not cleaned or len(cleaned) < 3:
            continue
        for pat in DEGREE_PATTERNS:
            if re.search(pat, cleaned, flags=re.IGNORECASE):
                key = cleaned.lower()
                if key not in seen:
                    seen.add(key)
                    year_match = re.findall(r"\b(?:19|20)\d{2}\b", cleaned)
                    records.append({
                        "summary": cleaned[:200],
                        "years": year_match,
                    })
                break
    return records[:5]
