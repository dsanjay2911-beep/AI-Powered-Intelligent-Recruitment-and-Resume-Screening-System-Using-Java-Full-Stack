from app.services.career_roadmap import generate_career_roadmap


def analyze_skill_gap(
    extracted_skills: list[str],
    required_skills: list[str],
    preferred_skills: list[str] | None = None,
) -> dict:
    """Compare extracted resume skills against required and preferred job skills."""
    preferred_skills = preferred_skills or []
    resume_lower = {s.lower(): s for s in extracted_skills}

    matched_required = [s for s in required_skills if s.lower() in resume_lower]
    missing_required = [s for s in required_skills if s.lower() not in resume_lower]

    matched_preferred = [s for s in preferred_skills if s.lower() in resume_lower]
    missing_preferred = [s for s in preferred_skills if s.lower() not in resume_lower]

    job_lower = {s.lower() for s in required_skills + preferred_skills}
    additional = [s for s in extracted_skills if s.lower() not in job_lower]

    coverage = (
        round((len(matched_required) / len(required_skills)) * 100.0, 2)
        if required_skills
        else None
    )

    return {
        "matched_required_skills": matched_required,
        "missing_or_unverified_required_skills": missing_required,
        "matched_preferred_skills": matched_preferred,
        "missing_or_unverified_preferred_skills": missing_preferred,
        "additional_skills": additional,
        "required_skill_coverage_pct": coverage,
        "note": (
            "Skills without supporting evidence indicate the term was not found in the resume text — "
            "this does not prove the candidate lacks the skill."
        ),
        "career_roadmap": generate_career_roadmap(missing_required),
    }
