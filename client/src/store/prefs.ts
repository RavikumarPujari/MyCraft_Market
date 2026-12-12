import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CurrencyCode, SupportedLang } from '@/types/domain';

interface PrefsState {
  language: SupportedLang;
  currency: CurrencyCode;
  setLanguage: (language: SupportedLang) => void;
  setCurrency: (currency: CurrencyCode) => void;
}

export const usePrefsStore = create<PrefsState>()(
  persist(
    (set) => ({
      language: 'en',
      currency: 'INR',
      setLanguage: (language) => set({ language }),
      setCurrency: (currency) => set({ currency }),
    }),
    {
      name: 'craft-market-prefs',
    }
  )
);
