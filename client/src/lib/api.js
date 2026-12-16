import axios from "axios";

const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(
  /\/+$/,
  ""
);

export const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 65000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("docusaathi_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error.response?.status;
    const reqUrl = error.config?.url || "";
    const isAuthCredentialCall =
      reqUrl.includes("/auth/login") || reqUrl.includes("/auth/register");

    if (status === 401 && !isAuthCredentialCall) {
      localStorage.removeItem("docusaathi_token");
      window.dispatchEvent(
        new CustomEvent("docusaathi:unauthorized", {
          detail: {
            message:
              error.response?.data?.message ||
              "Session expire ho gaya hai. Please dobara login karein.",
          },
        })
      );
    }

    const message =
      error.response?.data?.message ||
      (error.code === "ECONNABORTED"
        ? "Request timed out. Document shayad bada hai — please try again."
        : "Network error. Please check your connection or server status.");
    return Promise.reject(new Error(message));
  }
);

export async function fetchUsageApi() {
  const res = await api.get("/usage");
  return res.data;
}

export async function analyzeDocumentApi({ type, language, text, imageFiles }) {
  if (imageFiles && imageFiles.length > 0) {
    const formData = new FormData();
    formData.append("language", language);
    imageFiles.forEach((file) => {
      formData.append("images", file);
    });
    const res = await api.post(`/analyze/${type}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  }

  const res = await api.post(`/analyze/${type}`, { text, language });
  return res.data;
}

export async function generateDraftApi(payload) {
  const res = await api.post("/draft", payload);
  return res.data;
}

export async function saveReportApi(payload) {
  const res = await api.post("/reports", payload);
  return res.data;
}

export async function fetchReportsApi(type = "all") {
  const res = await api.get("/reports", {
    params: type !== "all" ? { type } : {},
  });
  return res.data;
}

export async function fetchReportByIdApi(id) {
  const res = await api.get(`/reports/${id}`);
  return res.data;
}

export async function deleteReportApi(id) {
  const res = await api.delete(`/reports/${id}`);
  return res.data;
}
