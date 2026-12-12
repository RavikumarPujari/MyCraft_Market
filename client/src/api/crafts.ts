import { apiClient, resolveMockLang, USE_MOCK } from '@/api/client';
import { mockCrafts } from '@/mocks/crafts';
import type { Craft, SupportedLang } from '@/types/domain';

function localizeCraft(craft: Craft, lang?: SupportedLang): Craft {
  const locale = resolveMockLang(lang);
  const localized = craft.translations[locale];
  return {
    ...craft,
    name: localized.name,
    summary: localized.summary,
  };
}

export const craftsApi = {
  async list(lang?: SupportedLang): Promise<Craft[]> {
    if (USE_MOCK) {
      return mockCrafts.map((craft) => localizeCraft(craft, lang));
    }
    const { data } = await apiClient.get<Craft[]>('/crafts', { params: { lang } });
    return data;
  },

  async getBySlug(slug: string, lang?: SupportedLang): Promise<Craft | null> {
    if (USE_MOCK) {
      const found = mockCrafts.find((c) => c.slug === slug);
      return found ? localizeCraft(found, lang) : null;
    }
    const { data } = await apiClient.get<Craft>(`/crafts/${slug}`, { params: { lang } });
    return data;
  },
};
