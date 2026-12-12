import mongoose from 'mongoose';
import { hasSeparateProvenanceConnection } from '../config/db';
import { env } from '../config/env';
import { AppError } from '../middleware/errorHandler';
import {
  MediaEmbedding,
  Passport,
  Product,
  getProvenanceEventModel,
  type DuplicateFlag,
  type IPassport,
} from '../models';
import { findNearestMediaEmbeddings } from '../repositories/mediaEmbedding.repo';
import {
  generatePublicCode,
  hammingDistanceHex,
  perceptualHasher,
  sha256Hex,
  stableStringify,
} from '../utils/hash';
import { embeddingProvider } from './embedding';
import { storageService } from './storage';

export type ProvenanceEventType =
  | 'registered'
  | 'duplicate_check_passed'
  | 'duplicate_flagged'
  | 'admin_reviewed';

export interface ChainVerificationResult {
  valid: boolean;
  totalEvents: number;
  brokenAtIndex?: number;
}

export interface DuplicateCheckResult {
  duplicateFlag: Extract<DuplicateFlag, 'clear' | 'flagged'>;
  topScore: number;
  minHammingDistance: number | null;
}

export function computeEventHash(
  prevHash: string,
  payload: Record<string, unknown>,
  eventType: string,
  occurredAt: Date,
): string {
  return sha256Hex(prevHash + stableStringify(payload) + eventType + occurredAt.toISOString());
}

export async function appendProvenanceEvent(
  passportId: mongoose.Types.ObjectId | string,
  eventType: ProvenanceEventType | string,
  payload: Record<string, unknown>,
  session?: mongoose.ClientSession,
) {
  const ProvenanceModel = getProvenanceEventModel();
  const useSession = session && !hasSeparateProvenanceConnection() ? session : undefined;

  const lastQuery = ProvenanceModel.findOne({ passportId }).sort({ occurredAt: -1, _id: -1 });
  if (useSession) lastQuery.session(useSession);
  const lastEvent = await lastQuery.lean();

  const prevHash = lastEvent ? lastEvent.eventHash : 'GENESIS';
  const occurredAt = new Date();
  const eventHash = computeEventHash(prevHash, payload, eventType, occurredAt);

  const [created] = await ProvenanceModel.create(
    [
      {
        passportId,
        eventType,
        payload,
        prevHash,
        eventHash,
        occurredAt,
      },
    ],
    useSession ? { session: useSession } : undefined,
  );

  return created;
}

export async function verifyChain(
  passportId: mongoose.Types.ObjectId | string,
): Promise<ChainVerificationResult> {
  const ProvenanceModel = getProvenanceEventModel();
  const events = await ProvenanceModel.find({ passportId })
    .sort({ occurredAt: 1, _id: 1 })
    .lean();

  let expectedPrevHash = 'GENESIS';

  for (let i = 0; i < events.length; i++) {
    const evt = events[i];
    if (evt.prevHash !== expectedPrevHash) {
      return { valid: false, totalEvents: events.length, brokenAtIndex: i };
    }

    const occurredAt = new Date(evt.occurredAt);
    const expectedHash =
      evt.eventType === 'PASSPORT_ISSUED'
        ? sha256Hex(evt.prevHash + stableStringify(evt.payload))
        : computeEventHash(
            evt.prevHash,
            (evt.payload ?? {}) as Record<string, unknown>,
            evt.eventType,
            occurredAt,
          );

    if (evt.eventHash !== expectedHash) {
      return { valid: false, totalEvents: events.length, brokenAtIndex: i };
    }

    expectedPrevHash = evt.eventHash;
  }

  return { valid: true, totalEvents: events.length };
}

export async function checkDuplicate(
  productId: string,
  phash: string,
  embedding: number[],
): Promise<DuplicateCheckResult> {
  const neighbours = await findNearestMediaEmbeddings(embedding, productId, 5);
  if (neighbours.length === 0) {
    return { duplicateFlag: 'clear', topScore: 0, minHammingDistance: null };
  }

  const topScore = neighbours[0]?.score ?? 0;

  const neighbourProductIds = [...new Set(neighbours.map((n) => n.productId))];
  const neighbourProducts = await Product.find({ _id: { $in: neighbourProductIds } })
    .select('media.phash')
    .lean();

  let minHammingDistance: number | null = null;
  for (const prod of neighbourProducts) {
    for (const m of prod.media ?? []) {
      if (m.phash) {
        const dist = hammingDistanceHex(phash, m.phash);
        if (minHammingDistance === null || dist < minHammingDistance) {
          minHammingDistance = dist;
        }
      }
    }
  }

  const isEmbeddingMatch = topScore >= env.DUPLICATE_SIM_THRESHOLD;
  const isPhashMatch = minHammingDistance !== null && minHammingDistance <= 6;

  return {
    duplicateFlag: isEmbeddingMatch || isPhashMatch ? 'flagged' : 'clear',
    topScore,
    minHammingDistance,
  };
}

