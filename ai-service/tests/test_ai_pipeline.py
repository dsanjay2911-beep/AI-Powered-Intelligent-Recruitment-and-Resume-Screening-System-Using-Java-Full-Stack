from io import BytesIO
from docx import Document
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def _make_docx_bytes(lines: list[str]) -> bytes:
    doc = Document()
    for line in lines:
        doc.add_paragraph(line)
    buf = BytesIO()
    doc.save(buf)
    return buf.getvalue()


def test_docx_resume_parsing_and_analysis() -> None:
    docx_bytes = _make_docx_bytes([
        "Professional Summary",
        "Backend developer specializing in Java, Spring Boot, REST API, and MongoDB.",
        "Technical Skills",
        "Java, Spring Boot, ReactJS, MongoDB, Maven, Git",
        "Education",
        "B.Tech Computer Science, NIT, 2022 - 2026",
        "Work Experience",
        "Intern Developer at TechCorp (2025 - 2026) building Spring Boot APIs.",
        "Projects",
        "TalentIQ AI Recruitment System using Java Spring Boot and React.",
    ])
    resp = client.post(
        "/api/v1/resume/analyze",
        files={"file": ("sample.docx", docx_bytes, "application/vnd.openxmlformats-officedocument.wordprocessingml.document")},
    )
    assert resp.status_code == 200
    data = resp.json()["data"]
    assert data["readable"] is True
    assert "Java" in data["skills"]["skills"]
    assert "React" in data["skills"]["skills"]
    assert "Spring Boot" in data["skills"]["skills"]
    assert data["classification"]["available"] is True
    assert data["classification"]["predicted_category"] in ("Java Developer", "Full Stack Developer")
    assert len(data["education"]) >= 1
    assert data["experience"]["estimated_years"] == 1


def test_skill_extraction_distinguishes_java_from_javascript_and_handles_negation() -> None:
    resp = client.post(
        "/api/v1/resume/extract-skills",
        json={"text": "Proficient in JavaScript, ReactJS, and TypeScript.\nNo experience with Docker."},
    )
    assert resp.status_code == 200
    data = resp.json()["data"]
    skills = data["skills"]
    assert "JavaScript" in skills
    assert "Java" not in skills
    assert "React" in skills
    assert "Docker" not in skills
    assert "Docker" in data["negated_skills"]


def test_classification_uncertain_for_short_text() -> None:
    resp = client.post("/api/v1/resume/classify", json={"text": "hello"})
    assert resp.status_code == 200
    assert resp.json()["data"]["predicted_category"] == "UNCERTAIN"


def test_semantic_matching_counterfactual_ignores_pii() -> None:
    base_payload = {
        "extracted_skills": ["Java", "Spring Boot", "MongoDB"],
        "job_description": "Seeking a Java Spring Boot developer experienced with REST APIs and MongoDB.",
        "required_skills": ["Java", "Spring Boot", "MongoDB", "Docker"],
        "min_experience": 1,
        "estimated_years": 1,
        "education_detected": True,
    }
    r1 = client.post("/api/v1/matching/analyze", json={
        **base_payload,
        "resume_text": "Contact: alice@example.com 9876543210. Java Spring Boot REST API MongoDB developer.",
    })
    r2 = client.post("/api/v1/matching/analyze", json={
        **base_payload,
        "resume_text": "Contact: bob.smith@other.org 9000011111. Java Spring Boot REST API MongoDB developer.",
    })
    assert r1.status_code == 200 and r2.status_code == 200
    assert r1.json()["data"]["relevance_estimate"] == r2.json()["data"]["relevance_estimate"]
    assert r1.json()["data"]["skill_gap"]["required_skill_coverage_pct"] == 75.0
    assert "Docker" in r1.json()["data"]["skill_gap"]["missing_or_unverified_required_skills"]


def test_skill_gap_and_career_roadmap() -> None:
    resp = client.post("/api/v1/skills/gap", json={
        "extracted_skills": ["Java", "React", "MongoDB"],
        "required_skills": ["Java", "Spring Boot", "React", "MongoDB", "Docker"],
        "preferred_skills": ["Git"],
    })
    assert resp.status_code == 200
    data = resp.json()["data"]
    assert data["required_skill_coverage_pct"] == 60.0
    assert len(data["career_roadmap"]) == 2
    assert data["career_roadmap"][0]["type"] == "RULE_BASED"


def test_job_recommendations_rank_relevant_job_first() -> None:
    resp = client.post("/api/v1/jobs/recommend", json={
        "resume_text": "Java Spring Boot REST API MongoDB backend developer",
        "candidate_skills": ["Java", "Spring Boot", "MongoDB"],
        "jobs": [
            {"id": "j1", "title": "UI/UX Designer", "companyName": "DesignCo", "description": "Figma wireframing prototyping", "requiredSkills": ["Figma", "Prototyping"]},
            {"id": "j2", "title": "Java Backend Developer", "companyName": "CodeCo", "description": "Spring Boot REST API MongoDB Java", "requiredSkills": ["Java", "Spring Boot", "MongoDB"]},
        ],
    })
    assert resp.status_code == 200
    recs = resp.json()["data"]
    assert recs[0]["job_id"] == "j2"
    assert recs[0]["relevance_estimate"] > recs[1]["relevance_estimate"]


def test_model_evaluation_endpoint_returns_real_metrics() -> None:
    resp = client.get("/api/v1/models/evaluation")
    assert resp.status_code == 200
    data = resp.json()
    assert data["dataset_size"] == 280
    assert "confusion_matrix" in data
    assert "accuracy" in data["metrics"]
