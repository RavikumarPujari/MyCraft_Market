import axios from 'axios';
import { usePrefsStore } from '@/store/prefs';
import type { SupportedLang } from '@/types/domain';

export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const lang = usePrefsStore.getState().language;
  config.params = { lang, ...(config.params as Record<string, unknown> | undefined) };
  return config;
});

/** Picks localized field in mock mode (supports en + hi with en fallback for kn/ta). */
export function resolveMockLang(lang?: SupportedLang): 'en' | 'hi' {
  const active = lang ?? usePrefsStore.getState().language;
  return active === 'hi' ? 'hi' : 'en';
}
