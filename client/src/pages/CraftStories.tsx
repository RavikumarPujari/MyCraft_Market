import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, MapPin, RotateCcw, ShieldCheck, Tag } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { artisansApi, craftsApi, getApiErrorMessage, regionsApi } from '@/api';
import { CardGridSkeleton, ErrorBanner } from '@/components/layout/QueryState';
import { IndiaCraftMap } from '@/components/map/IndiaCraftMap';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { isSupportedLang } from '@/lib/i18n';
import { resolveMediaUrl } from '@/lib/media';
import { cn } from '@/lib/utils';

export function CraftStories() {
  const { t } = useTranslation();
  const { lang } = useParams<{ lang: string }>();
  const activeLang = isSupportedLang(lang) ? lang : 'en';
  const [searchParams, setSearchParams] = useSearchParams();

  const selectedRegion = searchParams.get('region') ?? 'all';
  const selectedTradition = searchParams.get('tradition') ?? 'all';
  const giOnly = searchParams.get('gi') === '1';

  const craftsQuery = useQuery({
    queryKey: ['crafts', activeLang, selectedRegion, giOnly],
    queryFn: () =>
      craftsApi.list({
        lang: activeLang,
        region: selectedRegion !== 'all' ? selectedRegion : undefined,
        gi: giOnly ? 'true' : undefined,
      }),
  });

  const allCraftsQuery = useQuery({
    queryKey: ['crafts', activeLang, 'all'],
    queryFn: () => craftsApi.list({ lang: activeLang }),
  });

  const regionsQuery = useQuery({
    queryKey: ['regions'],
    queryFn: () => regionsApi.list(),
  });

  const artisansQuery = useQuery({
    queryKey: ['artisans', activeLang],
    queryFn: () => artisansApi.list({ lang: activeLang, limit: 20 }),
  });

  const crafts = useMemo(() => craftsQuery.data ?? [], [craftsQuery.data]);
  const regions = useMemo(() => regionsQuery.data ?? [], [regionsQuery.data]);
  const artisans = useMemo(() => artisansQuery.data?.data ?? [], [artisansQuery.data]);

  const traditions = useMemo(() => {
    const source = allCraftsQuery.data ?? crafts;
    return Array.from(
      new Set(source.map((craft) => craft.traditionTag).filter((v): v is string => Boolean(v)))
    );
  }, [allCraftsQuery.data, crafts]);

  const filteredCrafts = useMemo(() => {
    if (selectedTradition === 'all') return crafts;
    return crafts.filter((craft) => craft.traditionTag === selectedTradition);
  }, [crafts, selectedTradition]);

  const updateFilter = (key: 'region' | 'tradition' | 'gi', value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    setSearchParams({}, { replace: true });
  };

  const hasActiveFilters = selectedRegion !== 'all' || selectedTradition !== 'all' || giOnly;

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
          {t('stories.eyebrow')}
        </p>
        <h1 className="font-serif text-3xl font-semibold text-foreground md:text-4xl">
          {t('stories.title')}
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">{t('stories.subtitle')}</p>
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
          selectedRegionId={selectedRegion === 'all' ? null : selectedRegion}
          onSelectRegion={(region) => updateFilter('region', region?.id ?? null)}
        />
      )}

      {/* Region and Tradition Filter Bar */}
      <section
        aria-label="Story filters"
        className="space-y-4 rounded-xl border border-border bg-card p-5"
      >
        <div className="space-y-2">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            {t('stories.regionFilterLabel')}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => updateFilter('region', 'all')}
              className={chipClass(selectedRegion === 'all')}
            >
              {t('stories.allRegions')}
            </button>
            {regions.map((region) => (
              <button
                key={region.id}
                type="button"
                onClick={() => updateFilter('region', region.id)}
                className={chipClass(
                  selectedRegion === region.id ||
                    selectedRegion.toLowerCase() === region.state.toLowerCase()
                )}
              >
                {region.cluster}, {region.state}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2 border-t border-border pt-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <Tag className="h-3.5 w-3.5" aria-hidden="true" />
            {t('stories.traditionFilterLabel')}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => updateFilter('tradition', 'all')}
              className={chipClass(selectedTradition === 'all')}
            >
              {t('stories.allTraditions')}
            </button>
            {traditions.map((tradition) => (
              <button
                key={tradition}
                type="button"
                onClick={() => updateFilter('tradition', tradition)}
                className={chipClass(selectedTradition === tradition)}
              >
                {tradition}
              </button>
            ))}
            <button
              type="button"
              onClick={() => updateFilter('gi', giOnly ? null : '1')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors',
                giOnly
                  ? 'border-verified bg-verified text-verified-foreground'
                  : 'border-border bg-background text-foreground hover:bg-accent'
              )}
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {t('stories.giOnly')}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
          <span>{t('stories.showingCount', { count: filteredCrafts.length })}</span>
          {hasActiveFilters ? (
            <Button type="button" variant="ghost" size="sm" onClick={resetFilters}>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {t('stories.clearFilters')}
            </Button>
          ) : null}
        </div>
      </section>

      {/* Craft Story Grid */}
      {craftsQuery.isLoading ? (
        <CardGridSkeleton count={4} columnsClass="grid gap-6 md:grid-cols-2" />
      ) : craftsQuery.isError ? (
        <ErrorBanner
          message={getApiErrorMessage(craftsQuery.error)}
          onRetry={() => void craftsQuery.refetch()}
        />
      ) : filteredCrafts.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <p className="text-base text-muted-foreground">{t('stories.emptyState')}</p>
          <Button type="button" variant="outline" className="mt-4" onClick={resetFilters}>
            {t('stories.clearFilters')}
          </Button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {filteredCrafts.map((craft) => {
            const matchingArtisans = artisans.filter(
              (a) => a.primaryCraftId === craft.id || a.primaryCraft?.slug === craft.slug
            );

            return (
              <Card
                key={craft.id}
                className="flex flex-col justify-between overflow-hidden bg-background"
              >
                <div>
                  <div className="relative aspect-[16/9] overflow-hidden bg-muted">
                    <img
                      src={resolveMediaUrl(craft.heroImage)}
                      alt={craft.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute left-3 top-3 flex flex-wrap gap-2">
                      {craft.isGiTagged ? (
                        <Badge variant="verified">
                          {t('home.giRegistered')}
                          {craft.giRegistryRef ? ` · ${craft.giRegistryRef}` : ''}
                        </Badge>
                      ) : (
                        <Badge variant="ochre">{t('home.heritageCraft')}</Badge>
                      )}
                    </div>
                  </div>

                  <CardHeader className="space-y-2 pb-3">
                    <div className="flex flex-wrap gap-2">
                      {craft.region ? (
                        <Badge variant="outline" className="gap-1">
                          <MapPin className="h-3 w-3" aria-hidden="true" />
                          {craft.region.cluster}, {craft.region.state}
                        </Badge>
                      ) : null}
                      {craft.traditionTag ? (
                        <Badge variant="outline" className="gap-1">
                          <Tag className="h-3 w-3" aria-hidden="true" />
                          {craft.traditionTag}
                        </Badge>
                      ) : null}
                    </div>
                    <CardTitle className="text-2xl">{craft.name}</CardTitle>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <p className="text-sm leading-relaxed text-muted-foreground">{craft.story}</p>

                    {matchingArtisans.length > 0 ? (
                      <div className="space-y-2 rounded-lg border border-border bg-card p-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                          {t('stories.meetArtisans')}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {matchingArtisans.map((artisan) => (
                            <Link
                              key={artisan.id}
                              to={`/${activeLang}/artisan/${artisan.slug}`}
                              className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-2.5 py-1 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                            >
                              <img
                                src={resolveMediaUrl(artisan.portraitKey)}
                                alt={artisan.displayName}
                                className="h-5 w-5 rounded-full object-cover"
                              />
                              <span>{artisan.displayName}</span>
                            </Link>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </CardContent>
                </div>

                <CardFooter className="flex items-center justify-between border-t border-border bg-card/50 py-3.5">
                  <Link
                    to={`/${activeLang}/category/${craft.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                  >
                    <span>{t('stories.browsePieces')}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  {matchingArtisans[0] ? (
                    <Button asChild variant="outline" size="sm">
                      <Link to={`/${activeLang}/artisan/${matchingArtisans[0].slug}`}>
                        {matchingArtisans[0].displayName}
                      </Link>
                    </Button>
                  ) : null}
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
