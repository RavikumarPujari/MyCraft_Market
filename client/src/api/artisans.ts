import { apiClient, resolveMockLang, USE_MOCK } from '@/api/client';
import { mockArtisans } from '@/mocks/artisans';
import { mockProducts } from '@/mocks/products';
import type {
  ApiItemResponse,
  ApiListResponse,
  Artisan,
  BecomeArtisanPayload,
  CurrencyCode,
  Product,
  SupportedLang,
} from '@/types/domain';

export interface ArtisanListParams {
  craft?: string;
  region?: string;
  verified?: 'true' | 'false';
  page?: number;
  limit?: number;
  lang?: SupportedLang;
}

function localizeArtisan(artisan: Artisan, lang?: SupportedLang): Artisan {
  const locale = resolveMockLang(lang);
  const localized = artisan.translations?.[locale];
  if (!localized) return artisan;
  return {
    ...artisan,
    lang: lang ?? artisan.lang,
    bio: localized.bio,
  };
}

export const artisansApi = {
  async list(params: ArtisanListParams = {}): Promise<ApiListResponse<Artisan>> {
    if (USE_MOCK) {
      const page = params.page ?? 1;
      const limit = params.limit ?? 12;
      const regionFilter = params.region?.trim().toLowerCase();

      const filtered = mockArtisans
        .filter((a) =>
          params.craft
            ? a.primaryCraft?.slug === params.craft || a.primaryCraftId === params.craft
            : true
        )
        .filter((a) => {
          if (!regionFilter) return true;
          return (
            a.regionId === params.region ||
            a.region?.state.toLowerCase().includes(regionFilter) ||
            a.region?.cluster.toLowerCase().includes(regionFilter)
          );
        })
        .filter((a) =>
          params.verified === 'true' ? a.verified : params.verified === 'false' ? !a.verified : true
        )
        .map((a) => localizeArtisan(a, params.lang));

      const total = filtered.length;
      const start = (page - 1) * limit;
      return {
        data: filtered.slice(start, start + limit),
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.max(1, Math.ceil(total / limit)),
        },
        meta: { lang: params.lang ?? 'en' },
      };
    }

    const { data } = await apiClient.get<ApiListResponse<Artisan>>('/artisans', { params });
    return data;
  },

  async getBySlug(
    slugOrId: string,
    lang?: SupportedLang,
    currency: CurrencyCode = 'INR'
  ): Promise<Artisan | null> {
    if (USE_MOCK) {
      const found = mockArtisans.find((a) => a.slug === slugOrId || a.id === slugOrId);
      if (!found) return null;
      const localized = localizeArtisan(found, lang);
      const locale = resolveMockLang(lang);
      const artisanProducts = mockProducts
        .filter((p) => p.artisanId === found.id)
        .map((p) => ({
          ...p,
          title: p.translations?.[locale]?.title ?? p.title,
          story: p.translations?.[locale]?.story ?? p.story,
        }));
      return { ...localized, products: artisanProducts };
    }

    const { data } = await apiClient.get<ApiItemResponse<Artisan>>(
      `/artisans/${encodeURIComponent(slugOrId)}`,
      { params: { lang, currency } }
    );
    return data.data;
  },

  async getMe(): Promise<Artisan> {
    if (USE_MOCK) {
      return mockArtisans[0];
    }
    const { data } = await apiClient.get<ApiItemResponse<Artisan>>('/artisans/me');
    return data.data;
  },

  async updateMe(payload: Partial<BecomeArtisanPayload>): Promise<Artisan> {
    if (USE_MOCK) {
      return {
        ...mockArtisans[0],
        displayName: payload.displayName ?? mockArtisans[0].displayName,
        bio: payload.bio?.en ?? mockArtisans[0].bio,
      };
    }
    const { data } = await apiClient.patch<ApiItemResponse<Artisan>>('/artisans/me', payload);
    return data.data;
  },

  async getMyProducts(): Promise<Product[]> {
    if (USE_MOCK) {
      return mockProducts.filter((p) => p.artisanId === mockArtisans[0].id);
    }
    const { data } = await apiClient.get<ApiListResponse<Product>>('/artisans/me/products');
    return data.data;
  },
};
