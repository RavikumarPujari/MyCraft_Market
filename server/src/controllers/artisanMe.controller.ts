import type { Request, Response } from 'express';
import { z } from 'zod';
import { AppError } from '../middleware/errorHandler';
import { Artisan, Craft, Product, Region } from '../models';
import {
  artisanProfileInputSchema,
  artisanProfileUpdateSchema,
  createArtisanProfileForUser,
} from '../services/artisanOnboarding';
import { serializeArtisan, serializeProduct } from '../utils/catalogSerializer';

export async function getMyArtisanProfile(req: Request, res: Response): Promise<void> {
  const authUser = req.user;
  if (!authUser) {
    throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
  }

  const artisan = await Artisan.findOne({ userId: authUser.id })
    .select('-payoutRef -minHourlyRateMinor -userId')
    .populate('regionId')
    .populate('primaryCraftId')
    .lean();

  if (!artisan) {
    throw new AppError('Artisan profile not found', 404, 'ARTISAN_NOT_FOUND');
  }

  res.json({
    data: serializeArtisan(artisan as never, authUser.preferredLanguage),
  });
}

export async function createMyArtisanProfile(req: Request, res: Response): Promise<void> {
  const authUser = req.user;
  if (!authUser) {
    throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
  }

  const input = req.body as z.infer<typeof artisanProfileInputSchema>;
  const artisan = await createArtisanProfileForUser(
    authUser.id,
    input,
    authUser.preferredLanguage,
  );

  res.status(201).json({ data: artisan });
}

export async function updateMyArtisanProfile(req: Request, res: Response): Promise<void> {
  const authUser = req.user;
  if (!authUser) {
    throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
  }

  const input = req.body as z.infer<typeof artisanProfileUpdateSchema>;

  // Ownership enforced in controller: query by userId === authUser.id
  const artisan = await Artisan.findOne({ userId: authUser.id });
  if (!artisan) {
    throw new AppError('Artisan profile not found', 404, 'ARTISAN_NOT_FOUND');
  }

  if (input.regionId) {
    const exists = await Region.exists({ _id: input.regionId });
    if (!exists) throw new AppError('Region not found', 404, 'REGION_NOT_FOUND');
    artisan.regionId = input.regionId as never;
  }

  if (input.primaryCraftId) {
    const exists = await Craft.exists({ _id: input.primaryCraftId });
    if (!exists) throw new AppError('Craft not found', 404, 'CRAFT_NOT_FOUND');
    artisan.primaryCraftId = input.primaryCraftId as never;
  }

  if (input.displayName !== undefined) artisan.displayName = input.displayName;
  if (input.generationsPracticed !== undefined) {
    artisan.generationsPracticed = input.generationsPracticed;
  }
  if (input.tools !== undefined) artisan.tools = input.tools;
  if (input.dailyCapacityUnits !== undefined) {
    artisan.dailyCapacityUnits = input.dailyCapacityUnits;
  }

  if (input.bio) {
    for (const [langKey, bioText] of Object.entries(input.bio)) {
      if (bioText) {
        artisan.translations.set(langKey, { bio: bioText });
      }
    }
  }

  await artisan.save();

  const populated = await Artisan.findById(artisan._id)
    .select('-payoutRef -minHourlyRateMinor -userId')
    .populate('regionId')
    .populate('primaryCraftId')
    .lean();

  res.json({
    data: serializeArtisan(populated as never, authUser.preferredLanguage),
  });
}

export async function getMyDraftProducts(req: Request, res: Response): Promise<void> {
  const authUser = req.user;
  if (!authUser) {
    throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
  }

  // Ownership enforced in controller: only return products belonging to this artisan
  const artisan = await Artisan.findOne({ userId: authUser.id }).select('_id').lean();
  if (!artisan) {
    throw new AppError('Artisan profile not found', 404, 'ARTISAN_NOT_FOUND');
  }

  const products = await Product.find({ artisanId: artisan._id })
    .select('-embedding -media.sha256 -media.phash')
    .populate('craftId')
    .populate('categoryIds')
    .sort({ createdAt: -1 })
    .lean();

  const serialized = await Promise.all(
    products.map((p) => serializeProduct(p as never, authUser.preferredLanguage, 'INR')),
  );

  res.json({ data: serialized });
}
