import { useState, useCallback } from "react";
import { api } from "../services/api";
import { validateImageFile } from "../utils/fileValidation";

export function usePrediction() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [metadata, setMetadata] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleUpload = useCallback((selectedFile) => {
    if (!selectedFile) return;

    const validation = validateImageFile(selectedFile);
    if (!validation.valid) {
      setError(validation.error);
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    setFile(selectedFile);
    setPreviewUrl(objectUrl);
    setPrediction(null);
    setError(null);

    // Read image dimensions
    const img = new Image();
    img.onload = () => {
      setMetadata({
        name: selectedFile.name,
        size: selectedFile.size,
        type: selectedFile.type,
        width: img.naturalWidth,
        height: img.naturalHeight,
      });
    };
    img.src = objectUrl;
  }, [previewUrl]);

  const analyzeImage = useCallback(async () => {
    if (!file) {
      setError("Please select an image first.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await api.predictImage(file);
      setPrediction(result);
    } catch (err) {
      const msg =
        err.response?.data?.detail ||
        err.message ||
        "Inference failed. Please ensure the backend is running.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [file]);

  const reset = useCallback(() => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setFile(null);
    setPreviewUrl(null);
    setMetadata(null);
    setPrediction(null);
    setError(null);
    setLoading(false);
  }, [previewUrl]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    file,
    previewUrl,
    metadata,
    prediction,
    loading,
    error,
    handleUpload,
    analyzeImage,
    reset,
    clearError,
  };
}
