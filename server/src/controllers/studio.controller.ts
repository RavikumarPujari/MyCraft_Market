import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { AppError } from '../middleware/errorHandler';
import {
  Artisan,
  Craft,
  PriceSuggestion,
  Product,
  Submission,
} from '../models';
import { studioEvents } from '../queues/studio.events';
import { studioQueue } from '../queues/studio.queue';
import { assertPriceAboveArtisanFloor } from '../services/pricing';
import { createPassport } from '../services/provenance';
import { presignUploadBodySchema, storageService } from '../services/storage';
import { serializeProduct } from '../utils/catalogSerializer';

export const createSubmissionBodySchema = z.object({
  photoKeys: z.array(z.string().trim().min(3)).min(1).max(5),
  voiceKey: z.string().trim().min(3).optional(),
  craftId: z.string().refine((v) => mongoose.isValidObjectId(v), 'Invalid craftId'),
  productHints: z
    .object({
      materialsText: z.string().trim().max(500).optional(),
      craftingDays: z.coerce.number().int().min(1).max(365).optional(),
      customizable: z.boolean().optional(),
    })
    .optional(),
});

export const submissionIdParamSchema = z.object({
  id: z.string().refine((v) => mongoose.isValidObjectId(v), 'Invalid submission ID'),
});

export const approveSubmissionBodySchema = z.object({
  lang: z.enum(['en', 'hi', 'kn', 'ta']).default('en'),
  title: z.string().trim().min(3).max(200).optional(),
  story: z.string().trim().min(10).max(2000).optional(),
  description: z.string().trim().min(10).max(2000).optional(),
  chosenTotalMinor: z.coerce.number().int().positive().optional(),
});

export const rejectSubmissionBodySchema = z.object({
  reason: z.string().trim().min(3).max(500),
});

async function getOwnedSubmissionOr404(submissionId: string, userId: string) {
  const artisan = await Artisan.findOne({ userId }).lean();
  if (!artisan) {
    throw new AppError('Submission not found', 404, 'SUBMISSION_NOT_FOUND');
  }

  const submission = await Submission.findOne({
    _id: submissionId,
    artisanId: artisan._id,
  });

  if (!submission) {
    throw new AppError('Submission not found', 404, 'SUBMISSION_NOT_FOUND');
  }

  return { artisan, submission };
}

export async function presignUpload(req: Request, res: Response): Promise<void> {
  const authUser = req.user;
  if (!authUser) throw new AppError('Authentication required', 401, 'UNAUTHORIZED');

  const artisan = await Artisan.findOne({ userId: authUser.id }).select('_id').lean();
  if (!artisan) {
    throw new AppError('Artisan profile not found', 404, 'ARTISAN_NOT_FOUND');
  }

  const { kind, mimeType } = req.body as z.infer<typeof presignUploadBodySchema>;
  const result = await storageService.createPresignedUpload(
    String(artisan._id),
    kind,
    mimeType,
  );

  res.status(200).json({ data: result });
}

export async function createSubmission(req: Request, res: Response): Promise<void> {
  const authUser = req.user;
  if (!authUser) throw new AppError('Authentication required', 401, 'UNAUTHORIZED');

  const artisan = await Artisan.findOne({ userId: authUser.id }).select('_id').lean();
  if (!artisan) {
    throw new AppError('Artisan profile not found', 404, 'ARTISAN_NOT_FOUND');
  }

  const body = req.body as z.infer<typeof createSubmissionBodySchema>;
  const craftExists = await Craft.exists({ _id: body.craftId });
  if (!craftExists) {
    throw new AppError('Craft not found', 404, 'CRAFT_NOT_FOUND');
  }

  const submission = await Submission.create({
    artisanId: artisan._id,
    craftId: body.craftId,
    photoKeys: body.photoKeys,
    voiceKey: body.voiceKey,
    productHints: body.productHints,
    status: 'queued',
    stepResults: {},
  });

  await studioQueue.enqueueSubmission(String(submission._id));

  res.status(202).json({
    data: {
      id: String(submission._id),
      status: submission.status,
      createdAt: submission.createdAt,
    },
  });
}

