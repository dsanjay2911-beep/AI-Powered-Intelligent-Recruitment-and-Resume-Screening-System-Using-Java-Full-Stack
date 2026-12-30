def build_improvement_suggestions(sections: dict[str, str], extracted_skills: list[str], missing_skills: list[str]) -> list[str]:
    suggestions: list[str] = []
    if "summary" not in sections:
        suggestions.append("Add a concise Professional Summary or Career Objective at the top of your resume.")
    if "projects" not in sections:
        suggestions.append("Add a Projects section describing technologies used and your real contributions.")
    if "education" not in sections:
        suggestions.append("Ensure your Education section uses a clear heading with degree and institution.")
    if "certifications" not in sections:
        suggestions.append("If you hold relevant certifications, list them in a dedicated Certifications section.")
    if len(extracted_skills) < 4:
        suggestions.append("List your concrete technical tools, frameworks, and databases clearly under Technical Skills.")
    if missing_skills:
        sample = ", ".join(missing_skills[:4])
        suggestions.append(f"Provide clear project or experience evidence if you already know: {sample}.")
    if not suggestions:
        suggestions.append("Resume structure looks clear. Keep project descriptions specific and verifiable.")
    return suggestions
