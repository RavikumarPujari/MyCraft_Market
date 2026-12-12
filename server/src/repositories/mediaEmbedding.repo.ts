import mongoose from 'mongoose';
import { logger } from '../config/logger';
import { MediaEmbedding } from '../models';
import { cosineSimilarity } from '../services/embedding';

export interface MediaVectorMatch {
  productId: string;
  mediaId: string;
  score: number;
}

const FALLBACK_BATCH_LIMIT = 500;

/**
 * Queries `mediaEmbeddings` via Atlas `$vectorSearch` (index `media_vec`) for top-k neighbours.
 * Falls back to an in-memory cosine scan over a bounded batch when `$vectorSearch` is unavailable
 * (e.g. Atlas Vector Search index not yet created in dev).
 */
export async function findNearestMediaEmbeddings(
  queryVector: number[],
  excludeProductId?: string,
  limit = 5,
): Promise<MediaVectorMatch[]> {
  try {
    const pipeline: mongoose.PipelineStage[] = [
      {
        $vectorSearch: {
          index: 'media_vec',
          path: 'embedding',
          queryVector,
          numCandidates: Math.max(limit * 10, 50),
          limit: limit + (excludeProductId ? 5 : 0),
        },
      } as unknown as mongoose.PipelineStage,
      {
        $project: {
          productId: 1,
          mediaId: 1,
          score: { $meta: 'vectorSearchScore' },
        },
      },
    ];

    const results = await MediaEmbedding.aggregate<{
      productId: mongoose.Types.ObjectId;
      mediaId: mongoose.Types.ObjectId;
      score: number;
    }>(pipeline);

    if (results.length > 0) {
      return results
        .filter((r) => !excludeProductId || String(r.productId) !== excludeProductId)
        .slice(0, limit)
        .map((r) => ({
          productId: String(r.productId),
          mediaId: String(r.mediaId),
          score: r.score,
        }));
    }

    const totalDocs = await MediaEmbedding.estimatedDocumentCount();
    if (totalDocs === 0) {
      return [];
    }
    logger.warn(
      'Atlas $vectorSearch (media_vec) returned 0 results on non-empty collection; falling back to bounded in-memory cosine scan',
    );
  } catch (err) {
    logger.warn(
      { err: (err as Error).message },
      'Atlas $vectorSearch (media_vec) unavailable; falling back to bounded in-memory cosine scan',
    );
  }

  const filter = excludeProductId
    ? { productId: { $ne: new mongoose.Types.ObjectId(excludeProductId) } }
    : {};

  const candidates = await MediaEmbedding.find(filter)
    .select('productId mediaId embedding')
    .limit(FALLBACK_BATCH_LIMIT)
    .lean();

  return candidates
    .map((c) => ({
      productId: String(c.productId),
      mediaId: String(c.mediaId),
      score: cosineSimilarity(queryVector, c.embedding),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
