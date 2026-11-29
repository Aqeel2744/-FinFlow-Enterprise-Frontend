import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api/v1';

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Inject JWT token & active organization ID
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('finflow_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  const activeOrgId = localStorage.getItem('finflow_active_org_id');
  if (activeOrgId) {
    config.headers['x-organization-id'] = activeOrgId;
  }

  return config;
});

// Response Interceptor: Handle 401 unauthorized & auto-refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry && !originalRequest.url?.includes('/auth/login')) {
      originalRequest._retry = true;
      try {
        const refreshRes = await axios.post(
          `${API_BASE_URL}/auth/refresh-token`,
          {},
          { withCredentials: true }
        );
        const newToken = refreshRes.data.data.accessToken;
        localStorage.setItem('finflow_token', newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (refreshErr) {
        localStorage.removeItem('finflow_token');
        localStorage.removeItem('finflow_user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);
