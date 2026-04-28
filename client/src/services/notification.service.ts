import { api } from './api';

export const notificationService = {
  subscribe: (token: string) => api.post('/notifications/subscribe', { token }),
  test: () => api.post('/notifications/test'),
  getSettings: () => api.get('/notifications/settings'),
  updateSettings: (data: any) => api.put('/notifications/settings', data),
};

export async function requestNotificationPermission(): Promise<string | null> {
  if (!('Notification' in window)) return null;

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') return null;

  // In a real app, this would get the FCM token
  return 'mock-fcm-token';
}
