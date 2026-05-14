import api from './client.js'

// ── Auth ──────────────────────────────────────────────────
export const authAPI = {
  signup:   (data)  => api.post('/api/auth/signup', data),
  login:    (data)  => api.post('/api/auth/login', data),
  me:       ()      => api.get('/api/auth/me'),
  setTheme: (theme) => api.patch('/api/auth/theme', { theme }),
}

// ── Subjects ──────────────────────────────────────────────
export const subjectsAPI = {
  list:   ()       => api.get('/api/subjects'),
  stats:  ()       => api.get('/api/subjects/stats/all'),
  create: (data)   => api.post('/api/subjects', data),
  update: (id, d)  => api.patch(`/api/subjects/${id}`, d),
  delete: (id)     => api.delete(`/api/subjects/${id}`),
}

// ── Subtopics ─────────────────────────────────────────────
export const subtopicsAPI = {
  list:       (subjectId) => api.get('/api/subtopics', { params: { subjectId } }),
  create:     (data)      => api.post('/api/subtopics', data),
  update:     (id, d)     => api.patch(`/api/subtopics/${id}`, d),
  delete:     (id)        => api.delete(`/api/subtopics/${id}`),
}

// ── Entries ───────────────────────────────────────────────
export const entriesAPI = {
  list:          (params) => api.get('/api/entries', { params }),
  get:           (id)     => api.get(`/api/entries/${id}`),
  create:        (data)   => api.post('/api/entries', data),
  update:        (id, d)  => api.patch(`/api/entries/${id}`, d),
  delete:        (id)     => api.delete(`/api/entries/${id}`),
  toggleRevision:(id)     => api.post(`/api/entries/${id}/toggle-revision`),
  markReviewed:  (id)     => api.post(`/api/entries/${id}/mark-reviewed`),
  dashboardStats:()       => api.get('/api/entries/dashboard/stats'),
  revision:      ()       => api.get('/api/entries', { params: { revision: true } }),
  due:           ()       => api.get('/api/entries', { params: { due: true } }),
}
