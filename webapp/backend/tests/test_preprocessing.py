import os
import io
import pytest
import numpy as np
from PIL import Image
from app.services.preprocessing import preprocess_image
from app.services.image_validator import validate_image_bytes
from fastapi import HTTPException


def test_preprocessing_output_shape_and_dtype():
    img = Image.new("RGB", (640, 480), color=(128, 64, 32))
    tensor = preprocess_image(img)
    assert tensor.shape == (1, 224, 224, 3)
    assert tensor.dtype == np.float32
    assert tensor.max() <= 255.0
    assert tensor.min() >= 0.0


def test_preprocessing_handles_rgba():
    img = Image.new("RGBA", (100, 100), color=(255, 0, 0, 128))
    tensor = preprocess_image(img)
    assert tensor.shape == (1, 224, 224, 3)


def test_image_validator_rejects_empty():
    with pytest.raises(HTTPException) as exc:
        validate_image_bytes(b"")
    assert exc.value.status_code == 400


def test_image_validator_accepts_valid_jpeg():
    buf = io.BytesIO()
    img = Image.new("RGB", (100, 100), color="blue")
    img.save(buf, format="JPEG")
    valid_img = validate_image_bytes(buf.getvalue())
    assert valid_img.format == "JPEG"
