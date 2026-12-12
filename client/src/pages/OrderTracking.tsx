import { useEffect, useState, type FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, Clock, MapPin, PackageCheck, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { getApiErrorMessage, ordersApi, USE_MOCK } from '@/api';
import { CardGridSkeleton, ErrorBanner } from '@/components/layout/QueryState';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useCurrency } from '@/hooks/useCurrency';
import { isSupportedLang } from '@/lib/i18n';
import { resolveMediaUrl } from '@/lib/media';

export function OrderTracking() {
  const { t } = useTranslation();
  const { lang, orderId } = useParams<{ lang: string; orderId?: string }>();
  const activeLang = isSupportedLang(lang) ? lang : 'en';
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { format } = useCurrency();

  const justConfirmed = searchParams.get('confirmed') === '1';
  const [lookupInput, setLookupInput] = useState(orderId ?? '');

  useEffect(() => {
    setLookupInput(orderId ?? '');
  }, [orderId]);

  const trimmedId = orderId?.trim() ?? '';

  const orderQuery = useQuery({
    queryKey: ['order', trimmedId],
    queryFn: () => ordersApi.getOrder(trimmedId),
    enabled: Boolean(trimmedId),
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = lookupInput.trim().toUpperCase();
    if (!cleaned) return;
    navigate(`/${activeLang}/orders/${encodeURIComponent(cleaned)}`);
  };

  const order = orderQuery.data ?? null;

  return (
    <div className="container space-y-8 py-10 md:py-14">
      <header className="space-y-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            {t('orders.eyebrow')}
          </p>
          <h1 className="font-serif text-3xl font-semibold text-foreground md:text-4xl">
            {t('orders.title')}
          </h1>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center"
        >
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              placeholder={t('orders.lookupPlaceholder')}
              aria-label={t('orders.lookupPlaceholder')}
              className="h-11 w-full rounded-md border border-input bg-background pl-9 pr-3 font-mono text-sm uppercase text-foreground placeholder:font-sans placeholder:normal-case"
            />
          </div>
          <Button type="submit" size="lg">
            {t('orders.lookupBtn')}
          </Button>
        </form>

        {USE_MOCK ? (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-muted-foreground">
              {t('orders.sampleOrderLabel')}
            </span>
            <button
              type="button"
              onClick={() => navigate(`/${activeLang}/orders/ORD-202601`)}
              className="rounded-full border border-border bg-background px-3 py-1 font-mono text-[11px] font-semibold text-foreground hover:border-primary hover:text-primary"
            >
              ORD-202601
            </button>
          </div>
        ) : null}
      </header>

      {!trimmedId ? (
        <section className="rounded-2xl border border-border bg-card p-8 text-center">
          <PackageCheck className="mx-auto h-10 w-10 text-primary" aria-hidden="true" />
          <p className="mt-3 text-sm text-muted-foreground">{t('orders.lookupPlaceholder')}</p>
        </section>
      ) : orderQuery.isLoading ? (
        <CardGridSkeleton count={2} columnsClass="grid gap-6" />
      ) : orderQuery.isError ? (
        <ErrorBanner
          message={getApiErrorMessage(orderQuery.error)}
          onRetry={() => void orderQuery.refetch()}
        />
      ) : !order ? (
        <section className="rounded-2xl border border-border bg-card p-8 text-center">
          <h2 className="font-serif text-2xl font-semibold text-foreground">
            {t('orders.notFoundTitle')}
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {t('orders.notFoundBody', { orderId: trimmedId.toUpperCase() })}
          </p>
        </section>
      ) : (
        <div className="space-y-8">
          {justConfirmed ? (
            <div
              role="status"
              className="flex items-center gap-3 rounded-xl border border-verified/30 bg-verified/10 px-5 py-4 text-sm font-semibold text-verified"
            >
              <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{t('orders.confirmedBanner')}</span>
            </div>
          ) : null}

          {/* Order Summary Banner */}
          <section className="grid gap-5 rounded-2xl border border-border bg-card p-6 md:grid-cols-3">
            <div>
              <p className="text-xs text-muted-foreground">Order ID</p>
              <p className="font-mono text-xl font-bold text-foreground">{order.orderId}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {new Date(order.createdAt).toLocaleString('en-IN')}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted-foreground">{t('orders.paymentStatusLabel')}</p>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <Badge variant={order.paymentStatus === 'failed' ? 'outline' : 'verified'}>
                  {order.paymentStatus.replace('_', ' ')}
                </Badge>
                <Badge variant="outline" className="uppercase">
                  {order.paymentMethod.replace('razorpay_', '')}
                </Badge>
              </div>
              {order.razorpayPaymentId ? (
                <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                  {order.razorpayPaymentId}
                </p>
              ) : null}
            </div>

            <div>
              <p className="text-xs text-muted-foreground">{t('orders.shippingToLabel')}</p>
              <p className="mt-1 text-sm font-semibold text-foreground">
                {order.shippingAddress.customerName}
              </p>
              <p className="flex items-start gap-1 text-xs text-muted-foreground">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {order.shippingAddress.addressLine}, {order.shippingAddress.city},{' '}
                  {order.shippingAddress.state} — {order.shippingAddress.pincode}
                </span>
              </p>
            </div>
          </section>

          <div className="grid gap-8 lg:grid-cols-12">
            {/* Step-by-Step Fulfillment Tracking */}
            <section
              aria-labelledby="order-tracking-timeline-heading"
              className="space-y-4 rounded-2xl border border-border bg-card p-6 lg:col-span-7"
            >
              <h2
                id="order-tracking-timeline-heading"
                className="font-serif text-xl font-semibold text-foreground"
              >
                {t('orders.timelineHeading')}
              </h2>

              <ol className="relative space-y-4 border-l-2 border-border pl-5">
                {order.trackingSteps.map((step) => (
                  <li
                    key={step.id}
                    className="relative rounded-xl border border-border bg-background p-4"
                  >
                    <span
                      className={`absolute -left-[27px] top-4 h-3.5 w-3.5 rounded-full border-2 border-background ${
                        step.completed ? 'bg-verified' : 'bg-muted-foreground/40'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
                        {step.completed ? (
                          <CheckCircle2 className="h-4 w-4 text-verified" aria-hidden="true" />
                        ) : (
                          <Clock className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                        )}
                        <span>{step.label}</span>
                      </p>
                      {step.timestamp ? (
                        <time className="text-xs text-muted-foreground">
                          {new Date(step.timestamp).toLocaleDateString('en-IN')}
                        </time>
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{step.detail}</p>
                  </li>
                ))}
              </ol>
            </section>

            {/* Line Items & INR Totals */}
            <section className="space-y-4 rounded-2xl border border-border bg-card p-6 lg:col-span-5">
              <h2 className="font-serif text-xl font-semibold text-foreground">
                {t('orders.itemsHeading')}
              </h2>

              <ul className="divide-y divide-border">
                {order.items.map((item) => (
                  <li key={item.productId} className="flex items-center gap-3 py-3">
                    <img
                      src={resolveMediaUrl(item.imageUrl)}
                      alt={item.title}
                      className="h-14 w-16 shrink-0 rounded-md border border-border object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/${activeLang}/product/${item.slug}`}
                        className="truncate text-sm font-semibold text-foreground hover:text-primary"
                      >
                        {item.title}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {item.artisanName} · Qty {item.quantity}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-foreground">
                      {format(item.unitMinor * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <dl className="space-y-2 border-t border-border pt-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">{t('cart.subtotal')}</dt>
                  <dd className="font-semibold">{format(order.subtotalMinor)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">{t('cart.shippingEstimate')}</dt>
                  <dd className="font-semibold">
                    {order.shippingMinor === 0
                      ? t('cart.freeShipping')
                      : format(order.shippingMinor)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-border pt-3 text-base">
                  <dt className="font-semibold text-foreground">Total Paid (INR)</dt>
                  <dd className="font-bold text-foreground">{format(order.totalMinor)}</dd>
                </div>
              </dl>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
