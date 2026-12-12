import { mockProducts } from '@/mocks/products';
import type { OrderRecord, ShippingEstimate } from '@/types/domain';

export const FREE_SHIPPING_THRESHOLD_MINOR = 250000; // ₹2,500
const STANDARD_SHIPPING_MINOR = 14900; // ₹149
const EXTENDED_SHIPPING_MINOR = 22900; // ₹229

/** Computes deterministic domestic India shipping & craft dispatch estimates in INR paise. */
export function computeMockShippingEstimate(
  items: Array<{ productId: string; quantity: number }>,
  pincode?: string
): ShippingEstimate {
  let subtotalMinor = 0;
  let maxCraftingDays = 3;

  for (const entry of items) {
    const product = mockProducts.find((p) => p.id === entry.productId);
    if (!product) continue;
    subtotalMinor += product.price.totalMinor * entry.quantity;
    maxCraftingDays = Math.max(maxCraftingDays, product.craftingDays);
  }

  const cleanedPin = (pincode ?? '').trim();
  const isRemoteZone = /^[78]/.test(cleanedPin);
  const baseShipping = isRemoteZone ? EXTENDED_SHIPPING_MINOR : STANDARD_SHIPPING_MINOR;
  const shippingMinor =
    subtotalMinor === 0 || subtotalMinor >= FREE_SHIPPING_THRESHOLD_MINOR ? 0 : baseShipping;

  return {
    currency: 'INR',
    subtotalMinor,
    shippingMinor,
    freeShippingThresholdMinor: FREE_SHIPPING_THRESHOLD_MINOR,
    totalMinor: subtotalMinor + shippingMinor,
    estimatedDispatchDays: maxCraftingDays,
    estimatedTransitDays: isRemoteZone ? 6 : 4,
    serviceable: true,
    zoneLabel: cleanedPin
      ? isRemoteZone
        ? `Insured Air Parcel (${cleanedPin})`
        : `Insured Surface Express (${cleanedPin})`
      : 'Standard Domestic India',
  };
}

export const SEEDED_MOCK_ORDERS: Record<string, OrderRecord> = {
  'ORD-202601': {
    orderId: 'ORD-202601',
    status: 'in_craft',
    paymentStatus: 'sandbox_paid',
    paymentMethod: 'razorpay_upi',
    razorpayOrderId: 'order_rzp_mock_202601',
    razorpayPaymentId: 'pay_rzp_mock_884120',
    currency: 'INR',
    subtotalMinor: 145000,
    shippingMinor: 14900,
    totalMinor: 159900,
    estimatedDispatchDays: 5,
    estimatedDeliveryDays: 9,
    shippingAddress: {
      customerName: 'Ananya Deshmukh',
      phone: '+919845012345',
      email: 'ananya@example.in',
      addressLine: '42 Indiranagar 12th Main, HAL 2nd Stage',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560038',
    },
    items: [
      {
        productId: mockProducts[0].id,
        slug: mockProducts[0].slug,
        title: mockProducts[0].title,
        artisanName: mockProducts[0].artisan?.displayName ?? 'Shivananda Acharya',
        quantity: 1,
        unitMinor: mockProducts[0].price.totalMinor,
        craftingDays: mockProducts[0].craftingDays,
        imageUrl: mockProducts[0].media[1]?.storageKey ?? mockProducts[0].media[0]?.storageKey,
      },
    ],
    trackingSteps: [
      {
        id: 'step-paid',
        label: 'Order & Razorpay Payment Confirmed',
        detail: 'Payment verified in INR; workshop payout reserved.',
        completed: true,
        timestamp: '2026-12-10T09:15:00.000Z',
      },
      {
        id: 'step-craft',
        label: 'In Workshop Crafting',
        detail: 'Shivananda Acharya is turning and lacquering your piece in Channapatna.',
        completed: true,
        timestamp: '2026-12-11T11:30:00.000Z',
      },
      {
        id: 'step-passport',
        label: 'Digital Craft Passport Sealing',
        detail: 'Final workshop photo and QR card sealed inside gift box.',
        completed: false,
      },
      {
        id: 'step-ship',
        label: 'Insured Domestic Dispatch',
        detail: 'Handover to courier with live tracking for 560038.',
        completed: false,
      },
    ],
    createdAt: '2026-12-10T09:14:00.000Z',
  },
};
