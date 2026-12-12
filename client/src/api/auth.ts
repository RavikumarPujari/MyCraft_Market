import { apiClient, USE_MOCK } from '@/api/client';
import { mockCrafts } from '@/mocks/crafts';
import { mockRegions } from '@/mocks/regions';
import { usePrefsStore } from '@/store/prefs';
import type {
  AuthSessionResponse,
  BecomeArtisanPayload,
  BecomeArtisanResponse,
  OtpRequestResponse,
  UserRole,
} from '@/types/domain';

/** Normalizes 10-digit Indian phone numbers to +91 E.164 format per docs/api-contract.md. */
export function normalizeIndianPhone(input: string): string {
  const trimmed = input.replace(/[\s-]/g, '');
  if (/^\d{10}$/.test(trimmed)) {
    return `+91${trimmed}`;
  }
  return trimmed;
}

export const authApi = {
  async requestOtp(phoneInput: string): Promise<OtpRequestResponse> {
    const phone = normalizeIndianPhone(phoneInput);
    if (USE_MOCK) {
      return {
        message: 'OTP sent (mock)',
        expiresInSeconds: 300,
        devCode: '482910',
      };
    }
    const { data } = await apiClient.post<OtpRequestResponse>('/auth/otp', { phone });
    return data;
  },

  async verifyOtp(
    phoneInput: string,
    code: string,
    mockRole: UserRole = 'buyer'
  ): Promise<AuthSessionResponse> {
    const phone = normalizeIndianPhone(phoneInput);
    if (USE_MOCK) {
      if (code.trim().length !== 6) {
        throw new Error('Please enter a valid 6-digit OTP.');
      }
      const { language, currency } = usePrefsStore.getState();
      return {
        accessToken: `mock-jwt-${mockRole}-${Date.now()}`,
        refreshToken: `mock-refresh-${mockRole}-${Date.now()}`,
        expiresInSeconds: 900,
        user: {
          id: `mock-user-${mockRole}`,
          role: mockRole,
          preferredLanguage: language,
          preferredCurrency: currency,
          createdAt: new Date().toISOString(),
        },
      };
    }
    const { data } = await apiClient.post<AuthSessionResponse>('/auth/verify', { phone, code });
    return data;
  },

  async refresh(refreshToken: string): Promise<AuthSessionResponse> {
    if (USE_MOCK) {
      throw new Error('Mock refresh not needed');
    }
    const { data } = await apiClient.post<AuthSessionResponse>('/auth/refresh', { refreshToken });
    return data;
  },

  async logout(refreshToken: string | null): Promise<void> {
    if (USE_MOCK || !refreshToken) return;
    await apiClient.post('/auth/logout', { refreshToken });
  },

  async becomeArtisan(payload: BecomeArtisanPayload): Promise<BecomeArtisanResponse> {
    if (USE_MOCK) {
      const { language, currency } = usePrefsStore.getState();
      const region = mockRegions.find((r) => r.id === payload.regionId) ?? mockRegions[0];
      const craft = mockCrafts.find((c) => c.id === payload.primaryCraftId) ?? mockCrafts[0];
      return {
        accessToken: `mock-jwt-artisan-${Date.now()}`,
        user: {
          id: 'mock-user-artisan',
          role: 'artisan',
          preferredLanguage: language,
          preferredCurrency: currency,
          createdAt: new Date().toISOString(),
        },
        artisan: {
          id: `art-${Date.now()}`,
          slug: payload.displayName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          displayName: payload.displayName,
          regionId: region.id,
          region,
          primaryCraftId: craft.id,
          primaryCraft: craft,
          generationsPracticed: payload.generationsPracticed,
          tools: payload.tools,
          dailyCapacityUnits: payload.dailyCapacityUnits,
          verified: false,
          lang: language,
          bio: payload.bio.en,
          stats: { verifiedOutput: 0, bulkOrdersFulfilled: 0 },
        },
      };
    }
    const { data } = await apiClient.post<BecomeArtisanResponse>('/auth/become-artisan', payload);
    return data;
  },
};
