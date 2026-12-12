import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/store/auth';
import { usePrefsStore } from '@/store/prefs';
import type { ApiErrorPayload, AuthSessionResponse, SupportedLang } from '@/types/domain';

export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

const rawBase = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');
export const API_BASE_URL = rawBase.endsWith('/api') ? rawBase : `${rawBase}/api`;

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const lang = usePrefsStore.getState().language;
  const accessToken = useAuthStore.getState().accessToken;

  config.params = {
    lang,
    ...(config.params as Record<string, unknown> | undefined),
  };

  if (accessToken && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  const { refreshToken, updateSession, clearSession } = useAuthStore.getState();
  if (!refreshToken) return null;

  try {
    const { data } = await axios.post<AuthSessionResponse>(`${API_BASE_URL}/auth/refresh`, {
      refreshToken,
    });
    updateSession({
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
      user: data.user,
    });
    return data.accessToken;
  } catch {
    clearSession();
    return null;
  }
}

interface RetriableConfig extends InternalAxiosRequestConfig {
  _retried?: boolean;
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorPayload>) => {
    const original = error.config as RetriableConfig | undefined;
    const isAuthEndpoint =
      original?.url?.includes('/auth/refresh') || original?.url?.includes('/auth/verify');

    if (
      error.response?.status === 401 &&
      original &&
      !original._retried &&
      !isAuthEndpoint &&
      useAuthStore.getState().refreshToken
    ) {
      original._retried = true;
      if (!refreshPromise) {
        refreshPromise = refreshAccessToken().finally(() => {
          refreshPromise = null;
        });
      }
      const nextToken = await refreshPromise;
      if (nextToken) {
        original.headers.Authorization = `Bearer ${nextToken}`;
        return apiClient(original);
      }
    }

    return Promise.reject(error);
  }
);

/** Picks localized field in mock mode (supports en + hi with en fallback for kn/ta). */
export function resolveMockLang(lang?: SupportedLang): 'en' | 'hi' {
  const active = lang ?? usePrefsStore.getState().language;
  return active === 'hi' ? 'hi' : 'en';
}

/** Extracts a readable message from Express API error envelopes or network failures. */
export function getApiErrorMessage(err: unknown, fallback = 'Something went wrong'): string {
  if (axios.isAxiosError<ApiErrorPayload>(err)) {
    const apiMsg = err.response?.data?.error?.message;
    const firstDetail = err.response?.data?.error?.details?.[0]?.message;
    if (firstDetail && apiMsg) return `${apiMsg}: ${firstDetail}`;
    if (apiMsg) return apiMsg;
    if (err.message) return err.message;
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}