export async function getSubmission(req: Request, res: Response): Promise<void> {
  const authUser = req.user;
  if (!authUser) throw new AppError('Authentication required', 401, 'UNAUTHORIZED');

  const { id } = req.params as unknown as z.infer<typeof submissionIdParamSchema>;
  const { submission } = await getOwnedSubmissionOr404(id, authUser.id);

  let draftProduct = null;
  let priceSuggestion = null;

  if (submission.productId) {
    const [prod, sugg] = await Promise.all([
      Product.findById(submission.productId)
        .select('-embedding -media.sha256 -media.phash')
        .populate('craftId')
        .populate('categoryIds')
        .lean(),
      PriceSuggestion.findOne({ productId: submission.productId }).sort({ createdAt: -1 }).lean(),
    ]);

    if (prod) {
      draftProduct = await serializeProduct(prod as never, authUser.preferredLanguage, 'INR');
    }
    if (sugg) {
      priceSuggestion = {
        lowMinor: sugg.lowMinor,
        highMinor: sugg.highMinor,
        rationale: sugg.rationale,
        ...(sugg.chosenMinor !== undefined ? { chosenMinor: sugg.chosenMinor } : {}),
      };
    }
  }

  res.json({
    data: {
      id: String(submission._id),
      status: submission.status,
      currentStep: submission.currentStep ?? null,
      photoKeys: submission.photoKeys,
      cleanedPhotoKeys: submission.cleanedPhotoKeys,
      voiceKey: submission.voiceKey ?? null,
      stepResults: submission.stepResults,
      draftProduct,
      priceSuggestion,
      error: submission.error ?? null,
      createdAt: submission.createdAt,
      updatedAt: submission.updatedAt,
    },
  });
}

const TERMINAL_OR_GATE_STATUSES = new Set([
  'awaiting_artisan',
  'approved',
  'rejected',
  'failed',
]);

export async function streamSubmissionEvents(req: Request, res: Response): Promise<void> {
  const authUser = req.user;
  if (!authUser) throw new AppError('Authentication required', 401, 'UNAUTHORIZED');

  const { id } = req.params as unknown as z.infer<typeof submissionIdParamSchema>;
  const { submission } = await getOwnedSubmissionOr404(id, authUser.id);

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  const sendEvent = (payload: Record<string, unknown>) => {
    res.write(`event: progress\ndata: ${JSON.stringify(payload)}\n\n`);
  };

  sendEvent({
    submissionId: id,
    step: submission.currentStep ?? 'queued',
    status: submission.status,
    submissionStatus: submission.status,
    timestamp: new Date().toISOString(),
  });

  if (TERMINAL_OR_GATE_STATUSES.has(submission.status)) {
    res.end();
    return;
  }

  const unsubscribe = studioEvents.subscribe(id, (evt) => {
    sendEvent(evt as unknown as Record<string, unknown>);
    if (TERMINAL_OR_GATE_STATUSES.has(evt.submissionStatus)) {
      cleanup();
      res.end();
    }
  });

  const keepAlive = setInterval(() => {
    res.write(': ping\n\n');
  }, 15000);

  const cleanup = () => {
    clearInterval(keepAlive);
    unsubscribe();
  };

  req.on('close', cleanup);
}

