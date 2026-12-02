const rawBackendUrl = import.meta.env.VITE_BACKEND_URL?.trim();

const normalizedBackendUrl = rawBackendUrl
  ? (/^https?:\/\//i.test(rawBackendUrl) ? rawBackendUrl : `https://${rawBackendUrl}`).replace(/\/+$/, '')
  : '';

export const API_BASE_URL = normalizedBackendUrl
  ? `${normalizedBackendUrl}/api`
  : '/api';
