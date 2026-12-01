"""Thread-safe prediction pipeline executing inference and formatting outputs."""

import logging
import threading
import time
from typing import Dict, Any
import numpy as np

from app.core.config import CLASS_NAMES
from app.services.model_loader import model_loader
from app.services.image_validator import validate_image_bytes
from app.services.preprocessing import preprocess_views

logger = logging.getLogger(__name__)


class PredictionService:
    """Coordinates image validation, preprocessing, and model execution."""

    def __init__(self) -> None:
        self._lock = threading.Lock()

    def predict(self, image_bytes: bytes) -> Dict[str, Any]:
        """
        Executes complete prediction workflow:
        1. Validates image binary integrity
        2. Preprocesses image into (1, 224, 224, 3) float32 tensor
        3. Executes inference via TFLite interpreter
        4. Calculates softmax probabilities and formatted response
        """
        if not model_loader.is_loaded:
            raise RuntimeError(
                model_loader.load_error or "Forensics model is not loaded yet."
            )

        # 1. Validate
        pil_image = validate_image_bytes(image_bytes)

        # 2. Preprocess (full-frame + aspect-preserving view when non-square)
        input_views = preprocess_views(pil_image)

        # 3. Model Inference (Thread-safe, pure model probabilities)
        start_time = time.perf_counter()
        raw_outputs = []
        with self._lock:
            input_idx = model_loader.input_details[0]["index"]
            output_idx = model_loader.output_details[0]["index"]

            for view_tensor in input_views:
                model_loader.interpreter.set_tensor(input_idx, view_tensor)
                model_loader.interpreter.invoke()
                raw_outputs.append(model_loader.interpreter.get_tensor(output_idx)[0].astype(float))
        processing_time = time.perf_counter() - start_time

        # 4. Softmax probability post-processing
        raw = np.mean(raw_outputs, axis=0)
        raw = np.nan_to_num(raw, nan=0.0, posinf=1.0, neginf=0.0)
        probs = np.clip(raw, 0.0, 1.0)
        # Normalize sum to ensure safe display percentages
        total = np.sum(probs)
        if total > 0:
            probs = probs / total
        else:
            probs = np.ones_like(probs) / len(probs)

        best_idx = int(np.argmax(probs))
        predicted_class = CLASS_NAMES[best_idx]
        confidence = round(float(probs[best_idx]) * 100.0, 2)

        probabilities: Dict[str, float] = {
            CLASS_NAMES[i]: round(float(probs[i]) * 100.0, 2)
            for i in range(len(CLASS_NAMES))
        }

        return {
            "prediction": predicted_class,
            "confidence": confidence,
            "probabilities": probabilities,
            "processing_time": round(processing_time, 3),
        }


prediction_service = PredictionService()
