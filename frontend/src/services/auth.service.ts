import { API_URL, ApiError } from './api';
import { apiRequest, parseResponse } from './http';
import { tokenStorage } from '@/shared/utils/tokenStorage';
import type { ChangePasswordPayload, LoginCredentials, LoginResponse, User } from '@/shared/types/auth';

export const authService = {
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });

    const data = await parseResponse<LoginResponse>(response);
    tokenStorage.setTokens(data.tokens.accessToken, data.tokens.refreshToken);
    return data;
  },

  async getProfile(): Promise<User> {
    return apiRequest<User>('/auth/me');
  },

  async changePassword(payload: ChangePasswordPayload): Promise<LoginResponse> {
    const data = await apiRequest<LoginResponse>('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    tokenStorage.setTokens(data.tokens.accessToken, data.tokens.refreshToken);
    return data;
  },

  async logout(): Promise<void> {
    const refreshToken = tokenStorage.getRefreshToken();

    if (refreshToken) {
      try {
        await apiRequest<null>('/auth/logout', {
          method: 'POST',
          body: JSON.stringify({ refreshToken }),
        });
      } catch {
        // Si falla el logout en servidor, igual limpiamos localmente
      }
    }

    tokenStorage.clear();
  },
};

export { ApiError };
