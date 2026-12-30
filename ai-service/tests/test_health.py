from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_root_returns_service_metadata() -> None:
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["service"] == "TalentIQ AI Service"
    assert data["health"] == "/api/v1/health"


def test_health_check_returns_up() -> None:
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "UP"
    assert "timestamp" in data


def test_model_info_reports_trained_model() -> None:
    response = client.get("/api/v1/models/info")
    assert response.status_code == 200
    data = response.json()
    assert data["classifier_status"] == "READY"
    assert data["model_version"] == "tfidf-logreg-v1.0"
