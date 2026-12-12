import mongoose from 'mongoose';
import { z } from 'zod';
import { AppError } from '../middleware/errorHandler';
import { Artisan, Craft, Region } from '../models';
import { serializeArtisan } from '../utils/catalogSerializer';
import type { SupportedLang } from '../utils/i18n';

export const artisanProfileInputSchema = z.object({
  displayName: z.string().trim().min(2).max(100),
  regionId: z.string().refine((v) => mongoose.isValidObjectId(v), 'Invalid regionId'),
  primaryCraftId: z.string().refine((v) => mongoose.isValidObjectId(v), 'Invalid primaryCraftId'),
  generationsPracticed: z.coerce.number().int().min(1).max(50).default(1),
  tools: z.array(z.string().trim().min(1).max(80)).max(20).default([]),
  dailyCapacityUnits: z.coerce.number().int().min(1).max(500).optional().default(1),
  bio: z.object({
    en: z.string().trim().min(10).max(1000),
    hi: z.string().trim().min(2).max(1000).optional(),
    kn: z.string().trim().min(2).max(1000).optional(),
    ta: z.string().trim().min(2).max(1000).optional(),
  }),
});

export const artisanProfileUpdateSchema = z
  .object({
    displayName: z.string().trim().min(2).max(100).optional(),
    regionId: z
      .string()
      .refine((v) => mongoose.isValidObjectId(v), 'Invalid regionId')
      .optional(),
    primaryCraftId: z
      .string()
      .refine((v) => mongoose.isValidObjectId(v), 'Invalid primaryCraftId')
      .optional(),
    generationsPracticed: z.coerce.number().int().min(1).max(50).optional(),
    tools: z.array(z.string().trim().min(1).max(80)).max(20).optional(),
    dailyCapacityUnits: z.coerce.number().int().min(1).max(500).optional(),
    bio: z
      .object({
        en: z.string().trim().min(10).max(1000).optional(),
        hi: z.string().trim().min(2).max(1000).optional(),
        kn: z.string().trim().min(2).max(1000).optional(),
        ta: z.string().trim().min(2).max(1000).optional(),
      })
      .optional(),
  })
  .strict();

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

async function generateUniqueArtisanSlug(displayName: string): Promise<string> {
  const base = slugify(displayName) || 'artisan';
  let candidate = base;
  let suffix = 1;
  while (await Artisan.exists({ slug: candidate })) {
    suffix += 1;
    candidate = `${base}-${suffix}`;
  }
  return candidate;
}

export async function createArtisanProfileForUser(
  userId: string,
  input: z.infer<typeof artisanProfileInputSchema>,
  lang: SupportedLang = 'en',
) {
  const existing = await Artisan.findOne({ userId });
  if (existing) {
    throw new AppError('Artisan profile already exists for this user', 409, 'ARTISAN_EXISTS');
  }

  const [regionExists, craftExists] = await Promise.all([
    Region.exists({ _id: input.regionId }),
    Craft.exists({ _id: input.primaryCraftId }),
  ]);

  if (!regionExists) {
    throw new AppError('Region not found', 404, 'REGION_NOT_FOUND');
  }
  if (!craftExists) {
    throw new AppError('Craft not found', 404, 'CRAFT_NOT_FOUND');
  }

  const slug = await generateUniqueArtisanSlug(input.displayName);
  const translations: Record<string, { bio: string }> = {
    en: { bio: input.bio.en },
  };
  if (input.bio.hi) translations.hi = { bio: input.bio.hi };
  if (input.bio.kn) translations.kn = { bio: input.bio.kn };
  if (input.bio.ta) translations.ta = { bio: input.bio.ta };

  const artisan = await Artisan.create({
    userId,
    slug,
    displayName: input.displayName,
    regionId: input.regionId,
    primaryCraftId: input.primaryCraftId,
    generationsPracticed: input.generationsPracticed,
    tools: input.tools,
    dailyCapacityUnits: input.dailyCapacityUnits,
    verified: false,
    translations,
  });

  const populated = await Artisan.findById(artisan._id)
    .select('-payoutRef -minHourlyRateMinor -userId')
    .populate('regionId')
    .populate('primaryCraftId')
    .lean();

  return serializeArtisan(populated as never, lang);
}
