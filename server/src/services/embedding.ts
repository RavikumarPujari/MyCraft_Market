import { sha256Hex } from '../utils/hash';

export interface IEmbeddingProvider {
  embedImage(buffer: Buffer): Promise<number[]>;
  embedText(text: string): Promise<number[]>;
}

function deterministicNormalizedVector(seedHex: string, dim: number): number[] {
  const vec: number[] = [];
  let hash = seedHex;
  for (let i = 0; i < dim; i++) {
    if (i > 0 && i % 16 === 0) {
      hash = sha256Hex(hash + i.toString());
    }
    const hexSlice = hash.slice((i % 16) * 2, (i % 16) * 2 + 2);
    const val = (parseInt(hexSlice, 16) / 255) * 2 - 1;
    vec.push(Number(val.toFixed(6)));
  }
  const norm = Math.sqrt(vec.reduce((sum, v) => sum + v * v, 0)) || 1;
  return vec.map((v) => Number((v / norm).toFixed(6)));
}

export function cosineSimilarity(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  if (len === 0) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

/**
 * Deterministic mock embedding provider:
 * - Image embeddings: 512 dimensions derived from sha256(buffer)
 * - Text embeddings: 1536 dimensions derived from sha256(text)
 */
export class MockEmbeddingProvider implements IEmbeddingProvider {
  async embedImage(buffer: Buffer): Promise<number[]> {
    return deterministicNormalizedVector(sha256Hex(buffer), 512);
  }

  async embedText(text: string): Promise<number[]> {
    return deterministicNormalizedVector(sha256Hex(text), 1536);
  }
}

export const embeddingProvider: IEmbeddingProvider = new MockEmbeddingProvider();
