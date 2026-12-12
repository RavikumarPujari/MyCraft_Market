import { apiClient, USE_MOCK } from '@/api/client';
import { mockArtisans } from '@/mocks/artisans';
import { mockPassports } from '@/mocks/verify';
import type {
  AdminPassportChainResponse,
  ApiItemResponse,
  ApiListResponse,
  Artisan,
} from '@/types/domain';

let mockPendingArtisans: Artisan[] = [
  {
    ...mockArtisans[0],
    id: 'art-pending-asha',
    slug: 'asha-devi-mithila',
    displayName: 'Asha Devi',
    verified: false,
    bio: 'Third-generation Mithila painter working with natural mineral pigments and bamboo nibs.',
    stats: { verifiedOutput: 0, bulkOrdersFulfilled: 0 },
  },
];

export const adminApi = {
  async getPendingArtisans(): Promise<Artisan[]> {
    if (USE_MOCK) {
      return mockPendingArtisans;
    }
    const { data } = await apiClient.get<ApiListResponse<Artisan>>('/admin/artisans/pending');
    return data.data;
  },

  async approveArtisan(id: string): Promise<Artisan> {
    if (USE_MOCK) {
      const target = mockPendingArtisans.find((a) => a.id === id) ?? mockArtisans[0];
      mockPendingArtisans = mockPendingArtisans.filter((a) => a.id !== id);
      return { ...target, verified: true };
    }
    const { data } = await apiClient.post<ApiItemResponse<Artisan>>(
      `/admin/artisans/${encodeURIComponent(id)}/approve`
    );
    return data.data;
  },

  async rejectArtisan(id: string, reason: string): Promise<{ data: Artisan; reason: string }> {
    if (USE_MOCK) {
      const target = mockPendingArtisans.find((a) => a.id === id) ?? mockArtisans[0];
      mockPendingArtisans = mockPendingArtisans.filter((a) => a.id !== id);
      return { data: { ...target, verified: false }, reason };
    }
    const { data } = await apiClient.post<{ data: Artisan; reason: string }>(
      `/admin/artisans/${encodeURIComponent(id)}/reject`,
      { reason }
    );
    return data;
  },

  async approveProduct(id: string): Promise<{ id: string; slug: string; status: string }> {
    if (USE_MOCK) {
      return { id, slug: 'mock-product', status: 'live' };
    }
    const { data } = await apiClient.post<
      ApiItemResponse<{ id: string; slug: string; status: string }>
    >(`/admin/products/${encodeURIComponent(id)}/approve`);
    return data.data;
  },

  async getPassportChain(id: string): Promise<AdminPassportChainResponse> {
    if (USE_MOCK) {
      const sample = Object.values(mockPassports)[0];
      return {
        passport: {
          id,
          publicCode: sample.publicCode,
          productId: 'prod-mock',
          artisanId: 'art-mock',
          editionNo: sample.editionNo,
          contentHash: sample.contentHash,
          duplicateFlag: sample.verificationStatus === 'under_review' ? 'flagged' : 'clear',
          createdAt: sample.registeredAt,
        },
        verification: sample.chain,
        events: sample.events ?? [],
      };
    }
    const { data } = await apiClient.get<ApiItemResponse<AdminPassportChainResponse>>(
      `/admin/passports/${encodeURIComponent(id)}/chain`
    );
    return data.data;
  },

  async reviewPassport(
    id: string,
    decision: 'clear' | 'confirmed_copy',
    reason: string
  ): Promise<{ id: string; duplicateFlag: string }> {
    if (USE_MOCK) {
      return { id, duplicateFlag: decision };
    }
    const { data } = await apiClient.post<
      ApiItemResponse<{ passport: { id: string; duplicateFlag: string } }>
    >(`/admin/passports/${encodeURIComponent(id)}/review`, { decision, reason });
    return data.data.passport;
  },
};
