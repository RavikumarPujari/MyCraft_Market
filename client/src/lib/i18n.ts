import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from '@/locales/en.json';
import hi from '@/locales/hi.json';
import kn from '@/locales/kn.json';
import ta from '@/locales/ta.json';
import { SUPPORTED_LANGUAGES, type SupportedLang } from '@/types/domain';

export const LANGUAGE_LABELS: Record<SupportedLang, { native: string; code: string }> = {
  en: { native: 'English', code: 'EN' },
  hi: { native: 'हिन्दी', code: 'HI' },
  kn: { native: 'ಕನ್ನಡ', code: 'KN' },
  ta: { native: 'தமிழ்', code: 'TA' },
};

export function isSupportedLang(value: string | undefined): value is SupportedLang {
  return Boolean(value && (SUPPORTED_LANGUAGES as readonly string[]).includes(value));
}

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    hi: { translation: hi },
    kn: { translation: kn },
    ta: { translation: ta },
  },
  lng: 'en',
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
