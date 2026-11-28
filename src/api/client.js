import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:4000/api/v1";

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("mini-crm-token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 401 &&
      !error.config?.url?.includes("/auth/login")
    ) {
      sessionStorage.removeItem("mini-crm-token");
      sessionStorage.removeItem("mini-crm-user");
      window.dispatchEvent(new Event("crm:session-expired"));
    }
    return Promise.reject(error);
  },
);

export const getData = (response) => response?.data?.data;
export const getMeta = (response) => response?.data?.meta;
export function errorMessage(
  error,
  fallback = "Something went wrong. Please try again.",
) {
  const data = error?.response?.data;
  if (data?.message) return data.message;
  if (data?.errors && Array.isArray(data.errors))
    return data.errors.map((e) => e.message).join(", ");
  if (error?.message === "Network Error")
    return "Cannot reach the API. Check that the backend is running and the API URL is correct.";
  return fallback;
}
