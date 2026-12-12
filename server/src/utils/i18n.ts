export type SupportedLang = 'en' | 'hi' | 'kn' | 'ta';

export const SUPPORTED_LANGS: readonly SupportedLang[] = ['en', 'hi', 'kn', 'ta'] as const;

/**
 * Resolves a translation entry from a Mongoose Map or plain record,
 * falling back to `en` when the requested language is missing.
 */
export function resolveTranslation<T>(
  translations: Map<string, T> | Record<string, T> | undefined,
  lang: SupportedLang,
): { value: T | null; resolvedLang: SupportedLang } {
  if (!translations) {
    return { value: null, resolvedLang: 'en' };
  }

  const getEntry = (key: string): T | undefined => {
    if (translations instanceof Map) {
      return translations.get(key);
    }
    return translations[key];
  };

  const preferred = getEntry(lang);
  if (preferred) {
    return { value: preferred, resolvedLang: lang };
  }

  const fallback = getEntry('en');
  return { value: fallback ?? null, resolvedLang: 'en' };
}
