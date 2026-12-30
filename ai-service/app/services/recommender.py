from app.services.semantic_matcher import match_resume_to_job


def recommend_jobs(
    resume_text: str,
    candidate_skills: list[str],
    jobs: list[dict],
    top_k: int = 10,
) -> list[dict]:
    """Rank active published jobs using actual semantic similarity + skill coverage."""
    scored: list[dict] = []
    for job in jobs:
        job_text = f"{job.get('title', '')} {job.get('description', '')} {' '.join(job.get('requiredSkills', []))}"
        result = match_resume_to_job(
            resume_text=resume_text or " ".join(candidate_skills),
            extracted_skills=candidate_skills,
            job_description=job_text,
            required_skills=job.get("requiredSkills", []),
            preferred_skills=job.get("preferredSkills", []),
        )
        scored.append({
            "job_id": job.get("id"),
            "title": job.get("title"),
            "company_name": job.get("companyName"),
            "location": job.get("location"),
            "employment_type": job.get("employmentType"),
            "relevance_estimate": result["relevance_estimate"],
            "matched_skills": result["skill_gap"]["matched_required_skills"],
            "missing_or_unverified_skills": result["skill_gap"]["missing_or_unverified_required_skills"],
            "explanation": result["explanation"],
            "similarity_backend": result["similarity_backend"],
        })

    scored.sort(key=lambda x: x["relevance_estimate"], reverse=True)
    return scored[:top_k]
