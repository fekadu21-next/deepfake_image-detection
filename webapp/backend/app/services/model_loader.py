"""Manages Hugging Face TFLite model resolution, local caching, and interpreter initialization."""

import logging
import urllib.request
from pathlib import Path
from typing import Any, Tuple

from app.core.config import (
    HF_REPO_ID,
    HF_TOKEN,
    LOCAL_MODEL_PATH,
    MODEL_FILENAME,
    MODEL_URL,
)

logger = logging.getLogger(__name__)


def _load_tflite_runtime_class():
    """Dynamically imports the best available TFLite interpreter."""
    try:
        from ai_edge_litert.interpreter import Interpreter
        logger.info("Using ai-edge-litert Interpreter.")
        return Interpreter
    except ImportError:
        try:
            from tflite_runtime.interpreter import Interpreter
            logger.info("Using tflite-runtime Interpreter.")
            return Interpreter
        except ImportError:
            import tensorflow as tf
            logger.info("Using fallback tensorflow.lite.Interpreter.")
            return tf.lite.Interpreter


class ModelLoader:
    """Handles downloading and initializing the TFLite interpreter."""

    def __init__(self) -> None:
        self.interpreter: Any = None
        self.input_details: list = []
        self.output_details: list = []
        self.load_error: str | None = None

    @property
    def is_loaded(self) -> bool:
        return self.interpreter is not None

    def ensure_model_file(self) -> Path:
        """Downloads the model from Hugging Face if not already cached locally."""
        if LOCAL_MODEL_PATH.exists() and LOCAL_MODEL_PATH.stat().st_size > 1024 * 1024:
            logger.info("Model file found locally at: %s", LOCAL_MODEL_PATH)
            return LOCAL_MODEL_PATH

        LOCAL_MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
        tmp_path = LOCAL_MODEL_PATH.with_suffix(".tmp")
        logger.info("Model not found locally. Downloading from Hugging Face: %s ...", MODEL_URL)

        # Attempt huggingface_hub first if available
        try:
            from huggingface_hub import hf_hub_download
            downloaded = hf_hub_download(
                repo_id=HF_REPO_ID,
                filename=MODEL_FILENAME,
                token=HF_TOKEN,
                local_dir=str(LOCAL_MODEL_PATH.parent),
            )
            downloaded_path = Path(downloaded)
            if downloaded_path.exists() and downloaded_path.stat().st_size > 1024 * 1024:
                logger.info("Downloaded via huggingface_hub successfully.")
                return downloaded_path
        except Exception as exc:
            logger.warning("huggingface_hub download attempt bypassed/failed (%s), trying direct URL...", exc)

        # Fallback to direct URL streaming download
        req = urllib.request.Request(
            MODEL_URL,
            headers={
                "User-Agent": "deepfake-forensics-api/1.0",
                **({"Authorization": f"Bearer {HF_TOKEN}"} if HF_TOKEN else {}),
            },
        )
        with urllib.request.urlopen(req, timeout=120) as resp, open(tmp_path, "wb") as out:
            while True:
                chunk = resp.read(1024 * 1024)
                if not chunk:
                    break
                out.write(chunk)

        if tmp_path.stat().st_size < 1024 * 1024:
            tmp_path.unlink(missing_ok=True)
            raise RuntimeError(
                f"Downloaded model at {MODEL_URL} is invalid or too small ({tmp_path.stat().st_size} bytes)."
            )

        tmp_path.replace(LOCAL_MODEL_PATH)
        logger.info("Model downloaded successfully (%.1f MB).", LOCAL_MODEL_PATH.stat().st_size / (1024 * 1024))
        return LOCAL_MODEL_PATH

    def load(self) -> None:
        """Initializes the TFLite interpreter and allocates memory tensors."""
        try:
            model_path = self.ensure_model_file()
            InterpreterCls = _load_tflite_runtime_class()
            interpreter = InterpreterCls(model_path=str(model_path))
            interpreter.allocate_tensors()

            self.interpreter = interpreter
            self.input_details = interpreter.get_input_details()
            self.output_details = interpreter.get_output_details()
            self.load_error = None
            logger.info("TFLite Model loaded successfully into memory.")
        except Exception as exc:
            self.interpreter = None
            self.load_error = str(exc)
            logger.exception("Failed to initialize TFLite model: %s", exc)


model_loader = ModelLoader()
