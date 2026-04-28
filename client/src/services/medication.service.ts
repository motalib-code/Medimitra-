import { api } from './api';

export const medicationService = {
  getAll: () => api.get('/medications'),
  create: (data: any) => api.post('/medications', data),
  update: (id: string, data: any) => api.put(`/medications/${id}`, data),
  delete: (id: string) => api.delete(`/medications/${id}`),
  pause: (id: string) => api.post(`/medications/${id}/pause`),
  resume: (id: string) => api.post(`/medications/${id}/resume`),
  search: (q: string) => api.get(`/medications/search?q=${q}`),
};

export const adherenceService = {
  log: (data: any) => api.post('/adherence/log', data),
  getHistory: () => api.get('/adherence/history'),
  getCalendar: () => api.get('/adherence/calendar'),
  getStreak: () => api.get('/adherence/streak'),
  getStats: (period?: string) => api.get(`/adherence/stats${period ? `?period=${period}` : ''}`),
};
