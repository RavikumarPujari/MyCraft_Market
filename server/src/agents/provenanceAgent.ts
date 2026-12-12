import { embeddingProvider } from '../services/embedding';
import { checkDuplicate } from '../services/provenance';
import { storageService } from '../services/storage';
import { perceptualHasher } from '../utils/hash';

export interface PipelineDuplicateResult {
  duplicateFlag: 'clear' | 'flagged';
  topScore: number;
  minHammingDistance: number | null;
}

/**
 * Runs duplicate check during the AI Studio pipeline without creating a Passport.
 * Passport creation happens only after artisan (and admin, for first listings) approval.
 */
export async function runPipelineDuplicateCheck(
  rawMediaKey: string,
  placeholderProductId = '000000000000000000000000',
): Promise<PipelineDuplicateResult> {
  const exists = await storageService.exists(rawMediaKey);
  const buffer = exists
    ? await storageService.getObject(rawMediaKey)
    : Buffer.from(rawMediaKey, 'utf8');

  const phash = await perceptualHasher.hash(buffer);
  const embedding = await embeddingProvider.embedImage(buffer);
  const res = await checkDuplicate(placeholderProductId, phash, embedding);

  return {
    duplicateFlag: res.duplicateFlag,
    topScore: Number(res.topScore.toFixed(4)),
    minHammingDistance: res.minHammingDistance,
  };
}
