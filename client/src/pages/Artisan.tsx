import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Briefcase, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { artisansApi, getApiErrorMessage } from '@/api';
import { LineageBlock } from '@/components/artisan/LineageBlock';
import { VerifiedCounter } from '@/components/artisan/VerifiedCounter';
import { ErrorBanner } from '@/components/layout/QueryState';
import { ProductCard } from '@/components/product/ProductCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { isSupportedLang } from '@/lib/i18n';
import { resolveMediaUrl } from '@/lib/media';

export function Artisan() {
  const { t } = useTranslation();
  const { lang, id } = useParams<{ lang: string; id: string }>();
  const activeLang = isSupportedLang(lang) ? lang : 'en';

  const artisanQuery = useQuery({
    queryKey: ['artisan', id, activeLang],
    queryFn: () => (id ? artisansApi.getBySlug(id, activeLang, 'INR') : Promise.resolve(null)),
    enabled: Boolean(id),
  });

  if (artisanQuery.isLoading) {
    return (
      <div className="container py-14">
        <div className="h-56 animate-pulse rounded-xl border border-border bg-card" />
      </div>
    );
  }

  if (artisanQuery.isError) {
    return (
      <div className="container space-y-4 py-14">
        <ErrorBanner
          message={getApiErrorMessage(artisanQuery.error)}
          onRetry={() => void artisanQuery.refetch()}
        />
        <Button asChild variant="outline">
          <Link to={`/${activeLang}/stories`}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {t('artisan.backToStories')}
          </Link>
        </Button>
      </div>
    );
  }

  const artisan = artisanQuery.data;

  if (!artisan) {
    return (
      <section className="container py-14">
        <div className="max-w-xl space-y-4 rounded-xl border border-border bg-card p-6 md:p-8">
          <h1 className="font-serif text-3xl font-semibold text-foreground">
            {t('artisan.notFoundTitle')}
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {t('artisan.notFoundBody')}
          </p>
          <Button asChild variant="outline">
            <Link to={`/${activeLang}/stories`}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {t('artisan.backToStories')}
            </Link>
          </Button>
        </div>
      </section>
    );
  }

  const craftName = artisan.primaryCraft?.name ?? 'Traditional Craft';
  const workshopPieces = artisan.products ?? [];
  const portraitUrl = resolveMediaUrl(artisan.portraitKey);
  const galleryImages =
    artisan.workshopImages && artisan.workshopImages.length > 0
      ? artisan.workshopImages
      : [portraitUrl];

  const commissionUrl = `/${activeLang}/bulk?artisan=${encodeURIComponent(
    artisan.slug
  )}&artisanName=${encodeURIComponent(artisan.displayName)}&craft=${encodeURIComponent(craftName)}`;

  return (
    <div className="container space-y-12 py-10 md:py-14">
      <div>
        <Link
          to={`/${activeLang}/stories`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t('artisan.backToStories')}</span>
        </Link>
      </div>

      {/* Artisan Hero & Bio */}
      <section className="grid gap-8 rounded-2xl border border-border bg-card p-6 md:grid-cols-12 md:p-8">
        <div className="space-y-6 md:col-span-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <img
              src={portraitUrl}
              alt={artisan.displayName}
              className="h-24 w-24 shrink-0 rounded-full border-2 border-border object-cover shadow-sm"
            />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="verified">{craftName}</Badge>
                {artisan.region ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    {artisan.region.cluster}, {artisan.region.state}
                  </span>
                ) : null}
              </div>
              <h1 className="font-serif text-3xl font-semibold text-foreground md:text-4xl">
                {artisan.displayName}
              </h1>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="font-serif text-xl font-semibold text-foreground">
              {t('artisan.bioHeading')}
            </h2>
            <p className="text-base leading-relaxed text-muted-foreground">{artisan.bio}</p>
          </div>

          <LineageBlock artisan={artisan} />
        </div>

        <aside className="flex flex-col justify-between gap-5 rounded-xl border border-border bg-background p-5 md:col-span-4">
          <div className="space-y-4">
            <VerifiedCounter count={artisan.stats.verifiedOutput} variant="detailed" />

            <div className="rounded-lg bg-muted/60 p-4 text-sm text-muted-foreground">
              <p className="font-semibold text-foreground">Direct Workshop Commissions</p>
              <p className="mt-1 text-xs leading-relaxed">
                {t('artisan.commissionNote', { name: artisan.displayName })}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <Button asChild size="lg" className="w-full">
              <Link to={commissionUrl}>
                <Briefcase className="h-4 w-4" aria-hidden="true" />
                {t('artisan.commissionBtn')}
              </Link>
            </Button>
          </div>
        </aside>
      </section>

      {/* Workshop Gallery */}
      <section className="space-y-5" aria-labelledby="workshop-gallery-heading">
        <h2
          id="workshop-gallery-heading"
          className="font-serif text-2xl font-semibold text-foreground md:text-3xl"
        >
          {t('artisan.galleryHeading')}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {galleryImages.map((imageUrl, idx) => (
            <figure
              key={`${imageUrl}-${idx}`}
              className="overflow-hidden rounded-xl border border-border bg-card"
            >
              <div className="aspect-[4/3] overflow-hidden bg-muted">
                <img
                  src={resolveMediaUrl(imageUrl)}
                  alt={t('artisan.galleryCaption', {
                    craft: craftName,
                    index: idx + 1,
                  })}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="px-4 py-2.5 text-xs text-muted-foreground">
                {t('artisan.galleryCaption', {
                  craft: craftName,
                  index: idx + 1,
                })}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Pieces by this Artisan */}
      {workshopPieces.length > 0 ? (
        <section className="space-y-5" aria-labelledby="workshop-pieces-heading">
          <h2
            id="workshop-pieces-heading"
            className="font-serif text-2xl font-semibold text-foreground md:text-3xl"
          >
            {t('artisan.piecesHeading')}
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {workshopPieces.map((product) => (
              <ProductCard key={product.id} product={product} lang={activeLang} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
