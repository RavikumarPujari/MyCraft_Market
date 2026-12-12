import { apiClient, resolveMockLang, USE_MOCK } from '@/api/client';
import { mockCrafts } from '@/mocks/crafts';
import type { ApiListResponse, Craft, SupportedLang } from '@/types/domain';

export interface CraftListParams {
  region?: string;
  gi?: 'true' | 'false';
  lang?: SupportedLang;
}

function localizeCraft(craft: Craft, lang?: SupportedLang): Craft {
  const locale = resolveMockLang(lang);
  const localized = craft.translations?.[locale];
  if (!localized) return craft;
  return {
    ...craft,
    lang: lang ?? craft.lang,
    name: localized.name,
    story: localized.story,
  };
}

export const craftsApi = {
  async list(params: CraftListParams = {}): Promise<Craft[]> {
    if (USE_MOCK) {
      const regionFilter = params.region?.trim().toLowerCase();
      return mockCrafts
        .filter((craft) => {
          if (!regionFilter) return true;
          return (
            craft.regionId === params.region ||
            craft.region?.state.toLowerCase().includes(regionFilter) ||
            craft.region?.cluster.toLowerCase().includes(regionFilter)
          );
        })
        .filter((craft) =>
          params.gi === 'true' ? craft.isGiTagged : params.gi === 'false' ? !craft.isGiTagged : true
        )
        .map((craft) => localizeCraft(craft, params.lang));
    }

    const { data } = await apiClient.get<ApiListResponse<Craft>>('/crafts', { params });
    return data.data;
  },
};
