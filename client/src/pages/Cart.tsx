import { useState, type FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Clock, Minus, Plus, ShoppingBag, Trash2, Truck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { getApiErrorMessage, ordersApi } from '@/api';
import { ErrorBanner } from '@/components/layout/QueryState';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useCurrency } from '@/hooks/useCurrency';
import { isSupportedLang } from '@/lib/i18n';
import { resolveMediaUrl } from '@/lib/media';
import { useCartStore } from '@/store/cart';

export function Cart() {
  const { t } = useTranslation();
  const { lang } = useParams<{ lang: string }>();
  const activeLang = isSupportedLang(lang) ? lang : 'en';
  const { format } = useCurrency();

  const items = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);

  const [pincodeInput, setPincodeInput] = useState('');
  const [appliedPincode, setAppliedPincode] = useState('');

  const itemPayload = items.map((item) => ({
    productId: item.product.id,
    quantity: item.quantity,
  }));

  const shippingQuery = useQuery({
    queryKey: ['shipping-estimate', itemPayload, appliedPincode],
    queryFn: () =>
      ordersApi.estimateShipping({
        items: itemPayload,
        pincode: appliedPincode || undefined,
      }),
    enabled: items.length > 0,
  });

  const handlePincodeSubmit = (e: FormEvent) => {
    e.preventDefault();
    setAppliedPincode(pincodeInput.trim());
  };

  if (items.length === 0) {
    return (
      <section className="container py-14">
        <div className="mx-auto max-w-xl space-y-4 rounded-2xl border border-border bg-card p-8 text-center">
          <ShoppingBag className="mx-auto h-10 w-10 text-primary" aria-hidden="true" />
          <h1 className="font-serif text-3xl font-semibold text-foreground">
            {t('cart.emptyTitle')}
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">{t('cart.emptyBody')}</p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button asChild>
              <Link to={`/${activeLang}/category`}>{t('nav.shopByCategory')}</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to={`/${activeLang}/stories`}>{t('nav.craftStories')}</Link>
            </Button>
          </div>
        </div>
      </section>
    );
  }

  const fallbackSubtotal = items.reduce(
    (sum, item) => sum + item.product.price.totalMinor * item.quantity,
    0
  );
  const estimate = shippingQuery.data;

  const checkoutHref = appliedPincode
    ? `/${activeLang}/checkout?pincode=${encodeURIComponent(appliedPincode)}`
    : `/${activeLang}/checkout`;

  return (
    <div className="container space-y-8 py-10 md:py-14">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            {t('cart.eyebrow')}
          </p>
          <h1 className="font-serif text-3xl font-semibold text-foreground md:text-4xl">
            {t('cart.title')}
          </h1>
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={clearCart}>
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          {t('cart.clearCart')}
        </Button>
      </header>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Cart Items */}
        <section aria-label="Cart items" className="space-y-4 lg:col-span-8">
          {items.map(({ product, quantity }) => {
            const media = product.media.find((m) => m.kind === 'ai_photo') ?? product.media[0];
            const imageUrl = resolveMediaUrl(media?.url ?? media?.storageKey);
            const unitMinor = product.price.totalMinor;
            const lineTotalMinor = unitMinor * quantity;

            return (
              <article
                key={product.id}
                className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center"
              >
                <Link
                  to={`/${activeLang}/product/${product.slug}`}
                  className="h-24 w-28 shrink-0 overflow-hidden rounded-lg border border-border bg-muted"
                >
                  <img src={imageUrl} alt={product.title} className="h-full w-full object-cover" />
                </Link>

                <div className="flex flex-1 flex-col justify-between gap-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <Link
                        to={`/${activeLang}/product/${product.slug}`}
                        className="font-serif text-lg font-semibold text-foreground hover:text-primary"
                      >
                        {product.title}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {product.artisan?.displayName ?? 'Karigar'} ·{' '}
                        {product.craft?.name ?? 'Craft'}
                      </p>
                    </div>
                    <p className="text-base font-bold text-foreground">{format(lineTotalMinor)}</p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="gap-1">
                        <Clock className="h-3 w-3 text-primary" aria-hidden="true" />
                        {t('catalog.craftingDaysShort', { days: product.craftingDays })}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {format(unitMinor)} each
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <div
                        className="inline-flex items-center rounded-md border border-border bg-background"
                        role="group"
                        aria-label={`${t('cart.quantityLabel')} for ${product.title}`}
                      >
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          aria-label={`Decrease quantity of ${product.title}`}
                          onClick={() => updateQuantity(product.id, quantity - 1)}
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                        <span className="min-w-8 text-center text-xs font-bold tabular-nums">
                          {quantity}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          aria-label={`Increase quantity of ${product.title}`}
                          disabled={quantity >= (product.stock || 99)}
                          onClick={() => updateQuantity(product.id, quantity + 1)}
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                      </div>

                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeItem(product.id)}
                        aria-label={`${t('cart.removeItem')} ${product.title}`}
                      >
                        <Trash2 className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        {/* Order & Shipping Summary */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="space-y-4 rounded-2xl border border-border bg-card p-6">
            <h2 className="font-serif text-xl font-semibold text-foreground">
              {t('checkout.orderSummaryHeading')}
            </h2>

            <form onSubmit={handlePincodeSubmit} className="flex gap-2">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pincodeInput}
                onChange={(e) => setPincodeInput(e.target.value.replace(/\D/g, ''))}
                placeholder={t('cart.pincodePlaceholder')}
                aria-label={t('cart.pincodePlaceholder')}
                className="h-9 flex-1 rounded-md border border-input bg-background px-3 text-xs text-foreground"
              />
              <Button type="submit" variant="outline" size="sm">
                {t('cart.checkShipping')}
              </Button>
            </form>

            {shippingQuery.isError ? (
              <ErrorBanner
                message={getApiErrorMessage(shippingQuery.error)}
                onRetry={() => void shippingQuery.refetch()}
              />
            ) : null}

            <dl className="space-y-2.5 border-t border-border pt-4 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">{t('cart.subtotal')}</dt>
                <dd className="font-semibold text-foreground">
                  {format(estimate?.subtotalMinor ?? fallbackSubtotal)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">{t('cart.shippingEstimate')}</dt>
                <dd className="font-semibold text-foreground">
                  {estimate
                    ? estimate.shippingMinor === 0
                      ? t('cart.freeShipping')
                      : format(estimate.shippingMinor)
                    : '—'}
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-3 text-base">
                <dt className="font-semibold text-foreground">{t('cart.total')}</dt>
                <dd className="font-bold text-foreground">
                  {format(estimate?.totalMinor ?? fallbackSubtotal)}
                </dd>
              </div>
            </dl>

            <div className="space-y-1.5 rounded-lg border border-border bg-background p-3 text-xs text-muted-foreground">
              <p className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                <Truck className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                {t('cart.dispatchNote', { days: estimate?.estimatedDispatchDays ?? 5 })}
              </p>
              <p>{t('cart.freeShippingHint')}</p>
              {estimate ? <p>{estimate.zoneLabel}</p> : null}
            </div>

            <Button asChild size="lg" className="w-full">
              <Link to={checkoutHref}>
                <span>{t('cart.proceedCheckout')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}
