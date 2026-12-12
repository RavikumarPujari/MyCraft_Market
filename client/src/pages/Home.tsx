import { useQuery } from '@tanstack/react-query';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { craftsApi, productsApi, regionsApi, USE_MOCK } from '@/api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useCurrency } from '@/hooks/useCurrency';
import { isSupportedLang } from '@/lib/i18n';

export function Home() {
  const { t } = useTranslation();
  const { lang } = useParams<{ lang: string }>();
  const activeLang = isSupportedLang(lang) ? lang : 'en';
  const { format } = useCurrency();

  const productsQuery = useQuery({
    queryKey: ['products', activeLang],
    queryFn: () => productsApi.list({ lang: activeLang }),
  });

  const craftsQuery = useQuery({
    queryKey: ['crafts', activeLang],
    queryFn: () => craftsApi.list(activeLang),
  });

  const regionsQuery = useQuery({
    queryKey: ['regions'],
    queryFn: () => regionsApi.list(),
  });

  const featuredProduct = productsQuery.data?.[0];

  return (
    <div className="container py-10 md:py-16">
      <section className="grid items-center gap-8 rounded-xl border border-border bg-card p-6 md:grid-cols-12 md:p-10">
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

        <div className="space-y-4 rounded-lg border border-border bg-background p-5 md:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
              <CheckCircle2 className="h-4 w-4 text-verified" aria-hidden="true" />
              {t('home.mockStatusTitle')}
            </span>
            <Badge variant={USE_MOCK ? 'ochre' : 'secondary'}>
              {USE_MOCK ? 'MOCK ON' : 'LIVE API'}
            </Badge>
          </div>

          <p className="text-xs leading-relaxed text-muted-foreground">
            {t('home.mockStatusBody')}
          </p>

          <dl className="grid grid-cols-3 gap-2 rounded-md bg-muted/60 p-3 text-center">
            <div>
              <dt className="text-[11px] text-muted-foreground">Crafts</dt>
              <dd className="text-lg font-bold text-foreground">
                {craftsQuery.data?.length ?? '—'}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-muted-foreground">Regions</dt>
              <dd className="text-lg font-bold text-foreground">
                {regionsQuery.data?.length ?? '—'}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-muted-foreground">Products</dt>
              <dd className="text-lg font-bold text-foreground">
                {productsQuery.data?.length ?? '—'}
              </dd>
            </div>
          </dl>

          {featuredProduct ? (
            <div className="rounded-md border border-border bg-card p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Sample Localized Record ({activeLang.toUpperCase()})
              </p>
              <p className="mt-1 font-serif text-base font-semibold text-foreground">
                {featuredProduct.title}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {featuredProduct.artisan.name} · {featuredProduct.region.name} ·{' '}
                <span className="font-semibold text-foreground">
                  {format(featuredProduct.price.paise)}
                </span>
              </p>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
