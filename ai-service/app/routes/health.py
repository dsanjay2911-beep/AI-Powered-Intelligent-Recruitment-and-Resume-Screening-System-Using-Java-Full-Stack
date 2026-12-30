from datetime import datetime, timezone
from fastapi import APIRouter
from app.config import get_settings
from app.schemas.health import HealthResponse, ModelInfoResponse

router = APIRouter(prefix="/api/v1", tags=["Health & Info"])


@router.get("/health", response_model=HealthResponse, summary="AI service health check")
def health_check() -> HealthResponse:
    settings = get_settings()
    return HealthResponse(
        status="UP",
        service=settings.app_name,
        version=settings.app_version,
        environment=settings.app_env,
        timestamp=datetime.now(timezone.utc).isoformat(),
    )


@router.get("/model/info", response_model=ModelInfoResponse, summary="Get ML model status and metadata")
def model_info() -> ModelInfoResponse:
    return ModelInfoResponse(
        classifier_model="TF-IDF + Logistic Regression",
        classifier_status="PENDING_PHASE_05",
        classifier_version="none",
        embedding_model="all-MiniLM-L6-v2",
        embedding_status="PENDING_PHASE_05",
        note="ML training, evaluation, and NLP pipelines will be implemented in Phase 05.",
    )
