import crypto from 'crypto';
import sharp from 'sharp';

export function sha256Hex(input: string | Buffer): string {
  return crypto.createHash('sha256').update(input).digest('hex');
}

export function stableStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => stableStringify(item)).join(',')}]`;
  }
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${stableStringify(obj[k])}`).join(',')}}`;
}

export interface IPerceptualHasher {
  hash(buffer: Buffer): Promise<string>;
}

/**
 * Computes a 64-bit dHash (difference hash, 16 hex chars) using sharp.
 * Falls back to a deterministic 64-bit digest if the buffer is not a decoded image
 * (e.g. synthetic buffers in unit tests).
 */
export class SharpPerceptualHasher implements IPerceptualHasher {
  async hash(buffer: Buffer): Promise<string> {
    try {
      const { data } = await sharp(buffer)
        .greyscale()
        .resize(9, 8, { fit: 'fill' })
        .raw()
        .toBuffer({ resolveWithObject: true });

      let bits = '';
      for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 8; x++) {
          const left = data[y * 9 + x];
          const right = data[y * 9 + x + 1];
          bits += left > right ? '1' : '0';
        }
      }
      return BigInt(`0b${bits}`).toString(16).padStart(16, '0');
    } catch {
      return sha256Hex(buffer).slice(0, 16);
    }
  }
}

export const perceptualHasher: IPerceptualHasher = new SharpPerceptualHasher();

/**
 * Computes bit-level Hamming distance between two equal-length hex hashes.
 */
export function hammingDistanceHex(hashA: string, hashB: string): number {
  const len = Math.min(hashA.length, hashB.length);
  let dist = Math.abs(hashA.length - hashB.length) * 4;
  for (let i = 0; i < len; i++) {
    const xor = parseInt(hashA[i], 16) ^ parseInt(hashB[i], 16);
    // Count set bits in 4-bit nibble
    dist += ((xor >> 0) & 1) + ((xor >> 1) & 1) + ((xor >> 2) & 1) + ((xor >> 3) & 1);
  }
  return dist;
}

const BASE32_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

/**
 * Generates a URL-safe, unambiguous base32 public code (default 10 chars).
 */
export function generatePublicCode(length = 10): string {
  const bytes = crypto.randomBytes(length);
  let out = '';
  for (let i = 0; i < length; i++) {
    out += BASE32_ALPHABET[bytes[i] % BASE32_ALPHABET.length];
  }
  return out;
}
