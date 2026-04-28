import { api } from './api';

export const symptomService = {
  log: (data: any) => api.post('/symptoms/log', data),
  getHistory: (params?: any) => api.get('/symptoms/history', { params }),
  getTrends: (params?: any) => api.get('/symptoms/trends', { params }),
  exportPdf: (params: any) => api.get('/symptoms/export/pdf', { params, responseType: 'blob' }),
  getTemplates: (condition: string) => api.get(`/symptoms/templates/${condition}`),
};
