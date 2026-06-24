import { tokenStorage } from '@/shared/utils/tokenStorage';
import type { ApiResponse, AuthTokens } from '@/shared/types/auth';
import { API_URL, ApiError } from './api';

async function parseResponse<T>(response: Response): Promise<T> {
  const body = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !body.success) {
    throw new ApiError(body.message ?? 'Error en la solicitud', response.status, body.errors);
  }

  return body.data as T;
}

let refreshPromise: Promise<AuthTokens> | null = null;

async function refreshAccessToken(): Promise<AuthTokens> {
  const refreshToken = tokenStorage.getRefreshToken();
  if (!refreshToken) {
    throw new ApiError('Sesión expirada', 401);
  }

  const response = await fetch(`${API_URL}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });

  const tokens = await parseResponse<AuthTokens>(response);
  tokenStorage.setTokens(tokens.accessToken, tokens.refreshToken);
  return tokens;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  retry = true,
): Promise<T> {
  const accessToken = tokenStorage.getAccessToken();
  const headers = new Headers(options.headers);

  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }

  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });

  if (response.status === 401 && retry && tokenStorage.getRefreshToken()) {
    try {
      if (!refreshPromise) {
        refreshPromise = refreshAccessToken().finally(() => {
          refreshPromise = null;
        });
      }
      await refreshPromise;
      return apiRequest<T>(path, options, false);
    } catch {
      tokenStorage.clear();
      throw new ApiError('Sesión expirada', 401);
    }
  }

  return parseResponse<T>(response);
}

export async function apiUpload<T>(path: string, formData: FormData, retry = true): Promise<T> {
  const accessToken = tokenStorage.getAccessToken();
  const headers = new Headers();

  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }

  const response = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers,
    body: formData,
  });

  if (response.status === 401 && retry && tokenStorage.getRefreshToken()) {
    try {
      if (!refreshPromise) {
        refreshPromise = refreshAccessToken().finally(() => {
          refreshPromise = null;
        });
      }
      await refreshPromise;
      return apiUpload<T>(path, formData, false);
    } catch {
      tokenStorage.clear();
      throw new ApiError('Sesión expirada', 401);
    }
  }

  return parseResponse<T>(response);
}

export async function fetchAuthenticatedBlob(path: string, retry = true): Promise<Blob> {
  const accessToken = tokenStorage.getAccessToken();
  const headers = new Headers();

  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }

  const response = await fetch(`${API_URL}${path}`, { headers });

  if (response.status === 401 && retry && tokenStorage.getRefreshToken()) {
    try {
      if (!refreshPromise) {
        refreshPromise = refreshAccessToken().finally(() => {
          refreshPromise = null;
        });
      }
      await refreshPromise;
      return fetchAuthenticatedBlob(path, false);
    } catch {
      tokenStorage.clear();
      throw new ApiError('Sesión expirada', 401);
    }
  }

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ApiResponse<unknown> | null;
    throw new ApiError(body?.message ?? 'No se pudo cargar el archivo', response.status, body?.errors);
  }

  return response.blob();
}

export { parseResponse };
