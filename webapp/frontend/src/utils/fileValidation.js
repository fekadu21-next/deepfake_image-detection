/**
 * Validates uploaded image format and file size client-side.
 * Accepts any standard or modern image extension up to 15 MB.
 */
const MAX_FILE_SIZE_MB = 15;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

const IMAGE_EXTENSION_REGEX =
  /\.(jpe?g|png|webp|bmp|gif|tiff?|avif|heic|heif|ico|jfif|pjpeg|pjp|ppm|pgm|pbm|tga|dds|svg)$/i;

export function validateImageFile(file) {
  if (!file) {
    return { valid: false, error: "Please choose an image file." };
  }

  const hasImageMime = Boolean(file.type && file.type.startsWith("image/"));
  const hasImageExt = Boolean(file.name && IMAGE_EXTENSION_REGEX.test(file.name));

  if (!hasImageMime && !hasImageExt) {
    return {
      valid: false,
      error: "Unsupported file type. Please upload a valid image file (JPG, PNG, WEBP, BMP, TIFF, GIF, AVIF, etc.).",
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: "Selected file is empty.",
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `File is too large (${(file.size / (1024 * 1024)).toFixed(1)} MB). Maximum allowed size is ${MAX_FILE_SIZE_MB} MB.`,
    };
  }

  return { valid: true, error: null };
}
