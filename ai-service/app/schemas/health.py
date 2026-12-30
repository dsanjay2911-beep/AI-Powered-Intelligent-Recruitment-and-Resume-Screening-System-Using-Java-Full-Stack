from pydantic import BaseModel


class HealthResponse(BaseModel):
    status: str
    service: str
    version: str
    environment: str
    timestamp: str


class ModelInfoResponse(BaseModel):
    classifier_model: str
    classifier_status: str
    classifier_version: str
    embedding_model: str
    embedding_status: str
    note: str
