"""Image normalization, EXIF orientation correction, and tensor preparation."""

import numpy as np
from PIL import Image, ImageOps
from app.core.config import INPUT_SHAPE


def _to_rgb_safe(image: Image.Image) -> Image.Image:
    """
    Safely converts any Pillow image mode (RGBA, LA, P, CMYK, L, 16-bit I/I;16, float F)
    to clean 3-channel 8-bit RGB without alpha-channel garbage or 16-bit clipping.
    """
    # For animated formats (GIF, animated WEBP, multi-page TIFF), use the first frame
    if getattr(image, "is_animated", False):
        image.seek(0)

    # Normalize 16-bit / 32-bit / float grayscale images to 0..255 uint8 before RGB conversion
    if image.mode.startswith(("I", "F")):
        arr = np.array(image, dtype=np.float32)
        min_val, max_val = float(np.min(arr)), float(np.max(arr))
        if max_val > min_val:
            if max_val > 255.0:
                arr = ((arr - min_val) / (max_val - min_val)) * 255.0
            elif max_val <= 1.0 and min_val >= 0.0:
                arr = arr * 255.0
        arr = np.clip(arr, 0.0, 255.0).astype(np.uint8)
        image = Image.fromarray(arr, mode="L")

    # Handle palette images with transparency cleanly via RGBA first
    if image.mode == "P" and "transparency" in image.info:
        image = image.convert("RGBA")

    # Composite transparent images (RGBA, LA, PA) onto a clean white background
    # so hidden RGB values under alpha=0 don't create false tampering edges
    if image.mode in ("RGBA", "LA", "PA"):
        rgba = image.convert("RGBA")
        background = Image.new("RGBA", rgba.size, (255, 255, 255, 255))
        composited = Image.alpha_composite(background, rgba)
        return composited.convert("RGB")

    if image.mode != "RGB":
        return image.convert("RGB")

    return image


def _prepare_base_rgb(image: Image.Image) -> Image.Image:
    """Applies EXIF orientation correction and safe 8-bit RGB conversion."""
    try:
        image = ImageOps.exif_transpose(image)
    except Exception:
        pass
    return _to_rgb_safe(image)


def _to_tensor_batch(image: Image.Image) -> np.ndarray:
    """Resizes a single RGB PIL image to (1, 224, 224, 3) float32 in [0, 255]."""
    if image.size != INPUT_SHAPE:
        image_resized = image.resize(INPUT_SHAPE, Image.Resampling.LANCZOS)
    else:
        image_resized = image
    tensor_data = np.array(image_resized, dtype=np.float32)
    return np.expand_dims(tensor_data, axis=0)


def preprocess_image(image: Image.Image) -> np.ndarray:
    """
    Decodes and prepares an image according to the model's exact training pipeline:
    1. Transposes according to EXIF orientation tag (corrects rotated phone uploads)
    2. Safely converts any image mode/depth/transparency to standard 3-channel RGB
    3. Resizes with high-quality LANCZOS filtering to 224x224 (matching dataset preparation)
    4. Casts to float32 (values [0, 255]) - model retains internal Rescaling/Normalization layers
    5. Adds batch dimension: shape (1, 224, 224, 3)
    """
    rgb_image = _prepare_base_rgb(image)
    return _to_tensor_batch(rgb_image)


def preprocess_views(image: Image.Image) -> list[np.ndarray]:
    """
    Prepares one or more (1, 224, 224, 3) float32 views for inference without
    any artificial scaling factors:
    - Always includes the exact full-frame 224x224 LANCZOS resize.
    - For strongly non-square images (aspect ratio > 1.25), also includes an
      aspect-preserving center-square crop so wide/tall images are not distorted.
    """
    rgb_image = _prepare_base_rgb(image)
    views = [_to_tensor_batch(rgb_image)]

    w, h = rgb_image.size
    if min(w, h) > 0 and (max(w, h) / min(w, h)) > 1.25:
        side = min(w, h)
        left = (w - side) // 2
        top = (h - side) // 2
        center_sq = rgb_image.crop((left, top, left + side, top + side))
        views.append(_to_tensor_batch(center_sq))

    return views
