"""Pydantic schemas for structured API responses."""

from typing import Dict, Optional
from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    status: str = Field(..., description="API operational status", example="ok")
    model_loaded: bool = Field(..., description="Whether the TFLite interpreter is ready", example=True)
    model_filename: str = Field(..., example="forensics_model.tflite")
    error: Optional[str] = Field(None, description="Model loading error details if any")


class ModelInfoResponse(BaseModel):
    name: str = Field(..., example="EfficientNetV2-B2 Forensics")
    architecture: str = Field(..., example="EfficientNetV2-B2 + Mixed Precision + Softmax Head")
    input_shape: list[int] = Field(..., example=[1, 224, 224, 3])
    classes: list[str] = Field(..., example=["REAL", "TAMPERED", "SYNTHETIC"])
    description: str = Field(..., example="Tri-class deepfake, image manipulation, and generative AI forensics detector")


class PredictionResponse(BaseModel):
    prediction: str = Field(..., description="Predicted class label", example="SYNTHETIC")
    confidence: float = Field(..., ge=0.0, le=100.0, description="Highest probability as percentage", example=94.25)
    probabilities: Dict[str, float] = Field(
        ...,
        description="Individual probabilities for all classes (summing to ~100%)",
        example={"REAL": 2.15, "TAMPERED": 3.60, "SYNTHETIC": 94.25},
    )
    processing_time: float = Field(..., description="Total inference latency in seconds", example=0.042)
