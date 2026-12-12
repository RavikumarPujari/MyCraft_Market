import axios from 'axios';
import { apiClient, USE_MOCK } from '@/api/client';
import { computeMockShippingEstimate, SEEDED_MOCK_ORDERS } from '@/mocks/orders';
import { mockProducts } from '@/mocks/products';
import type {
  ApiErrorPayload,
  ApiItemResponse,
  OrderLineItem,
  OrderPaymentConfirmRequest,
  OrderRecord,
  OrderRequest,
  ShippingEstimate,
  ShippingEstimateRequest,
} from '@/types/domain';

const MOCK_ORDERS_STORAGE_KEY = 'craft-market-mock-orders';

function readMockOrders(): Record<string, OrderRecord> {
  try {
    const raw = window.localStorage.getItem(MOCK_ORDERS_STORAGE_KEY);
    if (!raw) return { ...SEEDED_MOCK_ORDERS };
    const parsed = JSON.parse(raw) as Record<string, OrderRecord>;
    return { ...SEEDED_MOCK_ORDERS, ...parsed };
  } catch {
    return { ...SEEDED_MOCK_ORDERS };
  }
}

function writeMockOrder(order: OrderRecord): void {
  try {
    const current = readMockOrders();
    current[order.orderId] = order;
    window.localStorage.setItem(MOCK_ORDERS_STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Ignore storage quota issues in restricted browsers.
  }
}

export const ordersApi = {
  async estimateShipping(payload: ShippingEstimateRequest): Promise<ShippingEstimate> {
    if (USE_MOCK) {
      return computeMockShippingEstimate(payload.items, payload.pincode);
    }
    const { data } = await apiClient.post<ApiItemResponse<ShippingEstimate>>(
      '/orders/shipping-estimate',
      payload
    );
    return data.data;
  },

  async createOrder(payload: OrderRequest): Promise<OrderRecord> {
    if (USE_MOCK) {
      const estimate = computeMockShippingEstimate(payload.items, payload.shippingAddress.pincode);
      const orderId = `ORD-${Date.now().toString().slice(-6)}`;
      const lineItems: OrderLineItem[] = payload.items.map((entry) => {
        const product = mockProducts.find((p) => p.id === entry.productId) ?? mockProducts[0];
        const aiMedia = product.media.find((m) => m.kind === 'ai_photo') ?? product.media[0];
        return {
          productId: product.id,
          slug: product.slug,
          title: product.title,
          artisanName: product.artisan?.displayName ?? 'Master Karigar',
          quantity: entry.quantity,
          unitMinor: product.price.totalMinor,
          craftingDays: product.craftingDays,
          imageUrl: aiMedia?.storageKey,
        };
      });

      const created: OrderRecord = {
        orderId,
        status: 'confirmed',
        paymentStatus: 'pending',
        paymentMethod: payload.paymentMethod,
        razorpayOrderId: `order_rzp_mock_${orderId.slice(-6)}`,
        currency: 'INR',
        subtotalMinor: estimate.subtotalMinor,
        shippingMinor: estimate.shippingMinor,
        totalMinor: estimate.totalMinor,
        estimatedDispatchDays: estimate.estimatedDispatchDays,
        estimatedDeliveryDays: estimate.estimatedDispatchDays + estimate.estimatedTransitDays,
        shippingAddress: payload.shippingAddress,
        items: lineItems,
        trackingSteps: [
          {
            id: 'step-paid',
            label: 'Order & Razorpay Payment Confirmed',
            detail: 'Awaiting Razorpay payment confirmation in INR.',
            completed: false,
          },
          {
            id: 'step-craft',
            label: 'Assigned to Karigar Workshop',
            detail: `Crafting lead time: ~${estimate.estimatedDispatchDays} days.`,
            completed: false,
          },
          {
            id: 'step-passport',
            label: 'Digital Craft Passport Sealing',
            detail: 'QR card & raw workshop proof sealed into gift packaging.',
            completed: false,
          },
          {
            id: 'step-ship',
            label: 'Insured Domestic Dispatch',
            detail: `Estimated delivery to ${payload.shippingAddress.pincode} in ${
              estimate.estimatedDispatchDays + estimate.estimatedTransitDays
            } days.`,
            completed: false,
          },
        ],
        createdAt: new Date().toISOString(),
      };

      writeMockOrder(created);
      return created;
    }

    const { data } = await apiClient.post<ApiItemResponse<OrderRecord>>('/orders', payload);
    return data.data;
  },

  async confirmPayment(orderId: string, payload: OrderPaymentConfirmRequest): Promise<OrderRecord> {
    if (USE_MOCK) {
      const orders = readMockOrders();
      const target = orders[orderId];
      if (!target) {
        throw new Error(`Order ${orderId} not found`);
      }
      const now = new Date().toISOString();
      const updated: OrderRecord = {
        ...target,
        status: 'confirmed',
        paymentStatus: payload.sandbox ? 'sandbox_paid' : 'paid',
        razorpayPaymentId: payload.razorpayPaymentId,
        trackingSteps: target.trackingSteps.map((step, index) => {
          if (index === 0) {
            return {
              ...step,
              completed: true,
              detail: `Paid via Razorpay (${payload.razorpayPaymentId}).`,
              timestamp: now,
            };
          }
          if (index === 1) {
            return {
              ...step,
              completed: true,
              timestamp: now,
            };
          }
          return step;
        }),
      };
      writeMockOrder(updated);
      return updated;
    }

    const { data } = await apiClient.post<ApiItemResponse<OrderRecord>>(
      `/orders/${encodeURIComponent(orderId)}/pay`,
      payload
    );
    return data.data;
  },

  async getOrder(orderId: string): Promise<OrderRecord | null> {
    const normalized = orderId.trim().toUpperCase();
    if (!normalized) return null;

    if (USE_MOCK) {
      const orders = readMockOrders();
      return orders[normalized] ?? null;
    }

    try {
      const { data } = await apiClient.get<ApiItemResponse<OrderRecord>>(
        `/orders/${encodeURIComponent(normalized)}`
      );
      return data.data;
    } catch (err) {
      if (axios.isAxiosError<ApiErrorPayload>(err) && err.response?.status === 404) {
        return null;
      }
      throw err;
    }
  },
};
