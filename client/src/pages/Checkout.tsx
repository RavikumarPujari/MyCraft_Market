import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, CreditCard, ShieldCheck, Truck } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { getApiErrorMessage, ordersApi, USE_MOCK } from '@/api';
import { normalizeIndianPhone } from '@/api/auth';
import { RazorpayCheckoutPanel } from '@/components/commerce/RazorpayCheckoutPanel';
import { ErrorBanner } from '@/components/layout/QueryState';
import { Button } from '@/components/ui/button';
import { useCurrency } from '@/hooks/useCurrency';
import { isSupportedLang } from '@/lib/i18n';
import { useCartStore } from '@/store/cart';
import type { OrderRecord, RazorpayPaymentMethod } from '@/types/domain';

const INDIAN_STATES = [
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, 'Enter full name'),
  phone: z
    .string()
    .trim()
    .regex(/^(\+91)?\d{10}$/, 'Enter a valid 10-digit Indian mobile number'),
  email: z.string().trim().email('Enter a valid email for your receipt'),
  addressLine: z.string().trim().min(5, 'Enter street / house / apartment details'),
  city: z.string().trim().min(2, 'Enter city'),
  state: z.string().min(2, 'Select state'),
  pincode: z
    .string()
    .trim()
    .regex(/^[1-9]\d{5}$/, 'Enter a valid 6-digit Indian pincode'),
  paymentMethod: z.enum(['razorpay_upi', 'razorpay_card', 'razorpay_netbanking']),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

interface RazorpayWindow extends Window {
  Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
}

