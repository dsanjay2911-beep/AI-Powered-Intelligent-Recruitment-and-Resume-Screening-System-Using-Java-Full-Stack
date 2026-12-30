SKILL_ROADMAP_MAP: dict[str, dict] = {
    "Spring Boot": {
        "objective": "Build production-ready Java REST APIs with Spring Boot.",
        "topics": ["Dependency injection", "Spring Web controllers", "Validation & exception handling", "Spring Data MongoDB"],
        "mini_project": "Build a Task Manager REST API connected to MongoDB.",
    },
    "Spring Security": {
        "objective": "Protect backend APIs using authentication and role-based access.",
        "topics": ["BCrypt hashing", "JWT token filters", "Method security (@PreAuthorize)", "CORS setup"],
        "mini_project": "Add JWT login and role-protected endpoints to a Spring Boot API.",
    },
    "React": {
        "objective": "Build modular single-page interfaces with React and TypeScript.",
        "topics": ["Components & props", "Hooks (useState, useEffect)", "React Router", "Axios API integration"],
        "mini_project": "Create a responsive Job Tracker frontend connected to a REST API.",
    },
    "MongoDB": {
        "objective": "Model and query document databases effectively.",
        "topics": ["Collections & documents", "Indexes & unique constraints", "Aggregations", "MongoDB Compass"],
        "mini_project": "Design an indexed MongoDB schema for an e-commerce catalog.",
    },
    "Docker": {
        "objective": "Containerize full-stack applications for consistent local execution.",
        "topics": ["Images & containers", "Dockerfile basics", "Docker Compose", "Volumes & networks"],
        "mini_project": "Containerize a FastAPI service with Docker Compose.",
    },
    "FastAPI": {
        "objective": "Expose high-performance Python ML/NLP microservices via REST.",
        "topics": ["Pydantic schemas", "Async endpoints", "File uploads", "OpenAPI docs"],
        "mini_project": "Build a text analysis microservice with FastAPI and pytest.",
    },
    "Scikit-learn": {
        "objective": "Train and evaluate supervised machine learning pipelines.",
        "topics": ["Train/test split", "TF-IDF vectorization", "Logistic Regression", "Precision, Recall & F1"],
        "mini_project": "Train a text classifier and generate a confusion matrix report.",
    },
    "AWS": {
        "objective": "Understand core cloud infrastructure services.",
        "topics": ["IAM basics", "EC2 & S3", "CloudWatch monitoring", "VPC fundamentals"],
        "mini_project": "Design a simple three-tier deployment diagram on AWS.",
    },
}


def generate_career_roadmap(missing_skills: list[str]) -> list[dict]:
    """Rule-based learning roadmap built strictly from actual detected skill gaps."""
    roadmap: list[dict] = []
    for idx, skill in enumerate(missing_skills, start=1):
        entry = SKILL_ROADMAP_MAP.get(skill)
        if entry:
            roadmap.append({
                "stage": idx,
                "skill": skill,
                "type": "RULE_BASED",
                "objective": entry["objective"],
                "topics": entry["topics"],
                "mini_project": entry["mini_project"],
            })
        else:
            roadmap.append({
                "stage": idx,
                "skill": skill,
                "type": "RULE_BASED",
                "objective": f"Build foundational proficiency in {skill}.",
                "topics": [f"{skill} fundamentals", f"Common patterns in {skill}", f"Testing & debugging {skill}"],
                "mini_project": f"Create a small hands-on demo project showcasing {skill}.",
            })
    return roadmap
