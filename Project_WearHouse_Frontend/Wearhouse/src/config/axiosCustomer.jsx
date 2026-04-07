import axios from "axios";

export const customerAPI = axios.create({
  baseURL: "http://127.0.0.1:8000/api/v1/customer/",
  withCredentials: true,
});

// ✅ Add interceptor to include Authorization header
customerAPI.interceptors.request.use(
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

