import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, Briefcase, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { artisansApi, productsApi } from '@/api';
import { LineageBlock } from '@/components/artisan/LineageBlock';
import { VerifiedCounter } from '@/components/artisan/VerifiedCounter';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useCurrency } from '@/hooks/useCurrency';
import { isSupportedLang } from '@/lib/i18n';

export function Artisan() {
  const { t } = useTranslation();
  const { lang, id } = useParams<{ lang: string; id: string }>();
  const activeLang = isSupportedLang(lang) ? lang : 'en';
  const { format } = useCurrency();

  const artisanQuery = useQuery({
    queryKey: ['artisan', id, activeLang],
    queryFn: () => (id ? artisansApi.getById(id, activeLang) : Promise.resolve(null)),
    enabled: Boolean(id),
  });

  const productsQuery = useQuery({
    queryKey: ['products', activeLang],
    queryFn: () => productsApi.list({ lang: activeLang }),
  });

  if (artisanQuery.isLoading) {
    return (
      <div className="container py-14">
        <div className="h-48 animate-pulse rounded-xl border border-border bg-card" />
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

  const workshopPieces = (productsQuery.data ?? []).filter(
    (product) => product.artisan.id === artisan.id
  );

  const commissionUrl = `/${activeLang}/bulk?artisan=${encodeURIComponent(
    artisan.slug
  )}&artisanName=${encodeURIComponent(artisan.name)}&craft=${encodeURIComponent(
    artisan.craftName
  )}`;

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
              src={artisan.avatarUrl}
              alt={artisan.name}
              className="h-24 w-24 shrink-0 rounded-full border-2 border-border object-cover shadow-sm"
            />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="verified">{artisan.craftName}</Badge>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {artisan.region}, {artisan.state}
                </span>
              </div>
              <h1 className="font-serif text-3xl font-semibold text-foreground md:text-4xl">
                {artisan.name}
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
            <VerifiedCounter count={artisan.verifiedPiecesCount} variant="detailed" />

            <div className="rounded-lg bg-muted/60 p-4 text-sm text-muted-foreground">
              <p className="font-semibold text-foreground">Direct Workshop Commissions</p>
              <p className="mt-1 text-xs leading-relaxed">
                {t('artisan.commissionNote', { name: artisan.name })}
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
          {artisan.workshopImages.map((imageUrl, idx) => (
            <figure
              key={`${imageUrl}-${idx}`}
              className="overflow-hidden rounded-xl border border-border bg-card"
            >
              <div className="aspect-[4/3] overflow-hidden bg-muted">
                <img
                  src={imageUrl}
                  alt={t('artisan.galleryCaption', {
                    craft: artisan.craftName,
                    index: idx + 1,
                  })}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="px-4 py-2.5 text-xs text-muted-foreground">
                {t('artisan.galleryCaption', {
                  craft: artisan.craftName,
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
              <Card
                key={product.id}
                className="flex flex-col justify-between overflow-hidden bg-background"
              >
                <div>
                  <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                    <img
                      src={product.images.enhanced}
                      alt={product.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    {product.isGi ? (
                      <Badge variant="verified" className="absolute left-3 top-3">
                        {t('home.giRegistered')}
                      </Badge>
                    ) : null}
                  </div>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">{product.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="line-clamp-2 text-sm text-muted-foreground">{product.story}</p>
                  </CardContent>
                </div>
                <CardFooter className="flex items-center justify-between border-t border-border bg-card/50 py-3">
                  <span className="font-bold text-foreground">{format(product.price.paise)}</span>
                  <Link
                    to={`/${activeLang}/product/${product.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    <span>View Piece</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
