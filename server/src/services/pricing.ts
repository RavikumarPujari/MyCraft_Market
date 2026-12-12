import { AppError } from '../middleware/errorHandler';
import { Product } from '../models';
import { cosineSimilarity, embeddingProvider } from './embedding';

export interface PricingInputs {
  materialsMinor: number;
  labourHours: number;
  artisanHourlyRateMinor: number;
  overheadMinor: number;
  complexityMultiplier: number;
  packagingMinor: number;
  platformFeePct?: number; // default 0.12
  shippingMinor?: number; // default 0 (buyer/shipping calculated at checkout or flat 0)
  craftId?: string;
  queryText?: string;
}

export interface MarketRangeResult {
  marketLowMinor: number;
  marketHighMinor: number;
  marketReferenceMinor: number;
  comparableCount: number;
  usedFallbackBand: boolean;
}

export interface PricingBreakdownResult {
  currency: 'INR';
  totalMinor: number;
  artisanPayoutMinor: number;
  materialsMinor: number;
  packagingMinor: number;
  platformFeeMinor: number;
  shippingMinor: number;
  marketReferenceMinor: number;
  lowMinor: number;
  highMinor: number;
  floorTotalMinor: number;
  rationale: string;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function computeFloorTotalMinor(
  artisanMinHourlyRateMinor: number,
  labourHours: number,
  materialsMinor = 0,
  packagingMinor = 0,
): number {
  const effectiveHours = Math.max(1, labourHours);
  const minLabour = Math.round(artisanMinHourlyRateMinor * effectiveHours);
  return minLabour + materialsMinor + packagingMinor;
}

export function assertPriceAboveArtisanFloor(
  chosenTotalMinor: number,
  artisanMinHourlyRateMinor: number,
  labourHours: number,
  materialsMinor = 0,
  packagingMinor = 0,
): void {
  const floorMinor = computeFloorTotalMinor(
    artisanMinHourlyRateMinor,
    labourHours,
    materialsMinor,
    packagingMinor,
  );
  if (chosenTotalMinor < floorMinor) {
    throw new AppError(
      `Chosen price (${chosenTotalMinor} minor) is below artisan floor (${floorMinor} minor)`,
      422,
      'PRICE_BELOW_FLOOR',
      { chosenTotalMinor, floorMinor },
    );
  }
}

export async function findComparableMarketRange(
  basePriceMinor: number,
  craftId?: string,
  queryText?: string,
): Promise<MarketRangeResult> {
  const filter: Record<string, unknown> = { status: 'live' };
  if (craftId) filter.craftId = craftId;

  const candidates = await Product.find(filter)
    .select('price.totalMinor embedding')
    .limit(50)
    .lean();

  let prices = candidates
    .map((c) => c.price?.totalMinor)
    .filter((p): p is number => typeof p === 'number' && p > 0);

  if (queryText && candidates.some((c) => Array.isArray(c.embedding) && c.embedding.length > 0)) {
    const qVec = await embeddingProvider.embedText(queryText);
    const ranked = candidates
      .filter((c) => Array.isArray(c.embedding) && c.embedding.length > 0 && c.price?.totalMinor)
      .map((c) => ({
        price: c.price.totalMinor,
        score: cosineSimilarity(qVec, c.embedding!),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);

    if (ranked.length >= 3) {
      prices = ranked.map((r) => r.price);
    }
  }

  if (prices.length < 3) {
    const low = Math.round(basePriceMinor * 0.8);
    const high = Math.round(basePriceMinor * 1.35);
    return {
      marketLowMinor: low,
      marketHighMinor: high,
      marketReferenceMinor: Math.round((low + high) / 2),
      comparableCount: prices.length,
      usedFallbackBand: true,
    };
  }

  const sorted = [...prices].sort((a, b) => a - b);
  const marketLowMinor = sorted[0];
  const marketHighMinor = sorted[sorted.length - 1];
  const marketReferenceMinor = Math.round(
    sorted.reduce((sum, p) => sum + p, 0) / sorted.length,
  );

  return {
    marketLowMinor,
    marketHighMinor,
    marketReferenceMinor,
    comparableCount: sorted.length,
    usedFallbackBand: false,
  };
}

export async function calculatePricingBreakdown(
  input: PricingInputs,
): Promise<PricingBreakdownResult> {
  const base =
    input.materialsMinor +
    input.labourHours * input.artisanHourlyRateMinor +
    input.overheadMinor;
  const rawPrice = Math.round(base * input.complexityMultiplier);

  const market = await findComparableMarketRange(rawPrice, input.craftId, input.queryText);
  const clampedPrice = clamp(rawPrice, market.marketLowMinor, market.marketHighMinor);

  const platformFeePct = input.platformFeePct ?? 0.12;
  const platformFeeMinor = Math.round(clampedPrice * platformFeePct);
  const shippingMinor = input.shippingMinor ?? 0;

  const totalMinor = clampedPrice + input.packagingMinor + platformFeeMinor + shippingMinor;
  const artisanPayoutMinor = Math.max(0, clampedPrice - input.materialsMinor);
  const floorTotalMinor = computeFloorTotalMinor(
    input.artisanHourlyRateMinor,
    input.labourHours,
    input.materialsMinor,
    input.packagingMinor,
  );

  const lowMinor = Math.max(
    floorTotalMinor,
    market.marketLowMinor + input.packagingMinor + Math.round(market.marketLowMinor * platformFeePct),
  );
  const highMinor = Math.max(
    lowMinor,
    market.marketHighMinor + input.packagingMinor + Math.round(market.marketHighMinor * platformFeePct),
  );

  const rationale = market.usedFallbackBand
    ? `Calculated from labour (${input.labourHours}h), materials, overhead, and ${input.complexityMultiplier}x complexity; fewer than 3 comparables found so fallback band [0.8x, 1.35x] applied.`
    : `Calculated from labour (${input.labourHours}h), materials, overhead, and ${input.complexityMultiplier}x complexity; clamped to ${market.comparableCount} comparable live products.`;

  return {
    currency: 'INR',
    totalMinor,
    artisanPayoutMinor,
    materialsMinor: input.materialsMinor,
    packagingMinor: input.packagingMinor,
    platformFeeMinor,
    shippingMinor,
    marketReferenceMinor: market.marketReferenceMinor,
    lowMinor,
    highMinor,
    floorTotalMinor,
    rationale,
  };
}
