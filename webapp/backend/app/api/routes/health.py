"""API router endpoints for health check and system metadata."""

from fastapi import APIRouter
from app.core.config import CLASS_NAMES, INPUT_CHANNELS, INPUT_SHAPE, LOCAL_MODEL_PATH
from app.schemas.prediction import HealthResponse, ModelInfoResponse
from app.services.model_loader import model_loader

router = APIRouter(prefix="/api/v1", tags=["System"])


@router.get("/health", response_model=HealthResponse, summary="Check API and Model Health")
def get_health() -> HealthResponse:
    return HealthResponse(
        status="ok" if model_loader.is_loaded else "degraded",
        model_loaded=model_loader.is_loaded,
        model_filename=LOCAL_MODEL_PATH.name,
        error=model_loader.load_error,
    )


@router.get("/model-info", response_model=ModelInfoResponse, summary="Retrieve Model Architecture Details")
def get_model_info() -> ModelInfoResponse:
    return ModelInfoResponse(
        name="Deepfake & Synthetic Image Forensics Detector",
        architecture="EfficientNetV2-B2 with Mixed-Precision Forensics Head (TFLite fp32 runtime)",
        input_shape=[1, INPUT_SHAPE[0], INPUT_SHAPE[1], INPUT_CHANNELS],
        classes=CLASS_NAMES,
        description="Distinguishes authentic camera captures (REAL), spliced/edited photos (TAMPERED), and generative AI imagery (SYNTHETIC).",
    )
