import axios from "axios";
import { API_BASE_URL } from "@/constants";
import { clearStoredToken, getStoredToken } from "@/lib/utils";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

apiClient.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== "undefined") {
      const currentPath = window.location.pathname;
      const isAuthRoute =
        currentPath.startsWith("/login") || currentPath.startsWith("/register");
      const token = getStoredToken();
      if (token && !isAuthRoute) {
        clearStoredToken();
      }
    }
    return Promise.reject(error);
  },
);

export default apiClient;
