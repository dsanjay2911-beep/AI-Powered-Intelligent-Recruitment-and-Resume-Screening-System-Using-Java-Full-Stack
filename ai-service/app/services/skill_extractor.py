import re
from typing import Iterable

DEFAULT_SKILL_ALIASES: dict[str, list[str]] = {
    "Java": ["java"],
    "Spring Boot": ["spring boot", "springboot", "spring-boot"],
    "Spring Security": ["spring security"],
    "REST API": ["rest api", "restful api", "rest apis", "restful services"],
    "Maven": ["maven"],
    "Python": ["python"],
    "FastAPI": ["fastapi", "fast api"],
    "Django": ["django"],
    "Flask": ["flask"],
    "Pandas": ["pandas"],
    "NumPy": ["numpy"],
    "Scikit-learn": ["scikit-learn", "sklearn", "scikit learn"],
    "spaCy": ["spacy"],
    "NLP": ["nlp", "natural language processing"],
    "Machine Learning": ["machine learning", "ml"],
    "Data Science": ["data science"],
    "JavaScript": ["javascript", "js"],
    "TypeScript": ["typescript", "ts"],
    "React": ["react", "reactjs", "react.js"],
    "Vite": ["vite"],
    "HTML": ["html", "html5"],
    "CSS": ["css", "css3"],
    "Tailwind CSS": ["tailwind css", "tailwindcss", "tailwind"],
    "Node.js": ["node.js", "nodejs", "node js"],
    "Express.js": ["express.js", "expressjs", "express js"],
    "Next.js": ["next.js", "nextjs"],
    "MongoDB": ["mongodb", "mongo db", "mongo"],
    "SQL": ["sql"],
    "PostgreSQL": ["postgresql", "postgres"],
    "MySQL": ["mysql"],
    "Redis": ["redis"],
    "Docker": ["docker"],
    "Kubernetes": ["kubernetes", "k8s"],
    "AWS": ["aws", "amazon web services"],
    "Azure": ["azure", "microsoft azure"],
    "GCP": ["gcp", "google cloud platform"],
    "Linux": ["linux"],
    "Git": ["git"],
    "GitHub Actions": ["github actions"],
    "Jenkins": ["jenkins"],
    "CI/CD": ["ci/cd", "cicd", "continuous integration"],
    "Selenium": ["selenium"],
    "JUnit": ["junit"],
    "Playwright": ["playwright"],
    "Postman": ["postman"],
    "API Testing": ["api testing"],
    "Figma": ["figma"],
    "Wireframing": ["wireframing", "wireframes"],
    "Prototyping": ["prototyping"],
    "Network Security": ["network security"],
    "Troubleshooting": ["troubleshooting"],
    "C++": ["c++"],
    "C#": ["c#"],
    ".NET": [".net", "dotnet"],
}

NEGATION_PATTERN = re.compile(
    r"\b(?:no|without|lack(?:ing)?|never|not|zero)\s+(?:prior\s+)?(?:experience\s+(?:in|with)|knowledge\s+of|familiar(?:ity)?\s+with|used)\b",
    flags=re.IGNORECASE,
)


def _build_term_regex(term: str) -> re.Pattern:
    escaped = re.escape(term)
    # Use word-boundary style guards that still match C++, C#, .NET, and prevent Java matching JavaScript
    return re.compile(rf"(?<![A-Za-z0-9_]){escaped}(?![A-Za-z0-9_])", flags=re.IGNORECASE)


def extract_skills(
    text: str,
    custom_dictionary: dict[str, list[str]] | None = None,
) -> dict:
    """Extract normalized technical skills with supporting evidence and negation checks."""
    if not text:
        return {"skills": [], "evidence": [], "negated_skills": [], "dictionary_version": "default-v1"}

    dictionary = custom_dictionary if custom_dictionary else DEFAULT_SKILL_ALIASES
    lines = [ln.strip() for ln in text.split("\n") if ln.strip()]

    found_skills: set[str] = set()
    negated_skills: set[str] = set()
    evidence: list[dict] = []

    for canonical_name, aliases in dictionary.items():
        terms: Iterable[str] = set([canonical_name, *aliases])
        matched_line = None
        is_negated = False

        for line in lines:
            for term in terms:
                # Special guard so "Java" never matches inside "JavaScript"
                if canonical_name.lower() == "java" and term.lower() == "java":
                    pattern = re.compile(r"(?<![A-Za-z0-9_])java(?![A-Za-z0-9_]|script)", flags=re.IGNORECASE)
                else:
                    pattern = _build_term_regex(term)

                match = pattern.search(line)
                if match:
                    window_start = max(0, match.start() - 45)
                    prefix = line[window_start : match.start()]
                    if NEGATION_PATTERN.search(prefix):
                        is_negated = True
                        matched_line = line[:180]
                    else:
                        is_negated = False
                        matched_line = line[:180]
                        break
            if matched_line and not is_negated:
                break

        if matched_line:
            if is_negated:
                negated_skills.add(canonical_name)
                evidence.append({"skill": canonical_name, "status": "NEGATED", "evidence": matched_line})
            else:
                found_skills.add(canonical_name)
                evidence.append({"skill": canonical_name, "status": "CONFIRMED", "evidence": matched_line})

    return {
        "skills": sorted(found_skills),
        "negated_skills": sorted(negated_skills),
        "evidence": evidence,
        "dictionary_version": "custom-synced" if custom_dictionary else "default-v1",
    }
