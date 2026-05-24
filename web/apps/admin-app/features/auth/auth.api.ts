import { apiClient } from '@coe/utils/api';
import type { LoginRequest, LoginResponse, UserProfile } from './auth.types';

export const authApi = {
  login: (data: LoginRequest) =>
    apiClient<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  me: () => apiClient<UserProfile>('/auth/me'),

  logout: () =>
    apiClient<void>('/auth/logout', { method: 'POST' }),

  refreshToken: (refreshToken: string) =>
    apiClient<LoginResponse>('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    }),
};