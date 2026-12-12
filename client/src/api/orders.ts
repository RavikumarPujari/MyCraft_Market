import { apiClient, USE_MOCK } from '@/api/client';
import type { OrderRecord, OrderRequest } from '@/types/domain';

export const ordersApi = {
  async createOrder(payload: OrderRequest): Promise<OrderRecord> {
    if (USE_MOCK) {
      const itemTotal = payload.items.reduce((acc, item) => acc + item.quantity * 145000, 0);
      return {
        orderId: `ORD-${Date.now().toString().slice(-6)}`,
        status: 'confirmed',
        totalPaise: itemTotal,
        currency: 'INR',
        estimatedDispatchDays: 5,
        createdAt: new Date().toISOString(),
      };
    }
    const { data } = await apiClient.post<OrderRecord>('/orders', payload);
    return data;
  },

  async getOrder(orderId: string): Promise<OrderRecord> {
    if (USE_MOCK) {
      return {
        orderId,
        status: 'in_craft',
        totalPaise: 145000,
        currency: 'INR',
        estimatedDispatchDays: 4,
        createdAt: new Date().toISOString(),
      };
    }
    const { data } = await apiClient.get<OrderRecord>(`/orders/${encodeURIComponent(orderId)}`);
    return data;
  },
};
