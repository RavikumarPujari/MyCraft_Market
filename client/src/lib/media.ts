const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=80';

/**
 * Resolves either an absolute URL (mock / presigned URL) or a relative backend storageKey
 * against VITE_MEDIA_BASE_URL, falling back to an earthy placeholder if empty.
 */
export function resolveMediaUrl(keyOrUrl?: string | null, fallback = FALLBACK_IMAGE): string {
  if (!keyOrUrl) return fallback;
  if (/^https?:\/\//i.test(keyOrUrl) || keyOrUrl.startsWith('data:')) {
    return keyOrUrl;
  }
  const base = (import.meta.env.VITE_MEDIA_BASE_URL || 'http://localhost:5000/uploads').replace(
    /\/+$/,
    ''
  );
  const cleanedKey = keyOrUrl.replace(/^\/+/, '');
  return `${base}/${cleanedKey}`;
}
