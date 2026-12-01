"""Validates uploaded image files thoroughly against size, readability, and corruption."""

import io
from PIL import Image, ImageFile, UnidentifiedImageError
from fastapi import HTTPException, status
from app.core.config import MAX_FILE_SIZE_BYTES, MAX_FILE_SIZE_MB

# Allow slightly truncated JPEGs from mobile/camera exports while still rejecting broken files
ImageFile.LOAD_TRUNCATED_IMAGES = True


def validate_image_bytes(content: bytes) -> Image.Image:
    """
    Validates image binary content:
    - Enforces max upload size (15 MB)
    - Accepts any valid raster image format decodable by Pillow
    - Ensures valid image headers and full pixel decodability
    """
    if not content:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty.",
        )

    if len(content) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds maximum allowed size of {MAX_FILE_SIZE_MB} MB.",
        )

    try:
        with Image.open(io.BytesIO(content)) as probe:
            probe.verify()
    except (UnidentifiedImageError, OSError, ValueError, SyntaxError) as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid, damaged, or unsupported image file.",
        ) from exc

    # Re-open and force-load pixel data so downstream preprocessing never hits truncated/lazy-decode failures
    try:
        image = Image.open(io.BytesIO(content))
        image.load()
    except (UnidentifiedImageError, OSError, ValueError, SyntaxError) as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Image pixel data is corrupted or unreadable.",
        ) from exc

    return image
