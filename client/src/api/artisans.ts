import { apiClient, resolveMockLang, USE_MOCK } from '@/api/client';
import { mockArtisans } from '@/mocks/artisans';
import type { Artisan, SupportedLang } from '@/types/domain';

function localizeArtisan(artisan: Artisan, lang?: SupportedLang): Artisan {
  const locale = resolveMockLang(lang);
  const localized = artisan.translations[locale];
  return {
    ...artisan,
    craftName: localized.craftName,
    bio: localized.bio,
  };
}

export const artisansApi = {
  async list(lang?: SupportedLang): Promise<Artisan[]> {
    if (USE_MOCK) {
      return mockArtisans.map((artisan) => localizeArtisan(artisan, lang));
    }
    const { data } = await apiClient.get<Artisan[]>('/artisans', { params: { lang } });
    return data;
  },

  async getById(idOrSlug: string, lang?: SupportedLang): Promise<Artisan | null> {
    if (USE_MOCK) {
      const found = mockArtisans.find((a) => a.id === idOrSlug || a.slug === idOrSlug);
      return found ? localizeArtisan(found, lang) : null;
    }
    const { data } = await apiClient.get<Artisan>(`/artisans/${idOrSlug}`, { params: { lang } });
    return data;
  },
};
