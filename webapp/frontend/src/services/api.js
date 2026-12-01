import axios from "axios";

const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000").replace(/\/+$/, "");

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 45000,
});

export const api = {
  async getHealth() {
    const response = await apiClient.get("/api/v1/health");
    return response.data;
  },

  async getModelInfo() {
    const response = await apiClient.get("/api/v1/model-info");
    return response.data;
  },

  async predictImage(file) {
    const formData = new FormData();
    formData.append("file", file);

    const response = await apiClient.post("/api/v1/predict", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data;
  },
};
