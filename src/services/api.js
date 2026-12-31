
import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    withCredentials: true
});

let csrfToken = null;

export const getCSRFToken = async () => {
    const response = await api.get("csrf/");
    csrfToken = response.data.csrfToken;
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

export default api;
