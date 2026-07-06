import axios from "axios";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

type HttpClient = {
  get: (url: string, config?: unknown) => Promise<{ data: unknown }>;
  post: (
    url: string,
    data?: unknown,
    config?: unknown,
  ) => Promise<{ data: unknown }>;
  patch: (
    url: string,
    data?: unknown,
    config?: unknown,
  ) => Promise<{ data: unknown }>;
  delete: (url: string, config?: unknown) => Promise<{ data: unknown }>;
  interceptors: {
    request: {
      use: (onFulfilled: (config: any) => any, onRejected?: (error: any) => any) => void;
    };
    response: {
      use: (
        onFulfilled: (response: any) => any,
        onRejected?: (error: any) => any,
      ) => void;
    };
  };
};

export const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10_000,
}) as HttpClient;

api.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("fcm_access_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("fcm_access_token");
        localStorage.removeItem("fcm_user");
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  },
);

export default api;