async function generateUniquePublicCode(session?: mongoose.ClientSession): Promise<string> {
  for (let attempt = 0; attempt < 10; attempt++) {
    const code = generatePublicCode(10);
    const query = Passport.exists({ publicCode: code });
    if (session) query.session(session);
    const exists = await query;
    if (!exists) return code;
  }
  throw new AppError('Failed to generate unique passport publicCode', 500, 'CODE_GEN_FAILED');
}

export interface CreatePassportOptions {
  session?: mongoose.ClientSession;
  allowSyntheticBufferFallback?: boolean;
}

export async function createPassport(
  productId: string,
  rawMediaKey: string,
  options: CreatePassportOptions = {},
): Promise<{ passport: IPassport; duplicateFlag: DuplicateFlag }> {
  const { session, allowSyntheticBufferFallback = false } = options;

  const productQuery = Product.findById(productId);
  if (session) productQuery.session(session);
  const product = await productQuery;

  if (!product) {
    throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
  }

  if (product.passportId) {
    const existingQuery = Passport.findById(product.passportId);
    if (session) existingQuery.session(session);
    const existing = await existingQuery;
    if (existing) {
      return { passport: existing, duplicateFlag: existing.duplicateFlag };
    }
  }

  let buffer: Buffer;
  const existsInStorage = await storageService.exists(rawMediaKey);
  if (existsInStorage) {
    buffer = await storageService.getObject(rawMediaKey);
  } else if (allowSyntheticBufferFallback) {
    buffer = Buffer.from(rawMediaKey, 'utf8');
  } else {
    throw new AppError(
      `Raw media file not found in storage: ${rawMediaKey}`,
      400,
      'RAW_MEDIA_NOT_FOUND',
    );
  }

  const rawHash = sha256Hex(buffer);
  const phash = await perceptualHasher.hash(buffer);
  const embedding = await embeddingProvider.embedImage(buffer);

  // Ensure raw media entry exists and has sha256 & phash
  let rawMedia = product.media.find((m) => m.storageKey === rawMediaKey);
  if (!rawMedia) {
    product.media.push({
      kind: 'raw_photo',
      storageKey: rawMediaKey,
      sha256: rawHash,
      phash,
    });
    rawMedia = product.media[product.media.length - 1];
  } else {
    rawMedia.sha256 = rawHash;
    rawMedia.phash = phash;
  }

  const dupResult = await checkDuplicate(String(product._id), phash, embedding);

  const countQuery = Passport.countDocuments({
    artisanId: product.artisanId,
    productId: product._id,
  });
  if (session) countQuery.session(session);
  const existingEditions = await countQuery;
  const editionNo = existingEditions + 1;

  const publicCode = await generateUniquePublicCode(session);
  const timestamp = new Date();
  const metadata = {
    productId: String(product._id),
    slug: product.slug,
    editionNo,
  };
  const contentHash = sha256Hex(
    `${rawHash}:${String(product.artisanId)}:${timestamp.toISOString()}:${stableStringify(metadata)}`,
  );

  const [passport] = await Passport.create(
    [
      {
        publicCode,
        productId: product._id,
        artisanId: product.artisanId,
        editionNo,
        contentHash,
        duplicateFlag: dupResult.duplicateFlag,
      },
    ],
    session ? { session } : undefined,
  );

  product.passportId = passport._id;
  await product.save(session ? { session } : undefined);

  if (rawMedia._id) {
    const embQuery = MediaEmbedding.exists({
      productId: product._id,
      mediaId: rawMedia._id,
    });
    if (session) embQuery.session(session);
    const embExists = await embQuery;
    if (!embExists) {
      await MediaEmbedding.create(
        [
          {
            productId: product._id,
            mediaId: rawMedia._id,
            embedding,
          },
        ],
        session ? { session } : undefined,
      );
    }
  }

  await appendProvenanceEvent(
    passport._id,
    'registered',
    {
      productId: String(product._id),
      productSlug: product.slug,
      artisanId: String(product.artisanId),
      editionNo,
      contentHash,
    },
    session,
  );

  await appendProvenanceEvent(
    passport._id,
    dupResult.duplicateFlag === 'flagged' ? 'duplicate_flagged' : 'duplicate_check_passed',
    {
      duplicateFlag: dupResult.duplicateFlag,
      topScore: Number(dupResult.topScore.toFixed(4)),
      minHammingDistance: dupResult.minHammingDistance,
    },
    session,
  );

  return { passport, duplicateFlag: dupResult.duplicateFlag };
}
