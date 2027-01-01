import api from './api';

export const authAPI = {
  register: (payload) => api.post('/auth/register', payload),
  login: (payload) => api.post('/auth/login', payload),
  me: () => api.get('/auth/me'),
};

export const userAPI = {
  getMyProfile: () => api.get('/users/profile'),
  updateMyProfile: (formDataOrPayload, isMultipart = false) =>
    api.put(
      '/users/profile',
      formDataOrPayload,
      isMultipart ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined
    ),
  getUsers: (params) => api.get('/users', { params }),
  getUserById: (id) => api.get(`/users/${id}`),
};

export const skillAPI = {
  getMeta: () => api.get('/skills/meta'),
  createSkill: (payload) => api.post('/skills', payload),
  getSkills: (params) => api.get('/skills', { params }),
  updateSkill: (id, payload) => api.put(`/skills/${id}`, payload),
  deleteSkill: (id) => api.delete(`/skills/${id}`),
};

export const matchAPI = {
  getMatches: (params) => api.get('/matches', { params }),
};

export const requestAPI = {
  createRequest: (payload) => api.post('/requests', payload),
  getSent: (params) => api.get('/requests/sent', { params }),
  getReceived: (params) => api.get('/requests/received', { params }),
  getHistory: () => api.get('/requests/history'),
  accept: (id) => api.patch(`/requests/${id}/accept`),
  reject: (id) => api.patch(`/requests/${id}/reject`),
  cancel: (id) => api.patch(`/requests/${id}/cancel`),
  complete: (id) => api.patch(`/requests/${id}/complete`),
};

export const sessionAPI = {
  createSession: (payload) => api.post('/sessions', payload),
  getSessions: (params) => api.get('/sessions', { params }),
  updateSession: (id, payload) => api.patch(`/sessions/${id}`, payload),
  deleteSession: (id) => api.delete(`/sessions/${id}`),
};

export const reviewAPI = {
  createReview: (payload) => api.post('/reviews', payload),
  getMyOverview: () => api.get('/reviews/my-overview'),
  getForUser: (userId) => api.get(`/reviews/${userId}`),
};

export const dashboardAPI = {
  getDashboard: () => api.get('/dashboard'),
};

export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: (params) => api.get('/admin/users', { params }),
  updateUserStatus: (id, isActive) => api.patch(`/admin/users/${id}/status`, { isActive }),
  getSkills: () => api.get('/admin/skills'),
  getRequests: () => api.get('/admin/requests'),
};
