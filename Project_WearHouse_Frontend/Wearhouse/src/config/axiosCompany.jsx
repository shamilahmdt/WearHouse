import axios from "axios";

export const companyAPI = axios.create({
  baseURL: "http://127.0.0.1:8000/api/v1/company/",
  withCredentials: true,
});

// ✅ Add interceptor to include Authorization header
companyAPI.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
