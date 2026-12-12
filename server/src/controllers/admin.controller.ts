import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { AppError } from '../middleware/errorHandler';
import { Artisan, AuditLog, Product } from '../models';
import { serializeArtisan } from '../utils/catalogSerializer';

export const objectIdParamSchema = z.object({
  id: z.string().refine((v) => mongoose.isValidObjectId(v), 'Invalid ID'),
});

export const rejectArtisanBodySchema = z.object({
  reason: z.string().trim().min(3).max(500),
});

export async function listPendingArtisans(_req: Request, res: Response): Promise<void> {
  const artisans = await Artisan.find({ verified: false })
    .select('-payoutRef -minHourlyRateMinor -userId')
    .populate('regionId')
    .populate('primaryCraftId')
    .sort({ _id: 1 })
    .lean();

  res.json({
    data: artisans.map((a) => serializeArtisan(a as never, 'en')),
  });
}

export async function approveArtisan(req: Request, res: Response): Promise<void> {
  const { id } = req.params as unknown as z.infer<typeof objectIdParamSchema>;
  const actorId = req.user?.id;
  if (!actorId) throw new AppError('Authentication required', 401, 'UNAUTHORIZED');

  const artisan = await Artisan.findByIdAndUpdate(
    id,
    { $set: { verified: true } },
    { new: true },
  )
    .select('-payoutRef -minHourlyRateMinor -userId')
    .populate('regionId')
    .populate('primaryCraftId')
    .lean();

  if (!artisan) {
    throw new AppError('Artisan not found', 404, 'ARTISAN_NOT_FOUND');
  }

  await AuditLog.create({
    actorId,
    action: 'ARTISAN_APPROVED',
    targetType: 'Artisan',
    targetId: artisan._id,
    meta: { slug: artisan.slug },
  });

  res.json({
    data: serializeArtisan(artisan as never, 'en'),
  });
}

export async function rejectArtisan(req: Request, res: Response): Promise<void> {
  const { id } = req.params as unknown as z.infer<typeof objectIdParamSchema>;
  const { reason } = req.body as z.infer<typeof rejectArtisanBodySchema>;
  const actorId = req.user?.id;
  if (!actorId) throw new AppError('Authentication required', 401, 'UNAUTHORIZED');

  const artisan = await Artisan.findByIdAndUpdate(
    id,
    { $set: { verified: false } },
    { new: true },
  )
    .select('-payoutRef -minHourlyRateMinor -userId')
    .populate('regionId')
    .populate('primaryCraftId')
    .lean();

  if (!artisan) {
    throw new AppError('Artisan not found', 404, 'ARTISAN_NOT_FOUND');
  }

  await AuditLog.create({
    actorId,
    action: 'ARTISAN_REJECTED',
    targetType: 'Artisan',
    targetId: artisan._id,
    meta: { slug: artisan.slug, reason },
  });

  res.json({
    data: serializeArtisan(artisan as never, 'en'),
    reason,
  });
}

export async function approveProduct(req: Request, res: Response): Promise<void> {
  const { id } = req.params as unknown as z.infer<typeof objectIdParamSchema>;
  const actorId = req.user?.id;
  if (!actorId) throw new AppError('Authentication required', 401, 'UNAUTHORIZED');

  const product = await Product.findById(id);
  if (!product) {
    throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
  }
  if (product.status !== 'awaiting_admin') {
    throw new AppError(
      `Product status must be 'awaiting_admin' to approve (current: '${product.status}')`,
      409,
      'INVALID_PRODUCT_STATUS',
    );
  }

  product.status = 'live';
  await product.save();

  await AuditLog.create({
    actorId,
    action: 'PRODUCT_APPROVED',
    targetType: 'Product',
    targetId: product._id,
    meta: { slug: product.slug },
  });

  res.json({
    data: {
      id: String(product._id),
      slug: product.slug,
      status: product.status,
    },
  });
}
