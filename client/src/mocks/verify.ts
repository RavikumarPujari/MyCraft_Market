import { mockProducts } from '@/mocks/products';
import type { PassportRecord, ProvenanceEvent } from '@/types/domain';

function buildMockEvents(
  code: string,
  productSlug: string,
  editionNo: number,
  contentHash: string,
  registeredAt: string,
  flagged = false
): ProvenanceEvent[] {
  const regHash = `ev_${code.toLowerCase().replace(/[^a-z0-9]/g, '')}_01`;
  const checkHash = `ev_${code.toLowerCase().replace(/[^a-z0-9]/g, '')}_02`;
  return [
    {
      id: `${code}-ev-1`,
      eventType: 'registered',
      payload: { productSlug, editionNo, contentHash },
      prevHash: 'GENESIS',
      eventHash: regHash,
      occurredAt: registeredAt,
    },
    {
      id: `${code}-ev-2`,
      eventType: flagged ? 'duplicate_flagged' : 'duplicate_clear',
      payload: { status: flagged ? 'under_review' : 'clear' },
      prevHash: regHash,
      eventHash: checkHash,
      occurredAt: registeredAt,
    },
  ];
}

const productPassports: Record<string, PassportRecord> = Object.fromEntries(
  mockProducts.map((product, index) => {
    const code = (product.passportId ?? product.slug).toUpperCase();
    const rawMedia = product.media.find((m) => m.kind === 'raw_photo') ?? product.media[0];
    const aiMedia =
      product.media.find((m) => m.kind === 'ai_photo') ?? product.media[1] ?? rawMedia;
    const contentHash = `9e8c${(index + 1).toString(16).padStart(2, '0')}f41c2e9a7b044f1c9a2e4b3d8a`;
    const registeredAt = product.createdAt;
    const isUnderReview = code === 'CM-KUT-2026-0096';

    const record: PassportRecord = {
      publicCode: code,
      editionNo: index + 1,
      verificationStatus: isUnderReview ? 'under_review' : 'verified',
      contentHash,
      registeredAt,
      chain: {
        valid: true,
        totalEvents: 2,
      },
      product: {
        slug: product.slug,
        title: product.title,
      },
      artisan: {
        slug: product.artisan?.slug ?? 'shivananda-acharya',
        displayName: product.artisan?.displayName ?? 'Master Karigar',
      },
      craft: {
        slug: product.craft?.slug ?? 'indian-craft',
        name: product.craft?.name ?? 'Indian Craft',
        isGiTagged: Boolean(product.craft?.isGiTagged ?? product.isGi),
        giRegistryRef: product.craft?.giRegistryRef ?? null,
      },
      region: {
        state: product.artisan?.region?.state ?? 'Karnataka',
        cluster: product.artisan?.region?.cluster ?? 'Craft Cluster',
      },
      rawImage: rawMedia?.storageKey,
      enhancedImage: aiMedia?.storageKey,
      events: buildMockEvents(
        code,
        product.slug,
        index + 1,
        contentHash,
        registeredAt,
        isUnderReview
      ),
      translations: product.translations
        ? {
            en: {
              productTitle: product.translations.en.title,
              craftName: product.craft?.translations?.en.name ?? product.craft?.name ?? 'Craft',
            },
            hi: {
              productTitle: product.translations.hi.title,
              craftName: product.craft?.translations?.hi.name ?? product.craft?.name ?? 'शिल्प',
            },
          }
        : undefined,
    };

    return [code, record];
  })
);

export const mockPassports: Record<string, PassportRecord> = {
  ...productPassports,
  SYEWHE3HW8: {
    publicCode: 'SYEWHE3HW8',
    editionNo: 1,
    verificationStatus: 'verified',
    contentHash: '9e8c41b7f2d04a1e8c92b07f3d5a2198',
    registeredAt: '2026-12-12T13:17:40.000Z',
    chain: {
      valid: true,
      totalEvents: 2,
    },
    product: {
      slug: 'sanganer-cobalt-vine-serving-platter',
      title: 'Cobalt Floral Blue Pottery Serving Bowl',
    },
    artisan: {
      slug: 'leela-kumari-prajapati',
      displayName: 'Ramesh Kumawat',
    },
    craft: {
      slug: 'jaipur-blue-pottery',
      name: 'Jaipur Blue Pottery',
      isGiTagged: true,
      giRegistryRef: 'GI-144',
    },
    region: {
      state: 'Rajasthan',
      cluster: 'Jaipur Blue Pottery Cluster',
    },
    rawImage:
      'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=900&q=75',
    enhancedImage:
      'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=900&q=85',
    events: buildMockEvents(
      'SYEWHE3HW8',
      'jaipur-cobalt-floral-serving-bowl',
      1,
      '9e8c41b7f2d04a1e8c92b07f3d5a2198',
      '2026-12-12T13:17:40.000Z',
      false
    ),
    translations: {
      en: {
        productTitle: 'Cobalt Floral Blue Pottery Serving Bowl',
        craftName: 'Jaipur Blue Pottery',
      },
      hi: {
        productTitle: 'कोबाल्ट पुष्प ब्लू पॉटरी कटोरा',
        craftName: 'जयपुर ब्लू पॉटरी',
      },
    },
  },
};
