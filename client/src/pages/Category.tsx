import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Clock, Leaf, RotateCcw, Search, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { craftsApi, getApiErrorMessage, productsApi, regionsApi } from '@/api';
import type { ProductSort } from '@/api/products';
import { CardGridSkeleton, ErrorBanner } from '@/components/layout/QueryState';
import { IndiaCraftMap } from '@/components/map/IndiaCraftMap';
import { ProductCard } from '@/components/product/ProductCard';
import { Button } from '@/components/ui/button';
import { isSupportedLang } from '@/lib/i18n';
import { cn } from '@/lib/utils';

export function Category() {
  const { t } = useTranslation();
  const { lang, slug } = useParams<{ lang: string; slug?: string }>();
  const activeLang = isSupportedLang(lang) ? lang : 'en';
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const selectedRegionId = searchParams.get('region');
  const giOnly = searchParams.get('gi') === '1';
  const ecoOnly = searchParams.get('eco') === '1';
  const customizableOnly = searchParams.get('custom') === '1';
  const daysParam = searchParams.get('days');
  const maxCraftingDays = daysParam ? Number(daysParam) : undefined;
  const searchQuery = searchParams.get('q') ?? '';
  const sort = (searchParams.get('sort') as ProductSort | null) ?? 'newest';
  const page = Math.max(1, Number(searchParams.get('page') ?? '1'));

  const craftsQuery = useQuery({
    queryKey: ['crafts', activeLang],
    queryFn: () => craftsApi.list({ lang: activeLang }),
  });

  const regionsQuery = useQuery({
    queryKey: ['regions'],
    queryFn: () => regionsApi.list(),
  });

  const productsQuery = useQuery({
    queryKey: [
      'products',
      activeLang,
      slug ?? 'all',
      selectedRegionId ?? 'all',
      giOnly,
      ecoOnly,
      customizableOnly,
      maxCraftingDays ?? 'any',
      searchQuery,
      sort,
      page,
    ],
    queryFn: () =>
      productsApi.list({
        lang: activeLang,
        currency: 'INR',
        craft: slug,
        region: selectedRegionId ?? undefined,
        gi: giOnly ? 'true' : undefined,
        eco: ecoOnly ? 'true' : undefined,
        customizable: customizableOnly ? 'true' : undefined,
        maxCraftingDays,
        q: searchQuery.trim() || undefined,
        sort,
        page,
        limit: 12,
      }),
  });

  const crafts = useMemo(() => craftsQuery.data ?? [], [craftsQuery.data]);
  const regions = useMemo(() => regionsQuery.data ?? [], [regionsQuery.data]);
  const products = useMemo(() => productsQuery.data?.data ?? [], [productsQuery.data]);
  const pagination = productsQuery.data?.pagination;

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (!value) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    if (key !== 'page') {
      next.delete('page');
    }
    setSearchParams(next, { replace: true });
  };

  const handleCraftSelect = (craftSlug: string | null) => {
    const next = new URLSearchParams(searchParams);
    next.delete('page');
    const query = next.toString();
    const suffix = query ? `?${query}` : '';
    navigate(
      craftSlug
        ? `/${activeLang}/category/${craftSlug}${suffix}`
        : `/${activeLang}/category${suffix}`
    );
  };

  const resetAllFilters = () => {
    navigate(`/${activeLang}/category`);
  };

  const hasFilters = Boolean(
    slug ||
    selectedRegionId ||
    giOnly ||
    ecoOnly ||
    customizableOnly ||
    maxCraftingDays ||
    searchQuery
  );

  const chipClass = (active: boolean) =>
    cn(
      'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors',
      active
        ? 'border-primary bg-primary text-primary-foreground'
        : 'border-border bg-background text-foreground hover:bg-accent'
    );

  return (
    <div className="container space-y-10 py-10 md:py-14">
      <header className="max-w-3xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
          {t('catalog.eyebrow')}
        </p>
        <h1 className="font-serif text-3xl font-semibold text-foreground md:text-4xl">
          {t('catalog.title')}
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">{t('catalog.subtitle')}</p>
      </header>

      {/* Interactive India Craft Cluster Map */}
      {regionsQuery.isError ? (
        <ErrorBanner
          message={getApiErrorMessage(regionsQuery.error)}
          onRetry={() => void regionsQuery.refetch()}
        />
      ) : (
        <IndiaCraftMap
          regions={regions}
          selectedRegionId={selectedRegionId}
          onSelectRegion={(region) => updateParam('region', region?.id ?? null)}
        />
      )}

      {/* Category & Attribute Filter Controls */}
      <section
        aria-label="Catalog filters"
        className="space-y-4 rounded-xl border border-border bg-card p-5"
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => updateParam('q', e.target.value || null)}
              placeholder="Search crafts, materials, or stories..."
              aria-label="Search crafts"
              className="h-10 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm text-foreground"
            />
          </div>

          <select
            aria-label="Sort products"
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm font-medium text-foreground"
          >
            <option value="newest">Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="crafting_days_asc">Fastest to Craft</option>
          </select>
        </div>

        {/* Craft Category Pills */}
        <div className="flex flex-wrap gap-2 border-t border-border pt-4">
          <button
            type="button"
            onClick={() => handleCraftSelect(null)}
            className={chipClass(!slug)}
          >
            {t('catalog.allCrafts')}
          </button>
          {crafts.map((craft) => (
            <button
              key={craft.id}
              type="button"
              onClick={() => handleCraftSelect(craft.slug)}
              className={chipClass(slug === craft.slug)}
            >
              {craft.name}
            </button>
          ))}
        </div>

        {/* GI, Eco, Customizable, Crafting Time */}
        <div className="flex flex-wrap items-center gap-2.5 border-t border-border pt-4">
          <button
            type="button"
            onClick={() => updateParam('gi', giOnly ? null : '1')}
            aria-pressed={giOnly}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors',
              giOnly
                ? 'border-verified bg-verified text-verified-foreground'
                : 'border-border bg-background text-foreground hover:bg-accent'
            )}
          >
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {t('catalog.giOnly')}
          </button>

          <button
            type="button"
            onClick={() => updateParam('eco', ecoOnly ? null : '1')}
            aria-pressed={ecoOnly}
            className={chipClass(ecoOnly)}
          >
            <Leaf className="h-3.5 w-3.5" aria-hidden="true" />
            {t('catalog.ecoOnly')}
          </button>

          <button
            type="button"
            onClick={() => updateParam('custom', customizableOnly ? null : '1')}
            aria-pressed={customizableOnly}
            className={chipClass(customizableOnly)}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            {t('catalog.customizableOnly')}
          </button>

          <label className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3.5 py-1.5 text-xs font-semibold text-foreground">
            <Clock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            <span className="sr-only">{t('catalog.craftingTimeLabel')}</span>
            <select
              aria-label={t('catalog.craftingTimeLabel')}
              value={daysParam ?? ''}
              onChange={(e) => updateParam('days', e.target.value || null)}
              className="cursor-pointer bg-transparent text-xs font-semibold text-foreground focus:outline-none"
            >
              <option value="">{t('catalog.anyTime')}</option>
              <option value="7">{t('catalog.within7Days')}</option>
              <option value="10">{t('catalog.within10Days')}</option>
              <option value="14">{t('catalog.within14Days')}</option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
          <span>{t('catalog.showingCount', { count: pagination?.total ?? products.length })}</span>
          {hasFilters ? (
            <Button type="button" variant="ghost" size="sm" onClick={resetAllFilters}>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {t('catalog.clearFilters')}
            </Button>
          ) : null}
        </div>
      </section>

      {/* Product Grid */}
      {productsQuery.isLoading ? (
        <CardGridSkeleton count={3} />
      ) : productsQuery.isError ? (
        <ErrorBanner
          message={getApiErrorMessage(productsQuery.error)}
          onRetry={() => void productsQuery.refetch()}
        />
      ) : products.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <p className="text-base text-muted-foreground">{t('catalog.emptyState')}</p>
          <Button type="button" variant="outline" className="mt-4" onClick={resetAllFilters}>
            {t('catalog.clearFilters')}
          </Button>
        </div>
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} lang={activeLang} />
            ))}
          </div>

          {pagination && pagination.totalPages > 1 ? (
            <div className="flex items-center justify-center gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => updateParam('page', String(page - 1))}
              >
                Previous
              </Button>
              <span className="text-xs font-semibold text-muted-foreground">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page >= pagination.totalPages}
                onClick={() => updateParam('page', String(page + 1))}
              >
                Next
              </Button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
