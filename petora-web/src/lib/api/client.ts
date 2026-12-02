import axios from "axios";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_GATEWAY_URL ||
  process.env.NEXT_PUBLIC_AUTH_API_URL ||
  "";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
});

// Request interceptor to inject Authorization token & correlation ID
apiClient.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("petora_access_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      
      const activeBusinessId = localStorage.getItem("petora_active_business_id");
      if (activeBusinessId) {
        config.headers["X-Business-Id"] = activeBusinessId;
      }

      // Generate a client correlation ID for tracking
      if (!config.headers["X-Correlation-Id"]) {
        config.headers["X-Correlation-Id"] = `req-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for token refresh / unified error handling
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // Auto-refresh token if 401 and refresh token exists
    if (error.response?.status === 401 && !originalRequest._retry && typeof window !== "undefined") {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem("petora_refresh_token");
      if (refreshToken) {
        try {
          const res = await axios.post(`${API_BASE_URL}/api/auth/refresh`, { refreshToken });
          const newAccessToken = res.data?.data?.accessToken || res.data?.accessToken;
          if (!newAccessToken) throw new Error("Missing access token");
          localStorage.setItem("petora_access_token", newAccessToken);
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return apiClient(originalRequest);
        } catch {
          localStorage.removeItem("petora_access_token");
          localStorage.removeItem("petora_refresh_token");
        }
      }
    }
    return Promise.reject(error);
  }
);