export function Checkout() {
  const { t } = useTranslation();
  const { lang } = useParams<{ lang: string }>();
  const activeLang = isSupportedLang(lang) ? lang : 'en';
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { format } = useCurrency();

  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);

  const [pendingOrder, setPendingOrder] = useState<OrderRecord | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: '',
      phone: '',
      email: '',
      addressLine: '',
      city: '',
      state: 'Karnataka',
      pincode: searchParams.get('pincode') ?? '',
      paymentMethod: 'razorpay_upi',
    },
  });

  const watchedPincode = form.watch('pincode');
  const validPincode = /^[1-9]\d{5}$/.test(watchedPincode) ? watchedPincode : undefined;

  const itemPayload = items.map((item) => ({
    productId: item.product.id,
    quantity: item.quantity,
  }));

  const shippingQuery = useQuery({
    queryKey: ['checkout-shipping', itemPayload, validPincode ?? 'default'],
    queryFn: () =>
      ordersApi.estimateShipping({
        items: itemPayload,
        pincode: validPincode,
      }),
    enabled: items.length > 0,
  });

  if (items.length === 0 && !pendingOrder) {
    return (
      <section className="container py-14">
        <div className="mx-auto max-w-xl space-y-4 rounded-2xl border border-border bg-card p-8 text-center">
          <h1 className="font-serif text-3xl font-semibold text-foreground">
            {t('cart.emptyTitle')}
          </h1>
          <p className="text-sm text-muted-foreground">{t('cart.emptyBody')}</p>
          <Button asChild>
            <Link to={`/${activeLang}/category`}>{t('nav.shopByCategory')}</Link>
          </Button>
        </div>
      </section>
    );
  }

  const estimate = shippingQuery.data;
  const fallbackSubtotal = items.reduce(
    (sum, item) => sum + item.product.price.totalMinor * item.quantity,
    0
  );
  const totalMinor = estimate?.totalMinor ?? fallbackSubtotal;

  const finalizePayment = async (
    order: OrderRecord,
    paymentId: string,
    signature?: string,
    sandbox = true
  ) => {
    setIsConfirming(true);
    setSubmitError(null);
    try {
      const confirmed = await ordersApi.confirmPayment(order.orderId, {
        razorpayOrderId: order.razorpayOrderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: signature,
        sandbox,
      });
      setPendingOrder(null);
      clearCart();
      navigate(`/${activeLang}/orders/${encodeURIComponent(confirmed.orderId)}?confirmed=1`, {
        replace: true,
      });
    } catch (err) {
      setSubmitError(getApiErrorMessage(err, 'Payment confirmation failed'));
    } finally {
      setIsConfirming(false);
    }
  };

  const handleCheckoutSubmit = async (values: CheckoutFormValues) => {
    setSubmitError(null);
    setIsCreating(true);
    try {
      const order = await ordersApi.createOrder({
        items: itemPayload,
        shippingAddress: {
          customerName: values.customerName,
          phone: normalizeIndianPhone(values.phone),
          email: values.email,
          addressLine: values.addressLine,
          city: values.city,
          state: values.state,
          pincode: values.pincode,
        },
        paymentMethod: values.paymentMethod,
      });

      const rzpKey = import.meta.env.VITE_RAZORPAY_KEY_ID as string | undefined;
      const RazorpayCtor = (window as RazorpayWindow).Razorpay;

      if (!USE_MOCK && rzpKey && RazorpayCtor) {
        const rzp = new RazorpayCtor({
          key: rzpKey,
          amount: order.totalMinor,
          currency: 'INR',
          name: 'Craft Marketplace',
          description: `Order ${order.orderId}`,
          order_id: order.razorpayOrderId,
          prefill: {
            name: values.customerName,
            email: values.email,
            contact: normalizeIndianPhone(values.phone),
          },
          handler: (response: { razorpay_payment_id: string; razorpay_signature?: string }) => {
            void finalizePayment(
              order,
              response.razorpay_payment_id,
              response.razorpay_signature,
              false
            );
          },
        });
        rzp.open();
      } else {
        setPendingOrder(order);
      }
    } catch (err) {
      setSubmitError(getApiErrorMessage(err, 'Unable to create order'));
    } finally {
      setIsCreating(false);
    }
  };

  const paymentOptions: Array<{ value: RazorpayPaymentMethod; label: string }> = [
    { value: 'razorpay_upi', label: t('checkout.upiOption') },
    { value: 'razorpay_card', label: t('checkout.cardOption') },
    { value: 'razorpay_netbanking', label: t('checkout.netbankingOption') },
  ];

  return (
    <div className="container space-y-8 py-10 md:py-14">
      <div>
        <Link
          to={`/${activeLang}/cart`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t('checkout.backToCart')}</span>
        </Link>
      </div>

      <header className="space-y-1.5">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
          {t('checkout.eyebrow')}
        </p>
        <h1 className="font-serif text-3xl font-semibold text-foreground md:text-4xl">
          {t('checkout.title')}
        </h1>
      </header>

      {submitError ? <ErrorBanner message={submitError} /> : null}

      <div className="grid gap-8 lg:grid-cols-12">
        <form
          onSubmit={form.handleSubmit(handleCheckoutSubmit)}
          className="space-y-6 lg:col-span-7"
        >
          {/* Delivery Address */}
          <section className="space-y-4 rounded-2xl border border-border bg-card p-6">
            <h2 className="font-serif text-xl font-semibold text-foreground">
              {t('checkout.shippingHeading')}
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <label htmlFor="ck-name" className="text-xs font-semibold text-foreground">
                  Full Name
                </label>
                <input
                  id="ck-name"
                  {...form.register('customerName')}
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                />
                {form.formState.errors.customerName ? (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.customerName.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1">
                <label htmlFor="ck-phone" className="text-xs font-semibold text-foreground">
                  Mobile Number (+91)
                </label>
                <input
                  id="ck-phone"
                  type="tel"
                  placeholder="9876543210"
                  {...form.register('phone')}
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                />
                {form.formState.errors.phone ? (
                  <p className="text-xs text-destructive">{form.formState.errors.phone.message}</p>
                ) : null}
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="ck-email" className="text-xs font-semibold text-foreground">
                Email for Passport & Receipt
              </label>
              <input
                id="ck-email"
                type="email"
                {...form.register('email')}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              />
              {form.formState.errors.email ? (
                <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>
              ) : null}
            </div>

            <div className="space-y-1">
              <label htmlFor="ck-address" className="text-xs font-semibold text-foreground">
                Street Address / Landmark
              </label>
              <input
                id="ck-address"
                {...form.register('addressLine')}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              />
              {form.formState.errors.addressLine ? (
                <p className="text-xs text-destructive">
                  {form.formState.errors.addressLine.message}
                </p>
              ) : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1">
                <label htmlFor="ck-city" className="text-xs font-semibold text-foreground">
                  City
                </label>
                <input
                  id="ck-city"
                  {...form.register('city')}
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                />
                {form.formState.errors.city ? (
                  <p className="text-xs text-destructive">{form.formState.errors.city.message}</p>
                ) : null}
              </div>

              <div className="space-y-1">
                <label htmlFor="ck-state" className="text-xs font-semibold text-foreground">
                  State
                </label>
                <select
                  id="ck-state"
                  {...form.register('state')}
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label htmlFor="ck-pincode" className="text-xs font-semibold text-foreground">
                  Pincode
                </label>
                <input
                  id="ck-pincode"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="560038"
                  {...form.register('pincode')}
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                />
                {form.formState.errors.pincode ? (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.pincode.message}
                  </p>
                ) : null}
              </div>
            </div>
          </section>

          {/* Payment Method (Razorpay INR) */}
          <section className="space-y-3 rounded-2xl border border-border bg-card p-6">
            <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-foreground">
              <CreditCard className="h-5 w-5 text-primary" aria-hidden="true" />
              <span>{t('checkout.paymentHeading')}</span>
            </h2>

            <div className="space-y-2">
              {paymentOptions.map((option) => (
                <label
                  key={option.value}
                  className="flex cursor-pointer items-center gap-3 rounded-lg border border-border bg-background px-4 py-3 text-sm font-medium text-foreground hover:border-primary/50"
                >
                  <input
                    type="radio"
                    value={option.value}
                    {...form.register('paymentMethod')}
                    className="accent-primary"
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          </section>

          <Button type="submit" size="lg" className="w-full" disabled={isCreating}>
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            {isCreating
              ? t('checkout.creatingOrder')
              : t('checkout.placeOrderBtn', { amount: format(totalMinor) })}
          </Button>
        </form>

        {/* Order Summary Sidebar */}
        <aside className="space-y-4 lg:col-span-5">
          <div className="space-y-4 rounded-2xl border border-border bg-card p-6">
            <h2 className="font-serif text-xl font-semibold text-foreground">
              {t('checkout.orderSummaryHeading')}
            </h2>

            <ul className="divide-y divide-border">
              {items.map(({ product, quantity }) => (
                <li
                  key={product.id}
                  className="flex items-start justify-between gap-3 py-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-foreground">
                      {product.title} × {quantity}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {product.artisan?.displayName ?? 'Karigar'} · {product.craftingDays} days
                    </p>
                  </div>
                  <span className="font-semibold text-foreground">
                    {format(product.price.totalMinor * quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="space-y-2 border-t border-border pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">{t('cart.subtotal')}</dt>
                <dd className="font-semibold">
                  {format(estimate?.subtotalMinor ?? fallbackSubtotal)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">{t('cart.shippingEstimate')}</dt>
                <dd className="font-semibold">
                  {estimate
                    ? estimate.shippingMinor === 0
                      ? t('cart.freeShipping')
                      : format(estimate.shippingMinor)
                    : '—'}
                </dd>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-base">
                <dt className="font-semibold text-foreground">{t('cart.total')}</dt>
                <dd className="font-bold text-foreground">{format(totalMinor)}</dd>
              </div>
            </dl>

            <div className="rounded-lg border border-border bg-background p-3 text-xs text-muted-foreground">
              <p className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                <Truck className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                {t('cart.dispatchNote', { days: estimate?.estimatedDispatchDays ?? 5 })}
              </p>
              {estimate ? <p className="mt-1">{estimate.zoneLabel}</p> : null}
            </div>
          </div>
        </aside>
      </div>

      {pendingOrder ? (
        <RazorpayCheckoutPanel
          order={pendingOrder}
          isConfirming={isConfirming}
          onConfirmSandboxPayment={() =>
            void finalizePayment(
              pendingOrder,
              `pay_rzp_mock_${Date.now().toString().slice(-6)}`,
              undefined,
              true
            )
          }
          onCancel={() => setPendingOrder(null)}
        />
      ) : null}
    </div>
  );
}
