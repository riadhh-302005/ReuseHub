/**
 * frontend/src/api/axiosClient.js
 * Purpose: Configures a shared Axios instance for all requests to the Django backend.
 * Enables credentials (session cookies) and automatically attaches Django's
 * CSRF token header (X-CSRFToken) on POST, PUT, PATCH, and DELETE requests.
 */

import axios from 'axios';

// Use VITE_API_URL if provided, same-origin in production builds, or localhost:8000 in local dev.
const API_BASE_URL =
  import.meta.env.VITE_API_URL !== undefined
    ? import.meta.env.VITE_API_URL
    : import.meta.env.PROD
    ? window.location.origin
    : `http://${window.location.hostname}:8000`;

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Sends Django sessionid & csrftoken cookies with every request
});

/**
 * Reads a named cookie from document.cookie.
 * Used to extract Django's 'csrftoken' cookie.
 */
export function getCookie(name) {
  const cookies = document.cookie ? document.cookie.split('; ') : [];
  for (const cookie of cookies) {
    const [key, ...valueParts] = cookie.split('=');
    if (key === name) {
      return decodeURIComponent(valueParts.join('='));
    }
  }
  return null;
}

/**
 * Ensures the browser has a valid csrftoken cookie from Django before making
 * state-changing requests.
 */
export async function ensureCsrfCookie() {
  if (!getCookie('csrftoken')) {
    await axiosClient.get('/api/csrf/');
  }
}

// Request interceptor: attach X-CSRFToken header on unsafe HTTP methods
axiosClient.interceptors.request.use(async (config) => {
  const method = (config.method || 'get').toLowerCase();
  const unsafeMethods = ['post', 'put', 'patch', 'delete'];

  if (unsafeMethods.includes(method)) {
    let csrfToken = getCookie('csrftoken');
    if (!csrfToken) {
      const response = await axios.get(`${API_BASE_URL}/api/csrf/`, {
        withCredentials: true,
      });
      csrfToken = response.data?.csrfToken || getCookie('csrftoken');
    }
    if (csrfToken) {
      config.headers['X-CSRFToken'] = csrfToken;
    }
  }

  return config;
});

export default axiosClient;