export async function approveSubmission(req: Request, res: Response): Promise<void> {
  const authUser = req.user;
  if (!authUser) throw new AppError('Authentication required', 401, 'UNAUTHORIZED');

  const { id } = req.params as unknown as z.infer<typeof submissionIdParamSchema>;
  const body = req.body as z.infer<typeof approveSubmissionBodySchema>;
  const { artisan, submission } = await getOwnedSubmissionOr404(id, authUser.id);

  if (submission.status !== 'awaiting_artisan' || !submission.productId) {
    throw new AppError(
      `Submission must be in 'awaiting_artisan' state to approve (current: '${submission.status}')`,
      409,
      'INVALID_SUBMISSION_STATUS',
    );
  }

  const product = await Product.findById(submission.productId);
  if (!product) {
    throw new AppError('Draft product not found', 404, 'PRODUCT_NOT_FOUND');
  }

  // Enforce artisan pricing floor
  const chosenTotal = body.chosenTotalMinor ?? product.price.totalMinor;
  const labourHours = Math.max(2, product.craftingDays * 4);
  assertPriceAboveArtisanFloor(
    chosenTotal,
    artisan.minHourlyRateMinor,
    labourHours,
    product.price.materialsMinor,
    product.price.packagingMinor,
  );

  if (body.chosenTotalMinor !== undefined) {
    const platformFeeMinor = Math.round(chosenTotal * 0.12);
    product.price.totalMinor = chosenTotal;
    product.price.platformFeeMinor = platformFeeMinor;
    product.price.artisanPayoutMinor = Math.max(
      0,
      chosenTotal -
        product.price.materialsMinor -
        product.price.packagingMinor -
        platformFeeMinor,
    );
  }

  // Apply artisan edits to translations and track translationSource
  if (body.title || body.story || body.description) {
    const existingTrans = product.translations.get(body.lang) ??
      product.translations.get('en') ?? {
        title: '',
        story: '',
        description: '',
      };

    product.translations.set(body.lang, {
      title: body.title ?? existingTrans.title,
      story: body.story ?? existingTrans.story,
      description: body.description ?? existingTrans.description,
    });

    if (body.lang === 'hi') {
      product.translationSource.set('hi', 'human_edited');
    } else if (body.lang === 'en') {
      product.translationSource.set('en', 'artisan');
    } else {
      product.translationSource.set(body.lang, 'human_edited');
    }
  }

  // Record artisan's chosen price in priceSuggestions
  await PriceSuggestion.findOneAndUpdate(
    { productId: product._id },
    { $set: { chosenMinor: chosenTotal } },
    { sort: { createdAt: -1 } },
  );

  // First listing requires admin approval; subsequent listings go live with passport
  const existingLiveCount = await Product.countDocuments({
    artisanId: artisan._id,
    status: 'live',
  });

  let publicCode: string | null = null;

  if (existingLiveCount === 0) {
    product.status = 'awaiting_admin';
    await product.save();
  } else {
    const session = await mongoose.startSession();
    try {
      await session.withTransaction(async () => {
        await product.save({ session });
        const rawPhoto = product.media.find((m) => m.kind === 'raw_photo') ?? product.media[0];
        const { passport } = await createPassport(
          String(product._id),
          rawPhoto.storageKey,
          { session, allowSyntheticBufferFallback: true },
        );
        publicCode = passport.publicCode;
        await Product.updateOne(
          { _id: product._id },
          { $set: { status: 'live', passportId: passport._id } },
          { session },
        );
      });
    } finally {
      await session.endSession();
    }
    product.status = 'live';
  }

  submission.status = 'approved';
  await submission.save();

  res.json({
    data: {
      submissionId: String(submission._id),
      submissionStatus: submission.status,
      productId: String(product._id),
      productStatus: product.status,
      chosenTotalMinor: chosenTotal,
      ...(publicCode ? { publicCode } : {}),
    },
  });
}

export async function rejectSubmission(req: Request, res: Response): Promise<void> {
  const authUser = req.user;
  if (!authUser) throw new AppError('Authentication required', 401, 'UNAUTHORIZED');

  const { id } = req.params as unknown as z.infer<typeof submissionIdParamSchema>;
  const { reason } = req.body as z.infer<typeof rejectSubmissionBodySchema>;
  const { submission } = await getOwnedSubmissionOr404(id, authUser.id);

  submission.status = 'rejected';
  submission.rejectionReason = reason;
  await submission.save();

  if (submission.productId) {
    await Product.updateOne(
      { _id: submission.productId },
      { $set: { status: 'archived' } },
    );
  }

  res.json({
    data: {
      id: String(submission._id),
      status: submission.status,
      reason,
    },
  });
}
