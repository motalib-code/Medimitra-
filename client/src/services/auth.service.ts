import api from './api';
import { LoginRequest, RegisterRequest, AuthResponse } from '../types';

export const authService = {
  register: (data: RegisterRequest) => api.post<{ data: AuthResponse }>('/auth/register', data),
  login: (data: LoginRequest) => api.post<{ data: AuthResponse }>('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  refreshToken: (refreshToken: string) =>
    api.post<{ data: { accessToken: string; refreshToken: string } }>('/auth/refresh', { refreshToken }),
  setupMFA: () => api.post('/auth/mfa/setup'),
  verifyMFA: (secret: string, token: string) => api.post('/auth/mfa/verify', { secret, token }),
  verifyMFALogin: (userId: string, token: string) =>
    api.post<{ data: AuthResponse }>('/auth/mfa/verify-login', { userId, token }),
};
