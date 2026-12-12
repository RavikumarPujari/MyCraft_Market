import { apiClient, USE_MOCK } from '@/api/client';
import type { HealthResponse } from '@/types/domain';

export const healthApi = {
  async check(): Promise<HealthResponse> {
    if (USE_MOCK) {
      return {
        status: 'ok',
        service: 'craft-marketplace-mock',
        db: 'mock',
        uptime: 1,
        timestamp: new Date().toISOString(),
      };
    }
    const { data } = await apiClient.get<HealthResponse>('/health');
    return data;
  },
};
