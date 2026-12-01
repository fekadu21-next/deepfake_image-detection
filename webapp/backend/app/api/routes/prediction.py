"""API router endpoints for image prediction."""

from fastapi import APIRouter, File, HTTPException, UploadFile, status
from app.schemas.prediction import PredictionResponse
from app.services.prediction_service import prediction_service

router = APIRouter(prefix="/api/v1", tags=["Prediction"])


@router.post(
    "/predict",
    response_model=PredictionResponse,
    summary="Analyze image for deepfakes, manipulations, and synthetic generation",
    description="Upload any image format (up to 15 MB) to classify as REAL, TAMPERED, or SYNTHETIC.",
)
async def predict_image(file: UploadFile = File(...)) -> PredictionResponse:
    if not file.filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No filename provided in upload.",
        )

    content = await file.read()
    try:
        result = prediction_service.predict(content)
        return PredictionResponse(**result)
    except HTTPException:
        raise
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Inference execution failed: {exc}",
        ) from exc
