import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { AppError } from '../middleware/errorHandler';
import { Artisan, AuditLog, Passport, Product, getProvenanceEventModel } from '../models';
import {
  appendProvenanceEvent,
  createPassport,
  verifyChain,
} from '../services/provenance';
import { serializeArtisan } from '../utils/catalogSerializer';

export const objectIdParamSchema = z.object({
  id: z.string().refine((v) => mongoose.isValidObjectId(v), 'Invalid ID'),
});

export const rejectArtisanBodySchema = z.object({
  reason: z.string().trim().min(3).max(500),
});

export const reviewPassportBodySchema = z.object({
  decision: z.enum(['clear', 'confirmed_copy']),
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

  const session = await mongoose.startSession();
  try {
    let resultData: {
      id: string;
      slug: string;
      status: string;
      passportId: string;
      publicCode: string;
      duplicateFlag: string;
    } | null = null;

    await session.withTransaction(async () => {
      const product = await Product.findById(id).session(session);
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

      const rawMedia = product.media.find((m) => m.kind === 'raw_photo') ?? product.media[0];
      if (!rawMedia) {
        throw new AppError(
          'Product must have at least one raw_photo before approval',
          400,
          'RAW_MEDIA_REQUIRED',
        );
      }

      const { passport, duplicateFlag } = await createPassport(
        String(product._id),
        rawMedia.storageKey,
        { session },
      );

      // Re-fetch or update product status inside the same transaction
      await Product.updateOne(
        { _id: product._id },
        { $set: { status: 'live', passportId: passport._id } },
        { session },
      );

      await AuditLog.create(
        [
          {
            actorId,
            action: 'PRODUCT_APPROVED',
            targetType: 'Product',
            targetId: product._id,
            meta: {
              slug: product.slug,
              passportId: String(passport._id),
              publicCode: passport.publicCode,
              duplicateFlag,
            },
          },
        ],
        { session },
      );

      resultData = {
        id: String(product._id),
        slug: product.slug,
        status: 'live',
        passportId: String(passport._id),
        publicCode: passport.publicCode,
        duplicateFlag,
      };
    });

    res.json({ data: resultData });
  } finally {
    await session.endSession();
  }
}

export async function getPassportChain(req: Request, res: Response): Promise<void> {
  const { id } = req.params as unknown as z.infer<typeof objectIdParamSchema>;

  const passport = await Passport.findById(id).lean();
  if (!passport) {
    throw new AppError('Passport not found', 404, 'PASSPORT_NOT_FOUND');
  }

  const ProvenanceModel = getProvenanceEventModel();
  const [events, verification] = await Promise.all([
    ProvenanceModel.find({ passportId: passport._id }).sort({ occurredAt: 1, _id: 1 }).lean(),
    verifyChain(passport._id),
  ]);

  res.json({
    data: {
      passport: {
        id: String(passport._id),
        publicCode: passport.publicCode,
        productId: String(passport.productId),
        artisanId: String(passport.artisanId),
        editionNo: passport.editionNo,
        contentHash: passport.contentHash,
        duplicateFlag: passport.duplicateFlag,
        createdAt: passport.createdAt,
      },
      verification,
      events: events.map((e) => ({
        id: String(e._id),
        eventType: e.eventType,
        payload: e.payload,
        prevHash: e.prevHash,
        eventHash: e.eventHash,
        occurredAt: e.occurredAt,
      })),
    },
  });
}

export async function reviewPassport(req: Request, res: Response): Promise<void> {
  const { id } = req.params as unknown as z.infer<typeof objectIdParamSchema>;
  const { decision, reason } = req.body as z.infer<typeof reviewPassportBodySchema>;
  const actorId = req.user?.id;
  if (!actorId) throw new AppError('Authentication required', 401, 'UNAUTHORIZED');

  const passport = await Passport.findById(id);
  if (!passport) {
    throw new AppError('Passport not found', 404, 'PASSPORT_NOT_FOUND');
  }

  passport.duplicateFlag = decision;
  await passport.save();

  const event = await appendProvenanceEvent(passport._id, 'admin_reviewed', {
    decision,
    reason,
    reviewedBy: actorId,
  });

  await AuditLog.create({
    actorId,
    action: 'PASSPORT_REVIEWED',
    targetType: 'Passport',
    targetId: passport._id,
    meta: { publicCode: passport.publicCode, decision, reason },
  });

  res.json({
    data: {
      passport: {
        id: String(passport._id),
        publicCode: passport.publicCode,
        duplicateFlag: passport.duplicateFlag,
      },
      event: {
        id: String(event._id),
        eventType: event.eventType,
        eventHash: event.eventHash,
        occurredAt: event.occurredAt,
      },
    },
  });
}
