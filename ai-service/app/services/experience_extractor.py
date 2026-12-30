import re

DATE_RANGE_PATTERN = re.compile(
    r"\b((?:19|20)\d{2})\s*(?:[-–—]|to)\s*((?:19|20)\d{2}|present|current)\b",
    flags=re.IGNORECASE,
)


def extract_experience(sections: dict[str, str]) -> dict:
    """Extract experience lines strictly from the experience section (never counts education as work)."""
    exp_text = sections.get("experience", "")
    if not exp_text:
        return {
            "entries": [],
            "estimated_years": None,
            "note": "No explicit work experience section detected. Fresh graduates are not assigned fabricated experience.",
        }

    lines = [ln.strip() for ln in exp_text.split("\n") if ln.strip()]
    entries: list[str] = lines[:8]
    year_spans: list[tuple[int, int]] = []
    current_year = 2026

    for line in lines:
        for match in DATE_RANGE_PATTERN.finditer(line):
            start = int(match.group(1))
            end_raw = match.group(2).lower()
            end = current_year if end_raw in ("present", "current") else int(end_raw)
            if 1990 <= start <= end <= current_year + 1:
                year_spans.append((start, end))

    # Merge overlapping spans to avoid double-counting
    merged: list[tuple[int, int]] = []
    for span in sorted(year_spans):
        if not merged or span[0] > merged[-1][1]:
            merged.append(span)
        else:
            merged[-1] = (merged[-1][0], max(merged[-1][1], span[1]))

    estimated = sum(end - start for start, end in merged) if merged else None
    return {
        "entries": entries,
        "estimated_years": estimated,
        "note": (
            "Estimated from non-overlapping year spans inside the Experience section."
            if estimated is not None
            else "Experience text found, but complete date ranges were unavailable."
        ),
    }
