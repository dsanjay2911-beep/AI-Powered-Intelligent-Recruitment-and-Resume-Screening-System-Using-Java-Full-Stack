from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from app.services.skill_gap import analyze_skill_gap
from app.services.text_preprocessor import clean_for_ml, strip_personal_identifiers

# Optional lightweight pretrained embedding model
_EMBEDDING_MODEL = None
_EMBEDDING_BACKEND = "tfidf-cosine-v1"
try:
    from sentence_transformers import SentenceTransformer

    _EMBEDDING_MODEL_CLASS = SentenceTransformer
except ImportError:
    _EMBEDDING_MODEL_CLASS = None

DEFAULT_WEIGHTS = {
    "skill_coverage": 0.40,
    "semantic_relevance": 0.30,
    "experience_evidence": 0.20,
    "qualification_evidence": 0.10,
}


def compute_semantic_similarity(resume_text: str, job_text: str) -> tuple[float, str]:
    """Compute actual cosine similarity using Sentence Transformers when installed, else TF-IDF cosine."""
    safe_resume = clean_for_ml(strip_personal_identifiers(resume_text))
    safe_job = clean_for_ml(job_text)
    if not safe_resume or not safe_job:
        return 0.0, _EMBEDDING_BACKEND

    if _EMBEDDING_MODEL_CLASS is not None:
        try:
            global _EMBEDDING_MODEL
            if _EMBEDDING_MODEL is None:
                _EMBEDDING_MODEL = _EMBEDDING_MODEL_CLASS("sentence-transformers/all-MiniLM-L6-v2")
            embeddings = _EMBEDDING_MODEL.encode([safe_resume, safe_job], normalize_embeddings=True)
            sim = float(cosine_similarity([embeddings[0]], [embeddings[1]])[0][0])
            return round(max(0.0, min(1.0, sim)) * 100.0, 2), "sentence-transformers/all-MiniLM-L6-v2"
        except Exception:
            pass

    vectorizer = TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True)
    matrix = vectorizer.fit_transform([safe_resume, safe_job])
    sim = float(cosine_similarity(matrix[0:1], matrix[1:2])[0][0])
    return round(max(0.0, min(1.0, sim)) * 100.0, 2), "tfidf-cosine-v1"


def match_resume_to_job(
    resume_text: str,
    extracted_skills: list[str],
    job_description: str,
    required_skills: list[str],
    preferred_skills: list[str] | None = None,
    estimated_years: float | None = None,
    min_experience: float | None = None,
    education_detected: bool = False,
    weights: dict[str, float] | None = None,
) -> dict:
    """Compute explainable experimental job relevance estimate combining 4 normalized components."""
    applied_weights = dict(DEFAULT_WEIGHTS)
    if weights:
        applied_weights.update(weights)

    gap = analyze_skill_gap(extracted_skills, required_skills, preferred_skills)
    skill_score = gap["required_skill_coverage_pct"]
    semantic_score, backend = compute_semantic_similarity(resume_text, job_description)

    exp_score: float | None = None
    if min_experience is not None and min_experience > 0:
        if estimated_years is None:
            exp_score = None  # Unknown evidence, redistribute weight cleanly
        else:
            exp_score = round(min(1.0, estimated_years / min_experience) * 100.0, 2)

    qual_score: float | None = 100.0 if education_detected else None

    components = {
        "skill_coverage": skill_score,
        "semantic_relevance": semantic_score,
        "experience_evidence": exp_score,
        "qualification_evidence": qual_score,
    }

    active_weight_sum = sum(
        applied_weights[k] for k, v in components.items() if v is not None
    )
    if active_weight_sum > 0:
        relevance = round(
            sum((components[k] or 0.0) * (applied_weights[k] / active_weight_sum) for k in components if components[k] is not None),
            2,
        )
    else:
        relevance = 0.0

    return {
        "relevance_estimate": relevance,
        "score_components": components,
        "configured_weights": applied_weights,
        "scoring_config_version": "experimental-v1.0",
        "similarity_backend": backend,
        "skill_gap": gap,
        "explanation": (
            f"Experimental relevance estimate ({relevance}/100) using {backend}. "
            "Missing or unavailable components are excluded and weights redistributed transparently. "
            "This is NOT a guaranteed hiring prediction and never auto-rejects candidates."
        ),
    }
