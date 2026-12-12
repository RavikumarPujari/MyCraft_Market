import { apiClient, resolveMockLang, USE_MOCK } from '@/api/client';
import { mockProducts } from '@/mocks/products';
import type { Product, SupportedLang } from '@/types/domain';

export interface ProductFilterParams {
  craftSlug?: string;
  regionSlug?: string;
  giOnly?: boolean;
  ecoOnly?: boolean;
  customizableOnly?: boolean;
  maxCraftingDays?: number;
  lang?: SupportedLang;
}

function localizeProduct(product: Product, lang?: SupportedLang): Product {
  const locale = resolveMockLang(lang);
  const localized = product.translations[locale];
  return {
    ...product,
    title: localized.title,
    story: localized.story,
  };
}

export const productsApi = {
  async list(params: ProductFilterParams = {}): Promise<Product[]> {
    if (USE_MOCK) {
      return mockProducts
        .filter((p) => (params.craftSlug ? p.craft.slug === params.craftSlug : true))
        .filter((p) => (params.regionSlug ? p.region.slug === params.regionSlug : true))
        .filter((p) => (params.giOnly ? p.isGi : true))
        .filter((p) => (params.ecoOnly ? p.ecoFriendly : true))
        .filter((p) => (params.customizableOnly ? p.customizable : true))
        .filter((p) => (params.maxCraftingDays ? p.craftingDays <= params.maxCraftingDays : true))
        .map((p) => localizeProduct(p, params.lang));
    }
    const { data } = await apiClient.get<Product[]>('/products', { params });
    return data;
  },

  async getBySlug(slugOrId: string, lang?: SupportedLang): Promise<Product | null> {
    if (USE_MOCK) {
      const found = mockProducts.find((p) => p.slug === slugOrId || p.id === slugOrId);
      return found ? localizeProduct(found, lang) : null;
    }
    const { data } = await apiClient.get<Product>(`/products/${slugOrId}`, { params: { lang } });
    return data;
  },
};
