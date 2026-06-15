import axios from 'axios'
import { mockAuth, mockStickers, mockUsers } from './mockApi.jsx'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

// ---- Real API ----------------------------------------------

const API_BASE = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({ baseURL: API_BASE })

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// ---- Exports (swap real <-> mock based on VITE_USE_MOCK) ---

export const authApi = USE_MOCK ? mockAuth : {
  login:          (username, password) => api.post('/auth/login', { username, password }),
  me:             ()                   => api.get('/auth/me'),
  changePassword: (currentPassword, newPassword) => api.post('/auth/change-password', { currentPassword, newPassword }),
}

export const stickersApi = USE_MOCK ? mockStickers : {
  getAll:       ()     => api.get('/stickers'),
  toggle:       (code) => api.post('/stickers/toggle', { code }),
  getStats:     ()     => api.get('/stickers/stats'),
  getLeaderboard: ()   => api.get('/stickers/leaderboard'),
}

export const usersApi = USE_MOCK ? mockUsers : {
  getAll:        ()         => api.get('/users'),
  create:        (data)     => api.post('/users', data),
  update:        (id, data) => api.put(`/users/${id}`, data),
  resetPassword: (id, pw)   => api.post(`/users/${id}/reset-password`, { newPassword: pw }),
  deactivate:    (id)       => api.delete(`/users/${id}`),
  getUserStats:  (id)       => api.get(`/users/${id}/stats`),
}

export default api
