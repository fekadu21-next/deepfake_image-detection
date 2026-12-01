"""Application-wide configuration loaded from environment variables."""

import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent.parent
load_dotenv(BASE_DIR / ".env")

MODELS_DIR = BASE_DIR / "models"
MODELS_DIR.mkdir(parents=True, exist_ok=True)

# Hugging Face settings
HF_REPO_ID: str = os.getenv("HF_REPO_ID", "username/deepfake_imageDetection")
MODEL_FILENAME: str = os.getenv("MODEL_FILENAME", "forensics_model.tflite")
HF_TOKEN: str | None = os.getenv("HF_TOKEN") or None
MODEL_URL: str = os.getenv(
    "MODEL_URL",
    f"https://huggingface.co/{HF_REPO_ID}/resolve/main/{MODEL_FILENAME}",
)
LOCAL_MODEL_PATH: Path = MODELS_DIR / MODEL_FILENAME

# Model specifics (EfficientNetV2-B2 Forensics)
CLASS_NAMES: list[str] = ["REAL", "TAMPERED", "SYNTHETIC"]
INPUT_SHAPE: tuple[int, int] = (224, 224)
INPUT_CHANNELS: int = 3

# File validation settings
MAX_FILE_SIZE_MB: int = int(os.getenv("MAX_FILE_SIZE_MB", "15"))
MAX_FILE_SIZE_BYTES: int = MAX_FILE_SIZE_MB * 1024 * 1024
# Pillow raster formats accepted; any valid image Pillow can decode is allowed
SUPPORTED_IMAGE_FORMATS: set[str] = {
    "JPEG", "JPG", "PNG", "WEBP", "MPO", "BMP", "GIF", "TIFF", "ICO", "PPM", "TGA", "AVIF", "HEIF", "HEIC", "DDS"
}

# CORS settings
_raw_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173,*")
ALLOWED_ORIGINS: list[str] = [o.strip() for o in _raw_origins.split(",") if o.strip()]
