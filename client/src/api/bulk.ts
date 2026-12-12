import { apiClient, USE_MOCK } from '@/api/client';
import type { BulkInquiryRequest, BulkInquiryResponse } from '@/types/domain';

export const bulkApi = {
  async submitInquiry(payload: BulkInquiryRequest): Promise<BulkInquiryResponse> {
    if (USE_MOCK) {
      const baseUnit = 125000;
      const discountFactor = payload.quantity >= 100 ? 0.82 : payload.quantity >= 25 ? 0.9 : 1;
      return {
        inquiryId: `BLK-${Date.now().toString().slice(-6)}`,
        estimatedLeadDays: Math.max(10, Math.ceil(payload.quantity / 8)),
        unitPricePaise: Math.round(baseUnit * discountFactor),
        status: 'received',
      };
    }
    const { data } = await apiClient.post<BulkInquiryResponse>('/bulk/inquiries', payload);
    return data;
  },
};
