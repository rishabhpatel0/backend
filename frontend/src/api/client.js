const API_BASE = import.meta.env.VITE_API_URL || '/api/v1';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};

const isPublicAuthRoute = (endpoint) =>
  endpoint.startsWith('/auth/login') || endpoint.startsWith('/auth/register');

const handleUnauthorized = () => {
  localStorage.removeItem('token');
  const onAuthPage = ['/login', '/register'].some((path) =>
    window.location.pathname.startsWith(path)
  );
  if (!onAuthPage) {
    window.location.assign('/login?session=expired');
  }
};

export const apiRequest = async (endpoint, options = {}) => {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      ...getAuthHeaders(),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (response.status === 401 && !isPublicAuthRoute(endpoint)) {
    handleUnauthorized();
    throw new Error(data.message || 'Session expired. Please log in again.');
  }

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
};

export const authApi = {
  register: (body) =>
    apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) =>
    apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  getMe: () => apiRequest('/auth/me'),
};

export const notesApi = {
  getAll: () => apiRequest('/notes'),
  getOne: (id) => apiRequest(`/notes/${id}`),
  create: (body) =>
    apiRequest('/notes', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) =>
    apiRequest(`/notes/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (id) => apiRequest(`/notes/${id}`, { method: 'DELETE' }),
};
