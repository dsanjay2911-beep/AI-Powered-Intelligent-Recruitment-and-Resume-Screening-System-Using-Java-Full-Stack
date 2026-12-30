import csv
import random
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
RAW_DIR = BASE_DIR / "datasets" / "raw"
PROCESSED_DIR = BASE_DIR / "datasets" / "processed"
RAW_DIR.mkdir(parents=True, exist_ok=True)
PROCESSED_DIR.mkdir(parents=True, exist_ok=True)

SEED = 42
random.seed(SEED)

# Clearly documented SYNTHETIC academic resume templates across 8 categories.
CATEGORY_VOCAB = {
    "Java Developer": {
        "core": ["Java", "Spring Boot", "Spring Security", "REST API", "Maven", "JUnit", "Microservices", "JVM", "Hibernate"],
        "secondary": ["MongoDB", "SQL", "Git", "Docker", "Postman", "OOP", "Design Patterns"],
        "phrases": [
            "developed backend RESTful APIs using",
            "implemented authentication and authorization with",
            "built scalable enterprise services in",
            "wrote unit and integration tests using",
            "optimized database queries and endpoints with",
        ],
    },
    "Python Developer": {
        "core": ["Python", "FastAPI", "Django", "Flask", "REST API", "Pytest", "Celery", "SQLAlchemy", "Pydantic"],
        "secondary": ["MongoDB", "SQL", "Docker", "Git", "Linux", "Redis", "Asyncio"],
        "phrases": [
            "engineered backend web services using",
            "built high-throughput API endpoints with",
            "automated data ingestion pipelines in",
            "maintained clean modular packages using",
            "deployed containerized microservices with",
        ],
    },
    "Frontend Developer": {
        "core": ["React", "TypeScript", "JavaScript", "HTML5", "CSS3", "Tailwind CSS", "Vite", "Next.js", "Redux"],
        "secondary": ["Git", "Figma", "REST API", "Responsive Design", "Accessibility", "Jest"],
        "phrases": [
            "created responsive single-page applications using",
            "built reusable UI component libraries with",
            "integrated frontend views with REST APIs using",
            "improved page performance and accessibility with",
            "translated wireframes into interactive pages using",
        ],
    },
    "Full Stack Developer": {
        "core": ["React", "Spring Boot", "Node.js", "Express.js", "Java", "TypeScript", "MongoDB", "REST API", "JWT"],
        "secondary": ["Tailwind CSS", "Docker", "Git", "CI/CD", "SQL", "Vite", "Postman"],
        "phrases": [
            "delivered end-to-end web platforms combining",
            "connected frontend dashboards and backend APIs using",
            "designed database schemas and UI workflows with",
            "implemented secure login and CRUD modules using",
            "shipped full stack academic and internship projects in",
        ],
    },
    "Data Analyst": {
        "core": ["SQL", "Pandas", "NumPy", "Excel", "Power BI", "Tableau", "Data Visualization", "EDA", "KPI Reporting"],
        "secondary": ["Python", "Statistics", "ETL", "Dashboards", "Data Cleaning", "A/B Testing"],
        "phrases": [
            "analyzed business datasets and trends using",
            "built interactive executive dashboards with",
            "cleaned and transformed raw records using",
            "authored complex analytical queries in",
            "presented actionable stakeholder insights from",
        ],
    },
    "Software Tester": {
        "core": ["Selenium", "Playwright", "Postman", "API Testing", "Manual Testing", "Test Cases", "Bug Tracking", "JUnit", "Regression Testing"],
        "secondary": ["JIRA", "SQL", "Git", "Java", "JavaScript", "Agile QA", "CI/CD"],
        "phrases": [
            "designed comprehensive test plans and cases for",
            "automated end-to-end browser verification using",
            "validated REST API status codes and payloads with",
            "executed regression and smoke testing using",
            "tracked defects and verified fixes across",
        ],
    },
    "DevOps Engineer": {
        "core": ["Docker", "Kubernetes", "AWS", "Linux", "CI/CD", "Jenkins", "GitHub Actions", "Terraform", "Shell Scripting"],
        "secondary": ["Git", "Azure", "Nginx", "Monitoring", "Prometheus", "Grafana", "YAML"],
        "phrases": [
            "automated build and deployment pipelines using",
            "containerized multi-service applications with",
            "managed cloud infrastructure and servers using",
            "configured monitoring alerts and logging for",
            "streamlined continuous integration workflows with",
        ],
    },
    "Data Scientist": {
        "core": ["Machine Learning", "Scikit-learn", "NLP", "spaCy", "TensorFlow", "PyTorch", "Feature Engineering", "TF-IDF", "Statistics"],
        "secondary": ["Python", "Pandas", "NumPy", "Jupyter", "Cosine Similarity", "Model Evaluation", "Cross Validation"],
        "phrases": [
            "trained and evaluated supervised ML models using",
            "built NLP preprocessing and classification pipelines with",
            "conducted feature engineering and experiments using",
            "generated semantic text embeddings and metrics with",
            "tuned hyperparameters and analyzed confusion matrices in",
        ],
    },
}


def generate_dataset(samples_per_category: int = 35) -> None:
    rows: list[tuple[str, str]] = []
    seen: set[str] = set()

    for category, spec in CATEGORY_VOCAB.items():
        created = 0
        attempts = 0
        while created < samples_per_category and attempts < samples_per_category * 10:
            attempts += 1
            core_pick = random.sample(spec["core"], k=random.randint(4, 6))
            sec_pick = random.sample(spec["secondary"], k=random.randint(2, 4))
            p1, p2 = random.sample(spec["phrases"], k=2)
            text = (
                f"Technical profile focused on {', '.join(core_pick[:3])}. "
                f"Experience where I {p1} {', '.join(core_pick[1:4])}. "
                f"Additional projects where I {p2} {', '.join(sec_pick[:3])}. "
                f"Tools and skills: {', '.join(core_pick + sec_pick)}."
            )
            if text not in seen:
                seen.add(text)
                rows.append((text, category))
                created += 1

    random.shuffle(rows)
    raw_path = RAW_DIR / "resume_dataset.csv"
    clean_path = PROCESSED_DIR / "cleaned_resumes.csv"

    for path in (raw_path, clean_path):
        with path.open("w", newline="", encoding="utf-8") as f:
            writer = csv.writer(f)
            writer.writerow(["resume_text", "category"])
            writer.writerows(rows)

    print(f"Generated {len(rows)} unique synthetic resume records -> {raw_path}")


if __name__ == "__main__":
    generate_dataset(samples_per_category=35)
