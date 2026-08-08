const BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'https://salon.elivateict.com').replace(/\/$/, '');

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: options.method || 'GET',
    headers: { 'Content-Type': 'application/json', ...options.headers },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok || data.success === false) {
    const error = new Error(data.message || 'Something went wrong. Please try again.');
    error.status = res.status;
    error.data = data;
    error.availableSlots = data.availableSlots || [];
    throw error;
  }

  return data.data;
}

const authHeader = (token) => ({ Authorization: `Bearer ${token}` });

// ── Auth ─────────────────────────────────────────────────────────────────
export const authRegister = ({ fullName, email, phone, password }) =>
  request('/api/auth/register', { method: 'POST', body: { fullName, email, phone, password } });

export const authLogin = ({ identifier, password }) =>
  request('/api/auth/login', { method: 'POST', body: { identifier, password } });

export const authMe = (token) =>
  request('/api/auth/me', { headers: authHeader(token) });

// ── Services (public) ───────────────────────────────────────────────────
export const getServices = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return request(`/api/services${qs ? `?${qs}` : ''}`);
};

export const getServiceById = (id) => request(`/api/services/${id}`);

// ── Services (admin) ────────────────────────────────────────────────────
export const adminGetAllServices = (token) =>
  request('/api/services/admin/all', { headers: authHeader(token) });

export const adminCreateService = (payload, token) =>
  request('/api/services', { method: 'POST', body: payload, headers: authHeader(token) });

export const adminUpdateService = (id, payload, token) =>
  request(`/api/services/${id}`, { method: 'PUT', body: payload, headers: authHeader(token) });

export const adminDeleteService = (id, token) =>
  request(`/api/services/${id}`, { method: 'DELETE', headers: authHeader(token) });

// ── Categories (public read, admin create) ──────────────────────────────
export const getCategories = () => request('/api/categories');

export const adminCreateCategory = (payload, token) =>
  request('/api/categories', { method: 'POST', body: payload, headers: authHeader(token) });

// ── Locations (public read, admin create) ───────────────────────────────
export const getLocations = () => request('/api/locations');

export const adminCreateLocation = (payload, token) =>
  request('/api/locations', { method: 'POST', body: payload, headers: authHeader(token) });

// ── Image upload (admin) ────────────────────────────────────────────────
export const adminUploadImage = async (file, token) => {
  const formData = new FormData();
  formData.append('image', file);

  const res = await fetch(`${BASE_URL}/api/upload`, {
    method: 'POST',
    headers: authHeader(token), // no Content-Type — the browser sets the multipart boundary
    body: formData,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) {
    throw new Error(data.message || 'Image upload failed. Please try again.');
  }

  return `${BASE_URL}${data.data.url}`;
};

// ── Bookings ─────────────────────────────────────────────────────────────
export const createBooking = (payload, token) =>
  request('/api/bookings', { method: 'POST', body: payload, headers: authHeader(token) });

export const getMyBookings = (token) =>
  request('/api/bookings/mine', { headers: authHeader(token) });

export const adminGetAllBookings = (token) =>
  request('/api/bookings', { headers: authHeader(token) });

export const adminUpdateBookingStatus = (id, status, token) =>
  request(`/api/bookings/${id}/status`, { method: 'PATCH', body: { status }, headers: authHeader(token) });

export const adminDeleteBooking = (id, token) =>
  request(`/api/bookings/${id}`, { method: 'DELETE', headers: authHeader(token) });
