import { apiClient, USE_MOCK } from '@/api/client';
import { mockRegions } from '@/mocks/regions';
import type { ApiListResponse, Region } from '@/types/domain';

export const regionsApi = {
  async list(state?: string): Promise<Region[]> {
    if (USE_MOCK) {
      if (!state) return mockRegions;
      const target = state.toLowerCase();
      return mockRegions.filter((r) => r.state.toLowerCase() === target);
    }
    const { data } = await apiClient.get<ApiListResponse<Region>>('/regions', {
      params: state ? { state } : undefined,
    });
    return data.data;
  },
};
