import type { IProductMedia, IProductPrice } from '../models';
import {
  currencyService,
  type SupportedCurrency,
} from '../services/currency';
import { resolveTranslation, type SupportedLang } from './i18n';

export async function convertProductPrice(
  price: IProductPrice,
  targetCurrency: SupportedCurrency,
): Promise<IProductPrice> {
  const sourceCurrency = (price.currency || 'INR') as SupportedCurrency;
  if (sourceCurrency === targetCurrency) {
    return {
      currency: sourceCurrency,
      totalMinor: price.totalMinor,
      artisanPayoutMinor: price.artisanPayoutMinor,
      materialsMinor: price.materialsMinor,
      packagingMinor: price.packagingMinor,
      platformFeeMinor: price.platformFeeMinor,
      ...(price.marketReferenceMinor !== undefined
        ? { marketReferenceMinor: price.marketReferenceMinor }
        : {}),
    };
  }

  const [
    totalMinor,
    artisanPayoutMinor,
    materialsMinor,
    packagingMinor,
    platformFeeMinor,
    marketReferenceMinor,
  ] = await Promise.all([
    currencyService.convertMinor(price.totalMinor, sourceCurrency, targetCurrency),
    currencyService.convertMinor(price.artisanPayoutMinor, sourceCurrency, targetCurrency),
    currencyService.convertMinor(price.materialsMinor, sourceCurrency, targetCurrency),
    currencyService.convertMinor(price.packagingMinor, sourceCurrency, targetCurrency),
    currencyService.convertMinor(price.platformFeeMinor, sourceCurrency, targetCurrency),
    price.marketReferenceMinor !== undefined
      ? currencyService.convertMinor(price.marketReferenceMinor, sourceCurrency, targetCurrency)
      : Promise.resolve(undefined),
  ]);

  return {
    currency: targetCurrency,
    totalMinor,
    artisanPayoutMinor,
    materialsMinor,
    packagingMinor,
    platformFeeMinor,
    ...(marketReferenceMinor !== undefined ? { marketReferenceMinor } : {}),
  };
}

export function sanitizeMedia(media: IProductMedia[] = []) {
  return media.map((m) => ({
    id: m._id?.toString(),
    kind: m.kind,
    storageKey: m.storageKey,
    ...(m.derivedFrom ? { derivedFrom: m.derivedFrom.toString() } : {}),
    ...(m.captionLang ? { captionLang: m.captionLang } : {}),
    ...(m.transcript ? { transcript: m.transcript } : {}),
  }));
}

export function serializeRegion(region: {
  _id: unknown;
  state: string;
  cluster: string;
  location: { type: string; coordinates: [number, number] };
}) {
  return {
    id: String(region._id),
    state: region.state,
    cluster: region.cluster,
    location: region.location,
  };
}

export function serializeCraft(
  craft: {
    _id: unknown;
    slug: string;
    isGiTagged: boolean;
    giRegistryRef?: string;
    regionId: unknown;
    translations: Map<string, { name: string; story: string }> | Record<string, { name: string; story: string }>;
  },
  lang: SupportedLang,
) {
  const { value, resolvedLang } = resolveTranslation(craft.translations, lang);
  const region =
    craft.regionId && typeof craft.regionId === 'object' && 'state' in craft.regionId
      ? serializeRegion(
          craft.regionId as {
            _id: unknown;
            state: string;
            cluster: string;
            location: { type: string; coordinates: [number, number] };
          },
        )
      : String(craft.regionId);

  return {
    id: String(craft._id),
    slug: craft.slug,
    isGiTagged: craft.isGiTagged,
    ...(craft.giRegistryRef ? { giRegistryRef: craft.giRegistryRef } : {}),
    region: typeof region === 'object' ? region : undefined,
    regionId: typeof region === 'string' ? region : region.id,
    lang: resolvedLang,
    name: value?.name ?? '',
    story: value?.story ?? '',
  };
}

export function serializeCategory(
  category: {
    _id: unknown;
    slug: string;
    kind: string;
    parentId?: unknown;
    translations?: Map<string, { name: string }> | Record<string, { name: string }>;
  },
  lang: SupportedLang,
) {
  const { value, resolvedLang } = resolveTranslation(category.translations, lang);
  return {
    id: String(category._id),
    slug: category.slug,
    kind: category.kind,
    parentId: category.parentId ? String(category.parentId) : null,
    lang: resolvedLang,
    name: value?.name ?? category.slug,
  };
}

