
import axios from "axios";

const api = axios.create({
    baseURL: "/api/",
    withCredentials: true
});

let csrfToken = null;

export const getCSRFToken = async () => {
    const response = await api.get("csrf/");
    csrfToken = response.data.csrfToken;
    if (typeof csrfToken !== "string" || csrfToken.length === 0) {
        throw new Error("The API did not return a CSRF token.");
    }
    return csrfToken;
};

api.interceptors.request.use((config) => {
    const method = config.method?.toLowerCase();

    if (
        method &&
        !["get", "head", "options", "trace"].includes(method)
    ) {
        if (csrfToken) {
            config.headers["X-CSRFToken"] = csrfToken;
        }
    }

    return config;
});

let refreshPromise = null;

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        const isAuthRequest = /(?:^|\/)(?:login|token\/refresh|logout)\/?$/.test(
            originalRequest?.url || ""
        );

        if (
            error.response?.status !== 401
            || !originalRequest
            || originalRequest._retry
            || isAuthRequest
        ) {
            return Promise.reject(error);
        }

        originalRequest._retry = true;
        if (!refreshPromise) {
            refreshPromise = api.post("token/refresh/").finally(() => {
                refreshPromise = null;
            });
        }

        try {
            await refreshPromise;
            return api(originalRequest);
        } catch (refreshError) {
            return Promise.reject(refreshError);
        }
    }
);

export default api;
