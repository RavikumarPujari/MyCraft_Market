import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Clock, Leaf, RotateCcw, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { craftsApi, productsApi, regionsApi } from '@/api';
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

  const selectedRegionSlug = searchParams.get('region');
  const giOnly = searchParams.get('gi') === '1';
  const ecoOnly = searchParams.get('eco') === '1';
  const customizableOnly = searchParams.get('custom') === '1';
  const daysParam = searchParams.get('days');
  const maxCraftingDays = daysParam ? Number(daysParam) : undefined;

  const craftsQuery = useQuery({
    queryKey: ['crafts', activeLang],
    queryFn: () => craftsApi.list(activeLang),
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
      selectedRegionSlug ?? 'all',
      giOnly,
      ecoOnly,
      customizableOnly,
      maxCraftingDays ?? 'any',
    ],
    queryFn: () =>
      productsApi.list({
        lang: activeLang,
        craftSlug: slug,
        regionSlug: selectedRegionSlug ?? undefined,
        giOnly,
        ecoOnly,
        customizableOnly,
        maxCraftingDays,
      }),
  });

  const crafts = useMemo(() => craftsQuery.data ?? [], [craftsQuery.data]);
  const regions = useMemo(() => regionsQuery.data ?? [], [regionsQuery.data]);
  const products = useMemo(() => productsQuery.data ?? [], [productsQuery.data]);

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (!value) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const handleCraftSelect = (craftSlug: string | null) => {
    const query = searchParams.toString();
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
    slug || selectedRegionSlug || giOnly || ecoOnly || customizableOnly || maxCraftingDays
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
      <IndiaCraftMap
        regions={regions}
        selectedRegionSlug={selectedRegionSlug}
        onSelectRegion={(region) => updateParam('region', region?.slug ?? null)}
      />

      {/* Category & Attribute Filter Controls */}
      <section
        aria-label="Catalog filters"
        className="space-y-4 rounded-xl border border-border bg-card p-5"
      >
        {/* Craft Category Pills */}
        <div className="flex flex-wrap gap-2">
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
          <span>{t('catalog.showingCount', { count: products.length })}</span>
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
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((idx) => (
            <div key={idx} className="h-80 animate-pulse rounded-xl border border-border bg-card" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <p className="text-base text-muted-foreground">{t('catalog.emptyState')}</p>
          <Button type="button" variant="outline" className="mt-4" onClick={resetAllFilters}>
            {t('catalog.clearFilters')}
          </Button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} lang={activeLang} />
          ))}
        </div>
      )}
    </div>
  );
}
