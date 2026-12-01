"""API route definitions for health checks and image forensics predictions."""

from fastapi import APIRouter, File, HTTPException, UploadFile

from app.core.config import MAX_FILE_SIZE_MB, MODEL_PATH
from app.schemas.prediction import HealthResponse, PredictionResponse
from app.services.model_service import model_service

router = APIRouter()


@router.get("/", tags=["Health"])
def root() -> dict[str, str]:
    return {"message": "Deepfake & Synthetic Image Forensics API is running. Visit /docs for Swagger UI."}


@router.get("/health", response_model=HealthResponse, tags=["Health"])
def health() -> HealthResponse:
    return HealthResponse(
        status="ok" if model_service.is_loaded else "degraded",
        model_loaded=model_service.is_loaded,
        model_path=str(MODEL_PATH),
        error=model_service.load_error,
    )


@router.post("/predict", response_model=PredictionResponse, tags=["Inference"])
async def predict(file: UploadFile = File(...)) -> PredictionResponse:
    if not model_service.is_loaded:
        raise HTTPException(
            status_code=503,
            detail=f"Model is not ready yet: {model_service.load_error or 'loading'}",
        )

    if file.content_type and not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Uploaded file must be an image.")

    image_bytes = await file.read()
    max_bytes = MAX_FILE_SIZE_MB * 1024 * 1024
    if len(image_bytes) > max_bytes:
        raise HTTPException(
            status_code=413,
            detail=f"Image exceeds maximum allowed size of {MAX_FILE_SIZE_MB} MB.",
        )

    try:
        result = model_service.predict(image_bytes)
        return PredictionResponse(**result)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
