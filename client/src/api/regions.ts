import { apiClient, USE_MOCK } from '@/api/client';
import { mockRegions } from '@/mocks/regions';
import type { Region } from '@/types/domain';

export const regionsApi = {
  async list(): Promise<Region[]> {
    if (USE_MOCK) {
      return mockRegions;
    }
    const { data } = await apiClient.get<Region[]>('/regions');
    return data;
  },
};
