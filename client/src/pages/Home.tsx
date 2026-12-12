import { useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Gift,
  HeartHandshake,
  Home as HomeIcon,
  Layers,
  Mic,
  Package,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { artisansApi, craftsApi, getApiErrorMessage, productsApi } from '@/api';
import { ArtisanCard } from '@/components/artisan/ArtisanCard';
import { CardGridSkeleton, ErrorBanner } from '@/components/layout/QueryState';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useCurrency } from '@/hooks/useCurrency';
import { isSupportedLang } from '@/lib/i18n';
import { resolveMediaUrl } from '@/lib/media';

export function Home() {
  const { t } = useTranslation();
  const { lang } = useParams<{ lang: string }>();
  const activeLang = isSupportedLang(lang) ? lang : 'en';
  const { format } = useCurrency();
  const carouselRef = useRef<HTMLDivElement>(null);

  const productsQuery = useQuery({
    queryKey: ['products', activeLang, 'featured'],
    queryFn: () => productsApi.list({ lang: activeLang, limit: 4 }),
  });

  const craftsQuery = useQuery({
    queryKey: ['crafts', activeLang],
    queryFn: () => craftsApi.list({ lang: activeLang }),
  });

  const artisansQuery = useQuery({
    queryKey: ['artisans', activeLang],
    queryFn: () => artisansApi.list({ lang: activeLang, limit: 8 }),
  });

  const featuredProduct = productsQuery.data?.data[0];
  const featuredArtisan = artisansQuery.data?.data[0];
  const crafts = craftsQuery.data ?? [];
  const artisans = artisansQuery.data?.data ?? [];

  const scrollCarousel = (direction: 'prev' | 'next') => {
    const el = carouselRef.current;
    if (!el) return;
    const offset = Math.max(300, Math.round(el.clientWidth * 0.8));
    el.scrollBy({
      left: direction === 'next' ? offset : -offset,
      behavior: 'smooth',
    });
  };

  const aiSteps = [
    {
      icon: Mic,
      title: t('home.aiStep1Title'),
      body: t('home.aiStep1Body'),
    },
    {
      icon: Sparkles,
      title: t('home.aiStep2Title'),
      body: t('home.aiStep2Body'),
    },
    {
      icon: ShieldCheck,
      title: t('home.aiStep3Title'),
      body: t('home.aiStep3Body'),
    },
  ];

  const giftingShortcuts = [
    {
      icon: HomeIcon,
      title: t('home.giftHousewarmingTitle'),
      body: t('home.giftHousewarmingBody'),
      to: `/${activeLang}/category`,
      tag: 'Under ₹2,500',
    },
    {
      icon: HeartHandshake,
      title: t('home.giftFestiveTitle'),
      body: t('home.giftFestiveBody'),
      to: `/${activeLang}/stories`,
      tag: 'Heirloom',
    },
    {
      icon: Package,
      title: t('home.giftCorporateTitle'),
      body: t('home.giftCorporateBody'),
      to: `/${activeLang}/bulk`,
      tag: 'MOQ & Custom',
    },
    {
      icon: Gift,
      title: t('home.giftCommissionTitle'),
      body: t('home.giftCommissionBody'),
      to: featuredArtisan
        ? `/${activeLang}/artisan/${featuredArtisan.slug}`
        : `/${activeLang}/bulk`,
      tag: 'Bespoke',
    },
  ];

  const featuredImg = featuredProduct
    ? resolveMediaUrl(
        (featuredProduct.media.find((m) => m.kind === 'ai_photo') ?? featuredProduct.media[0])
          ?.storageKey
      )
    : '';

  return (
    <div className="space-y-16 py-8 md:space-y-20 md:py-12">
      {/* 1. Story Hero */}
      <section className="container">
        <div className="grid items-center gap-8 overflow-hidden rounded-2xl border border-border bg-card p-6 md:grid-cols-12 md:p-10">
          <div className="space-y-5 md:col-span-7">
            <Badge variant="verified" className="gap-1.5">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {t('home.badge')}
            </Badge>

            <h1 className="font-serif text-3xl font-semibold leading-tight text-foreground sm:text-4xl lg:text-5xl">
              {t('home.heroTitle')}
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
              {t('home.heroSubtitle')}
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Button asChild size="lg">
                <Link to={`/${activeLang}/stories`}>
                  {t('home.ctaStories')}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="secondary" size="lg">
                <Link to={`/${activeLang}/category`}>{t('home.ctaCategory')}</Link>
              </Button>
            </div>
          </div>

          <div className="md:col-span-5">
            {productsQuery.isLoading ? (
              <div className="h-80 animate-pulse rounded-xl border border-border bg-background" />
            ) : productsQuery.isError ? (
              <ErrorBanner
                message={getApiErrorMessage(productsQuery.error)}
                onRetry={() => void productsQuery.refetch()}
              />
            ) : featuredProduct ? (
              <div className="overflow-hidden rounded-xl border border-border bg-background shadow-sm">
                <Link
                  to={`/${activeLang}/product/${featuredProduct.slug}`}
                  className="relative block aspect-[4/3] overflow-hidden bg-muted"
                >
                  <img
                    src={featuredImg}
                    alt={featuredProduct.title}
                    className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                  />
                  {featuredProduct.isGi ? (
                    <Badge variant="verified" className="absolute left-3 top-3">
                      {t('home.giRegistered')}
                    </Badge>
                  ) : null}
                </Link>
                <div className="space-y-2 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                    {t('home.featuredStoryLabel')} ·{' '}
                    {featuredProduct.artisan?.region?.state ?? 'India'}
                  </p>
                  <h2 className="font-serif text-xl font-semibold text-foreground">
                    <Link
                      to={`/${activeLang}/product/${featuredProduct.slug}`}
                      className="hover:text-primary"
                    >
                      {featuredProduct.title}
                    </Link>
                  </h2>
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {featuredProduct.story}
                  </p>
                  <div className="flex items-center justify-between border-t border-border pt-3 text-sm">
                    {featuredProduct.artisan ? (
                      <Link
                        to={`/${activeLang}/artisan/${featuredProduct.artisan.slug}`}
                        className="font-semibold text-foreground hover:text-primary hover:underline"
                      >
                        {featuredProduct.artisan.displayName} ·{' '}
                        {featuredProduct.artisan.generationsPracticed} gen
                      </Link>
                    ) : (
                      <span />
                    )}
                    <span className="font-bold text-foreground">
                      {format(featuredProduct.price.totalMinor)}
                    </span>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* 2. Craft Spotlight */}
      <section className="container space-y-6" aria-labelledby="craft-spotlight-heading">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              {t('home.spotlightEyebrow')}
            </p>
            <h2
              id="craft-spotlight-heading"
              className="font-serif text-2xl font-semibold text-foreground md:text-3xl"
            >
              {t('home.spotlightTitle')}
            </h2>
            <p className="max-w-2xl text-sm text-muted-foreground">{t('home.spotlightSubtitle')}</p>
          </div>
          <Button asChild variant="outline" size="sm" className="self-start sm:self-auto">
            <Link to={`/${activeLang}/stories`}>
              {t('home.spotlightViewAll')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>

        {craftsQuery.isLoading ? (
          <CardGridSkeleton count={4} columnsClass="grid gap-6 sm:grid-cols-2 lg:grid-cols-4" />
        ) : craftsQuery.isError ? (
          <ErrorBanner
            message={getApiErrorMessage(craftsQuery.error)}
            onRetry={() => void craftsQuery.refetch()}
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {crafts.map((craft) => (
              <Card
                key={craft.id}
                className="flex flex-col justify-between overflow-hidden bg-background"
              >
                <div>
                  <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                    <img
                      src={resolveMediaUrl(craft.heroImage)}
                      alt={craft.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                    />
                    <Badge
                      variant={craft.isGiTagged ? 'verified' : 'ochre'}
                      className="absolute left-3 top-3"
                    >
                      {craft.isGiTagged ? t('home.giRegistered') : t('home.heritageCraft')}
                    </Badge>
                  </div>
                  <CardHeader className="pb-2">
                    <p className="text-xs font-semibold text-primary">
                      {craft.region ? `${craft.region.cluster}, ${craft.region.state}` : 'India'}
                    </p>
                    <CardTitle className="text-lg">{craft.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="pb-4">
                    <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                      {craft.story}
                    </p>
                  </CardContent>
                </div>
                <CardFooter className="border-t border-border bg-card/50 py-3">
                  <Link
                    to={`/${activeLang}/category/${craft.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                  >
                    <span>{t('home.exploreCraft')}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* 3. 3-step "How AI protects the craft" strip */}
      <section
        className="border-y border-border bg-card py-12"
        aria-labelledby="ai-protects-heading"
      >
        <div className="container space-y-8">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              {t('home.aiStripEyebrow')}
            </p>
            <h2
              id="ai-protects-heading"
              className="font-serif text-2xl font-semibold text-foreground md:text-3xl"
            >
              {t('home.aiStripTitle')}
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {t('home.aiStripSubtitle')}
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {aiSteps.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.title}
                  className="flex flex-col gap-3 rounded-xl border border-border bg-background p-6"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-foreground">{step.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{step.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Shop by Karigar carousel */}
      <section
        className="container space-y-6"
        aria-labelledby="karigar-carousel-heading"
        aria-roledescription="carousel"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              {t('home.karigarEyebrow')}
            </p>
            <h2
              id="karigar-carousel-heading"
              className="font-serif text-2xl font-semibold text-foreground md:text-3xl"
            >
              {t('home.karigarTitle')}
            </h2>
            <p className="text-sm text-muted-foreground">{t('home.karigarSubtitle')}</p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={t('home.prevKarigar')}
              onClick={() => scrollCarousel('prev')}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={t('home.nextKarigar')}
              onClick={() => scrollCarousel('next')}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>

        {artisansQuery.isLoading ? (
          <CardGridSkeleton count={3} />
        ) : artisansQuery.isError ? (
          <ErrorBanner
            message={getApiErrorMessage(artisansQuery.error)}
            onRetry={() => void artisansQuery.refetch()}
          />
        ) : (
          <div
            ref={carouselRef}
            tabIndex={0}
            aria-label={t('home.karigarTitle')}
            className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-3"
          >
            {artisans.map((artisan) => (
              <div key={artisan.id} className="w-[85%] shrink-0 snap-start sm:w-[48%] lg:w-[32%]">
                <ArtisanCard artisan={artisan} lang={activeLang} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 5. Gifting shortcuts */}
      <section className="container space-y-6 pb-4" aria-labelledby="gifting-shortcuts-heading">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            {t('home.giftingEyebrow')}
          </p>
          <h2
            id="gifting-shortcuts-heading"
            className="font-serif text-2xl font-semibold text-foreground md:text-3xl"
          >
            {t('home.giftingTitle')}
          </h2>
          <p className="max-w-2xl text-sm text-muted-foreground">{t('home.giftingSubtitle')}</p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {giftingShortcuts.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                to={item.to}
                className="group flex flex-col justify-between rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/50 hover:bg-accent/50"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-md bg-background text-primary shadow-sm">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <Badge variant="outline">{item.tag}</Badge>
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-foreground">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{item.body}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-primary group-hover:underline">
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('home.exploreShortcut')}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
