import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { AppError } from '../middleware/errorHandler';
import { Artisan, Category, Craft, Product, Region } from '../models';
import {
  SUPPORTED_CURRENCIES,
  type SupportedCurrency,
} from '../services/currency';
import {
  serializeArtisan,
  serializeCraft,
  serializeProduct,
  serializeRegion,
} from '../utils/catalogSerializer';
import { SUPPORTED_LANGS, type SupportedLang } from '../utils/i18n';

const booleanQueryParam = z
  .enum(['true', 'false'])
  .transform((val) => val === 'true')
  .optional();

const langQueryParam = z
  .enum(SUPPORTED_LANGS as unknown as [string, ...string[]])
  .default('en')
  .transform((v) => v as SupportedLang);

const currencyQueryParam = z
  .string()
  .optional()
  .default('INR')
  .transform((v) => v.toUpperCase())
  .pipe(z.enum(SUPPORTED_CURRENCIES as unknown as [string, ...string[]]))
  .transform((v) => v as SupportedCurrency);

export const listProductsQuerySchema = z.object({
  craft: z.string().trim().min(1).optional(),
  region: z.string().trim().min(1).optional(),
  category: z.string().trim().min(1).optional(),
  artisan: z.string().trim().min(1).optional(),
  gi: booleanQueryParam,
  eco: booleanQueryParam,
  customizable: booleanQueryParam,
  minPriceMinor: z.coerce.number().int().min(0).optional(),
  maxPriceMinor: z.coerce.number().int().min(0).optional(),
  maxCraftingDays: z.coerce.number().int().min(1).optional(),
  q: z.string().trim().min(1).optional(),
  sort: z
    .enum(['newest', 'price_asc', 'price_desc', 'crafting_days_asc'])
    .default('newest'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
  lang: langQueryParam,
  currency: currencyQueryParam,
});

export const productDetailQuerySchema = z.object({
  lang: langQueryParam,
  currency: currencyQueryParam,
});

export const slugParamSchema = z.object({
  slug: z.string().trim().min(1),
});

export const listArtisansQuerySchema = z.object({
  craft: z.string().trim().min(1).optional(),
  region: z.string().trim().min(1).optional(),
  verified: booleanQueryParam,
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
  lang: langQueryParam,
});

export const artisanDetailQuerySchema = z.object({
  lang: langQueryParam,
  currency: currencyQueryParam,
});

export const listCraftsQuerySchema = z.object({
  region: z.string().trim().min(1).optional(),
  gi: booleanQueryParam,
  lang: langQueryParam,
});

export const listRegionsQuerySchema = z.object({
  state: z.string().trim().min(1).optional(),
});

async function resolveRegionIds(regionParam: string): Promise<mongoose.Types.ObjectId[]> {
  if (mongoose.isValidObjectId(regionParam)) {
    return [new mongoose.Types.ObjectId(regionParam)];
  }
  const regex = new RegExp(regionParam.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  const regions = await Region.find({
    $or: [{ state: regex }, { cluster: regex }],
  })
    .select('_id')
    .lean();
  return regions.map((r) => r._id as mongoose.Types.ObjectId);
}

async function resolveCraftIds(craftParam: string): Promise<mongoose.Types.ObjectId[]> {
  if (mongoose.isValidObjectId(craftParam)) {
    return [new mongoose.Types.ObjectId(craftParam)];
  }
  const craft = await Craft.findOne({ slug: craftParam.toLowerCase() }).select('_id').lean();
  return craft ? [craft._id as mongoose.Types.ObjectId] : [];
}

async function resolveCategoryIds(categoryParam: string): Promise<mongoose.Types.ObjectId[]> {
  if (mongoose.isValidObjectId(categoryParam)) {
    return [new mongoose.Types.ObjectId(categoryParam)];
  }
  const cat = await Category.findOne({ slug: categoryParam.toLowerCase() }).select('_id').lean();
  return cat ? [cat._id as mongoose.Types.ObjectId] : [];
}

async function resolveArtisanIds(artisanParam: string): Promise<mongoose.Types.ObjectId[]> {
  if (mongoose.isValidObjectId(artisanParam)) {
    return [new mongoose.Types.ObjectId(artisanParam)];
  }
  const artisan = await Artisan.findOne({ slug: artisanParam.toLowerCase() }).select('_id').lean();
  return artisan ? [artisan._id as mongoose.Types.ObjectId] : [];
}

export async function listProducts(req: Request, res: Response): Promise<void> {
  const query = req.query as unknown as z.infer<typeof listProductsQuerySchema>;

  const filter: Record<string, unknown> = { status: 'live' };

  if (query.craft) {
    const ids = await resolveCraftIds(query.craft);
    filter.craftId = { $in: ids };
  }

  if (query.region) {
    const regionIds = await resolveRegionIds(query.region);
    const craftsInRegion = await Craft.find({ regionId: { $in: regionIds } })
      .select('_id')
      .lean();
    const regionCraftIds = craftsInRegion.map((c) => c._id);
    if (filter.craftId) {
      filter.$and = [{ craftId: filter.craftId }, { craftId: { $in: regionCraftIds } }];
      delete filter.craftId;
    } else {
      filter.craftId = { $in: regionCraftIds };
    }
  }

  if (query.category) {
    const catIds = await resolveCategoryIds(query.category);
    filter.categoryIds = { $in: catIds };
  }

  if (query.artisan) {
    const artisanIds = await resolveArtisanIds(query.artisan);
    filter.artisanId = { $in: artisanIds };
  }

  if (query.gi !== undefined) filter.isGi = query.gi;
  if (query.eco !== undefined) filter.ecoFriendly = query.eco;
  if (query.customizable !== undefined) filter.customizable = query.customizable;
  if (query.maxCraftingDays !== undefined) {
    filter.craftingDays = { $lte: query.maxCraftingDays };
  }

  if (query.minPriceMinor !== undefined || query.maxPriceMinor !== undefined) {
    const priceFilter: Record<string, number> = {};
    if (query.minPriceMinor !== undefined) priceFilter.$gte = query.minPriceMinor;
    if (query.maxPriceMinor !== undefined) priceFilter.$lte = query.maxPriceMinor;
    filter['price.totalMinor'] = priceFilter;
  }

  if (query.q) {
    filter.$text = { $search: query.q };
  }

  const sortMap: Record<string, Record<string, 1 | -1>> = {
    newest: { createdAt: -1 },
    price_asc: { 'price.totalMinor': 1 },
    price_desc: { 'price.totalMinor': -1 },
    crafting_days_asc: { craftingDays: 1 },
  };

  const skip = (query.page - 1) * query.limit;

  const [items, total] = await Promise.all([
    Product.find(filter)
      .select('-embedding -media.sha256 -media.phash')
      .populate({
        path: 'artisanId',
        select: '-payoutRef -minHourlyRateMinor -userId',
        populate: { path: 'regionId' },
      })
      .populate({
        path: 'craftId',
        populate: { path: 'regionId' },
      })
      .populate('categoryIds')
      .sort(sortMap[query.sort])
      .skip(skip)
      .limit(query.limit)
      .lean(),
    Product.countDocuments(filter),
  ]);

  const data = await Promise.all(
    items.map((item) => serializeProduct(item as never, query.lang, query.currency)),
  );

  res.json({
    data,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
    meta: {
      lang: query.lang,
      currency: query.currency,
    },
  });
}

export async function getProductBySlug(req: Request, res: Response): Promise<void> {
  const { slug } = req.params as unknown as z.infer<typeof slugParamSchema>;
  const query = req.query as unknown as z.infer<typeof productDetailQuerySchema>;

  const product = await Product.findOne({ slug: slug.toLowerCase(), status: 'live' })
    .select('-embedding -media.sha256 -media.phash')
    .populate({
      path: 'artisanId',
      select: '-payoutRef -minHourlyRateMinor -userId',
      populate: { path: 'regionId' },
    })
    .populate({
      path: 'craftId',
      populate: { path: 'regionId' },
    })
    .populate('categoryIds')
    .lean();

  if (!product) {
    throw new AppError(`Product not found: ${slug}`, 404, 'PRODUCT_NOT_FOUND');
  }

  const data = await serializeProduct(product as never, query.lang, query.currency);
  res.json({
    data,
    meta: {
      lang: query.lang,
      currency: query.currency,
    },
  });
}

export async function listArtisans(req: Request, res: Response): Promise<void> {
  const query = req.query as unknown as z.infer<typeof listArtisansQuerySchema>;

  const filter: Record<string, unknown> = {};
  if (query.verified !== undefined) filter.verified = query.verified;
  if (query.craft) {
    filter.primaryCraftId = { $in: await resolveCraftIds(query.craft) };
  }
  if (query.region) {
    filter.regionId = { $in: await resolveRegionIds(query.region) };
  }

  const skip = (query.page - 1) * query.limit;

  const [items, total] = await Promise.all([
    Artisan.find(filter)
      .select('-payoutRef -minHourlyRateMinor -userId')
      .populate('regionId')
      .populate('primaryCraftId')
      .sort({ 'stats.verifiedOutput': -1 })
      .skip(skip)
      .limit(query.limit)
      .lean(),
    Artisan.countDocuments(filter),
  ]);

  res.json({
    data: items.map((item) => serializeArtisan(item as never, query.lang)),
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
    meta: {
      lang: query.lang,
    },
  });
}

export async function getArtisanBySlug(req: Request, res: Response): Promise<void> {
  const { slug } = req.params as unknown as z.infer<typeof slugParamSchema>;
  const query = req.query as unknown as z.infer<typeof artisanDetailQuerySchema>;

  const artisan = await Artisan.findOne({ slug: slug.toLowerCase() })
    .select('-payoutRef -minHourlyRateMinor -userId')
    .populate('regionId')
    .populate('primaryCraftId')
    .lean();

  if (!artisan) {
    throw new AppError(`Artisan not found: ${slug}`, 404, 'ARTISAN_NOT_FOUND');
  }

  const liveProducts = await Product.find({
    artisanId: artisan._id,
    status: 'live',
  })
    .select('-embedding -media.sha256 -media.phash')
    .populate('craftId')
    .populate('categoryIds')
    .sort({ createdAt: -1 })
    .lean();

  const serializedProducts = await Promise.all(
    liveProducts.map((p) => serializeProduct(p as never, query.lang, query.currency)),
  );

  res.json({
    data: {
      ...serializeArtisan(artisan as never, query.lang),
      products: serializedProducts,
    },
    meta: {
      lang: query.lang,
      currency: query.currency,
    },
  });
}

export async function listCrafts(req: Request, res: Response): Promise<void> {
  const query = req.query as unknown as z.infer<typeof listCraftsQuerySchema>;

  const filter: Record<string, unknown> = {};
  if (query.gi !== undefined) filter.isGiTagged = query.gi;
  if (query.region) {
    filter.regionId = { $in: await resolveRegionIds(query.region) };
  }

  const items = await Craft.find(filter).populate('regionId').sort({ slug: 1 }).lean();

  res.json({
    data: items.map((item) => serializeCraft(item as never, query.lang)),
    meta: {
      lang: query.lang,
    },
  });
}

export async function listRegions(req: Request, res: Response): Promise<void> {
  const query = req.query as unknown as z.infer<typeof listRegionsQuerySchema>;

  const filter: Record<string, unknown> = {};
  if (query.state) {
    filter.state = new RegExp(query.state.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  }

  const items = await Region.find(filter).sort({ state: 1, cluster: 1 }).lean();

  res.json({
    data: items.map((item) => serializeRegion(item as never)),
  });
}
