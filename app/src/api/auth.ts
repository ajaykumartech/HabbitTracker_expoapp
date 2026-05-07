import { api } from './client';
import { AuthTokens, User } from '../types';

export const authApi = {
  signup: (data: { name: string; email: string; password: string }) =>
    api.post<{ message: string; userId: string }>('/auth/signup', data),

  login: (data: { email: string; password: string }) =>
    api.post<AuthTokens>('/auth/login', data),

  verifyEmail: (token: string) =>
    api.get<{ message: string; token: string }>(`/auth/verify-email?token=${token}`),

  resendVerification: (email: string) =>
    api.post<{ message: string }>('/auth/resend-verification', { email }),

  getMe: () => api.get<User>('/auth/me'),
};