export function serializeArtisan(
  artisan: {
    _id: unknown;
    slug: string;
    displayName: string;
    regionId: unknown;
    primaryCraftId: unknown;
    generationsPracticed: number;
    tools: string[];
    dailyCapacityUnits: number;
    verified: boolean;
    portraitKey?: string;
    translations: Map<string, { bio: string }> | Record<string, { bio: string }>;
    stats: { verifiedOutput: number; bulkOrdersFulfilled: number };
  },
  lang: SupportedLang,
) {
  const { value, resolvedLang } = resolveTranslation(artisan.translations, lang);

  const region =
    artisan.regionId && typeof artisan.regionId === 'object' && 'state' in artisan.regionId
      ? serializeRegion(
          artisan.regionId as {
            _id: unknown;
            state: string;
            cluster: string;
            location: { type: string; coordinates: [number, number] };
          },
        )
      : undefined;

  const primaryCraft =
    artisan.primaryCraftId &&
    typeof artisan.primaryCraftId === 'object' &&
    'slug' in artisan.primaryCraftId
      ? serializeCraft(
          artisan.primaryCraftId as Parameters<typeof serializeCraft>[0],
          lang,
        )
      : undefined;

  return {
    id: String(artisan._id),
    slug: artisan.slug,
    displayName: artisan.displayName,
    regionId: region ? region.id : String(artisan.regionId),
    ...(region ? { region } : {}),
    primaryCraftId: primaryCraft ? primaryCraft.id : String(artisan.primaryCraftId),
    ...(primaryCraft ? { primaryCraft } : {}),
    generationsPracticed: artisan.generationsPracticed,
    tools: artisan.tools,
    dailyCapacityUnits: artisan.dailyCapacityUnits,
    verified: artisan.verified,
    ...(artisan.portraitKey ? { portraitKey: artisan.portraitKey } : {}),
    lang: resolvedLang,
    bio: value?.bio ?? '',
    stats: artisan.stats,
  };
}

export async function serializeProduct(
  product: {
    _id: unknown;
    slug: string;
    artisanId: unknown;
    craftId: unknown;
    categoryIds: unknown[];
    status: string;
    isGi: boolean;
    materials: string[];
    ecoFriendly: boolean;
    craftingDays: number;
    customizable: boolean;
    stock: number;
    editionSize?: number;
    translations:
      | Map<string, { title: string; story: string; description: string }>
      | Record<string, { title: string; story: string; description: string }>;
    media: IProductMedia[];
    price: IProductPrice;
    passportId?: unknown;
    createdAt: Date;
  },
  lang: SupportedLang,
  currency: SupportedCurrency,
) {
  const { value, resolvedLang } = resolveTranslation(product.translations, lang);
  const price = await convertProductPrice(product.price, currency);

  const artisan =
    product.artisanId &&
    typeof product.artisanId === 'object' &&
    'slug' in product.artisanId
      ? serializeArtisan(
          product.artisanId as Parameters<typeof serializeArtisan>[0],
          lang,
        )
      : undefined;

  const craft =
    product.craftId && typeof product.craftId === 'object' && 'slug' in product.craftId
      ? serializeCraft(product.craftId as Parameters<typeof serializeCraft>[0], lang)
      : undefined;

  const categories = Array.isArray(product.categoryIds)
    ? product.categoryIds
        .filter((c): c is Parameters<typeof serializeCategory>[0] => Boolean(c && typeof c === 'object' && 'slug' in c))
        .map((c) => serializeCategory(c, lang))
    : [];

  return {
    id: String(product._id),
    slug: product.slug,
    status: product.status,
    isGi: product.isGi,
    materials: product.materials,
    ecoFriendly: product.ecoFriendly,
    craftingDays: product.craftingDays,
    customizable: product.customizable,
    stock: product.stock,
    ...(product.editionSize !== undefined ? { editionSize: product.editionSize } : {}),
    lang: resolvedLang,
    title: value?.title ?? '',
    story: value?.story ?? '',
    description: value?.description ?? '',
    media: sanitizeMedia(product.media),
    price,
    artisanId: artisan ? artisan.id : String(product.artisanId),
    ...(artisan ? { artisan } : {}),
    craftId: craft ? craft.id : String(product.craftId),
    ...(craft ? { craft } : {}),
    categories,
    passportId: product.passportId ? String(product.passportId) : null,
    createdAt: product.createdAt,
  };
}
