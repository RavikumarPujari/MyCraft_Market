import type { PassportRecord } from '@/types/domain';

export const mockPassports: Record<string, PassportRecord> = {
  'CM-CHN-2026-0142': {
    code: 'CM-CHN-2026-0142',
    productSlug: 'channapatna-turmeric-lac-tea-canister',
    productTitle: 'Channapatna Turmeric-Lac Tea Canister',
    artisanName: 'Shivananda Acharya',
    cluster: 'Channapatna Woodcraft Cluster, Karnataka',
    giNumber: 'GI-26-2005',
    editionHash: 'sha256:8f41c2e9a7b044f1c9a2e4b3',
    mintedAt: '2026-11-18T10:30:00Z',
    rawImage:
      'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=80',
    enhancedImage:
      'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=85',
    timeline: [
      { step: 'Timber Seasoned', date: '2026-11-08', note: 'Wrightia tinctoria air-dried 45 days' },
      { step: 'Lathe Turned & Lacquered', date: '2026-11-14', note: 'Turmeric & shellac burnish' },
      { step: 'Passport Minted', date: '2026-11-18', note: 'Verified by cluster guild seal' },
    ],
  },
};
