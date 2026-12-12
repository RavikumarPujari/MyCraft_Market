import { apiClient, USE_MOCK } from '@/api/client';
import { mockPassports } from '@/mocks/verify';
import type { PassportRecord } from '@/types/domain';

export const verifyApi = {
  async verifyByCode(code: string): Promise<PassportRecord | null> {
    if (USE_MOCK) {
      return mockPassports[code.trim().toUpperCase()] ?? null;
    }
    const { data } = await apiClient.get<PassportRecord>(`/verify/${encodeURIComponent(code)}`);
    return data;
  },
};
