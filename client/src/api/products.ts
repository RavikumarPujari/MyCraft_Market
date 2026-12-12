import { apiClient, resolveMockLang, USE_MOCK } from '@/api/client';
import { mockProducts } from '@/mocks/products';
import type {
  ApiItemResponse,
  ApiListResponse,
  CurrencyCode,
  Product,
  SupportedLang,
} from '@/types/domain';

export type ProductSort = 'newest' | 'price_asc' | 'price_desc' | 'crafting_days_asc';

export interface ProductFilterParams {
  craft?: string;
  region?: string;
  category?: string;
  artisan?: string;
  gi?: 'true' | 'false';
  eco?: 'true' | 'false';
  customizable?: 'true' | 'false';
  minPriceMinor?: number;
  maxPriceMinor?: number;
  maxCraftingDays?: number;
  q?: string;
  sort?: ProductSort;
  page?: number;
  limit?: number;
  lang?: SupportedLang;
  currency?: CurrencyCode;
}

function localizeProduct(product: Product, lang?: SupportedLang): Product {
  const locale = resolveMockLang(lang);
  const localized = product.translations?.[locale];
  if (!localized) return product;
  return {
    ...product,
    lang: lang ?? product.lang,
    title: localized.title,
    story: localized.story,
  };
}

export const productsApi = {
  async list(params: ProductFilterParams = {}): Promise<ApiListResponse<Product>> {
    if (USE_MOCK) {
      const page = params.page ?? 1;
      const limit = params.limit ?? 12;
      const q = params.q?.trim().toLowerCase();
      const regionFilter = params.region?.trim().toLowerCase();

      let items = mockProducts
        .filter((p) =>
          params.craft ? p.craft?.slug === params.craft || p.craftId === params.craft : true
        )
        .filter((p) => {
          if (!regionFilter) return true;
          const r = p.artisan?.region;
          return (
            r?.id === params.region ||
            r?.state.toLowerCase().includes(regionFilter) ||
            r?.cluster.toLowerCase().includes(regionFilter)
          );
        })
        .filter((p) =>
          params.category
            ? p.categories?.some((c) => c.slug === params.category || c.id === params.category)
            : true
        )
        .filter((p) =>
          params.artisan
            ? p.artisan?.slug === params.artisan || p.artisanId === params.artisan
            : true
        )
        .filter((p) => (params.gi === 'true' ? p.isGi : params.gi === 'false' ? !p.isGi : true))
        .filter((p) =>
          params.eco === 'true' ? p.ecoFriendly : params.eco === 'false' ? !p.ecoFriendly : true
        )
        .filter((p) =>
          params.customizable === 'true'
            ? p.customizable
            : params.customizable === 'false'
              ? !p.customizable
              : true
        )
        .filter((p) =>
          params.minPriceMinor !== undefined ? p.price.totalMinor >= params.minPriceMinor : true
        )
        .filter((p) =>
          params.maxPriceMinor !== undefined ? p.price.totalMinor <= params.maxPriceMinor : true
        )
        .filter((p) =>
          params.maxCraftingDays !== undefined ? p.craftingDays <= params.maxCraftingDays : true
        )
        .map((p) => localizeProduct(p, params.lang))
        .filter((p) =>
          q
            ? p.title.toLowerCase().includes(q) ||
              p.story.toLowerCase().includes(q) ||
              p.description.toLowerCase().includes(q)
            : true
        );

      if (params.sort === 'price_asc') {
        items = [...items].sort((a, b) => a.price.totalMinor - b.price.totalMinor);
      } else if (params.sort === 'price_desc') {
        items = [...items].sort((a, b) => b.price.totalMinor - a.price.totalMinor);
      } else if (params.sort === 'crafting_days_asc') {
        items = [...items].sort((a, b) => a.craftingDays - b.craftingDays);
      } else {
        items = [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      }

      const total = items.length;
      const start = (page - 1) * limit;
      const paged = items.slice(start, start + limit);

      return {
        data: paged,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.max(1, Math.ceil(total / limit)),
        },
        meta: {
          lang: params.lang ?? 'en',
          currency: params.currency ?? 'INR',
        },
      };
    }

    const { data } = await apiClient.get<ApiListResponse<Product>>('/products', { params });
    return data;
  },

  async getBySlug(
    slugOrId: string,
    lang?: SupportedLang,
    currency: CurrencyCode = 'INR'
  ): Promise<Product | null> {
    if (USE_MOCK) {
      const found = mockProducts.find((p) => p.slug === slugOrId || p.id === slugOrId);
      return found ? localizeProduct(found, lang) : null;
    }
    const { data } = await apiClient.get<ApiItemResponse<Product>>(
      `/products/${encodeURIComponent(slugOrId)}`,
      { params: { lang, currency } }
    );
    return data.data;
  },
};
