import axios from "axios";

import { clearAccessToken, getAccessToken } from "@/lib/token-storage";

const api = axios.create({
  baseURL:
    process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000/api/v1",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      !error.config?.url?.includes("/auth/login") &&
      typeof window !== "undefined"
    ) {
      clearAccessToken();
      window.dispatchEvent(new Event("task-management:unauthorized"));
    }
    return Promise.reject(error);
  },
);

export default api;
