import { useEffect, useState, type FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { QrCode, Search, ShieldX } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import { getApiErrorMessage, productsApi, USE_MOCK, verifyApi } from '@/api';
import { CardGridSkeleton, ErrorBanner } from '@/components/layout/QueryState';
import { RawVsAiSlider } from '@/components/product/RawVsAiSlider';
import { PassportCard } from '@/components/verify/PassportCard';
import { ProvenanceTimeline } from '@/components/verify/ProvenanceTimeline';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useCurrency } from '@/hooks/useCurrency';
import { isSupportedLang } from '@/lib/i18n';
import { resolveMediaUrl } from '@/lib/media';

const SAMPLE_CODES = ['CM-CHN-2026-0142', 'CM-JAI-2026-0218', 'CM-KUT-2026-0096', 'SYEWHE3HW8'];

export function Verify() {
  const { t } = useTranslation();
  const { lang, code } = useParams<{ lang: string; code?: string }>();
  const activeLang = isSupportedLang(lang) ? lang : 'en';
  const navigate = useNavigate();
  const { format } = useCurrency();

  const [lookupInput, setLookupInput] = useState(code ?? '');

  useEffect(() => {
    setLookupInput(code ?? '');
  }, [code]);

  const trimmedCode = code?.trim() ?? '';

  const verifyQuery = useQuery({
    queryKey: ['verify', trimmedCode, activeLang],
    queryFn: () => verifyApi.verifyByCode(trimmedCode, activeLang),
    enabled: Boolean(trimmedCode),
  });

  const passport = verifyQuery.data ?? null;

  const productQuery = useQuery({
    queryKey: ['verify-product', passport?.product.slug, activeLang],
    queryFn: () =>
      passport?.product.slug
        ? productsApi.getBySlug(passport.product.slug, activeLang, 'INR')
        : Promise.resolve(null),
    enabled: Boolean(passport?.product.slug),
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = lookupInput.trim().toUpperCase();
    if (!cleaned) return;
    navigate(`/${activeLang}/verify/${encodeURIComponent(cleaned)}`);
  };

  const productMedia = productQuery.data?.media ?? [];
  const rawFromProduct = productMedia.find((m) => m.kind === 'raw_photo') ?? productMedia[0];
  const aiFromProduct =
    productMedia.find((m) => m.kind === 'ai_photo') ?? productMedia[1] ?? productMedia[0];

  const rawImage = passport?.rawImage
    ? resolveMediaUrl(passport.rawImage)
    : rawFromProduct
      ? resolveMediaUrl(rawFromProduct.url ?? rawFromProduct.storageKey)
      : null;

  const enhancedImage = passport?.enhancedImage
    ? resolveMediaUrl(passport.enhancedImage)
    : aiFromProduct
      ? resolveMediaUrl(aiFromProduct.url ?? aiFromProduct.storageKey)
      : null;

  return (
    <div className="container space-y-8 py-10 md:py-14">
      {/* Header & Manual Lookup Form (hidden on print) */}
      <header className="space-y-4 print:hidden">
        <div className="max-w-3xl space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            {t('verify.eyebrow')}
          </p>
          <h1 className="font-serif text-3xl font-semibold text-foreground md:text-4xl">
            {t('verify.title')}
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground">{t('verify.subtitle')}</p>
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
              placeholder={t('verify.lookupPlaceholder')}
              aria-label={t('verify.lookupPlaceholder')}
              className="h-11 w-full rounded-md border border-input bg-background pl-9 pr-3 font-mono text-sm uppercase text-foreground placeholder:font-sans placeholder:normal-case"
            />
          </div>
          <Button type="submit" size="lg" className="shrink-0">
            <QrCode className="h-4 w-4" aria-hidden="true" />
            {t('verify.lookupBtn')}
          </Button>
        </form>

        {USE_MOCK ? (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-muted-foreground">
              {t('verify.sampleCodesLabel')}
            </span>
            {SAMPLE_CODES.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => navigate(`/${activeLang}/verify/${sample}`)}
                className="rounded-full border border-border bg-background px-3 py-1 font-mono text-[11px] font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
              >
                {sample}
              </button>
            ))}
          </div>
        ) : null}
      </header>

      {/* States */}
      {!trimmedCode ? (
        <section className="rounded-2xl border border-border bg-card p-8 text-center print:hidden">
          <QrCode className="mx-auto h-10 w-10 text-primary" aria-hidden="true" />
          <h2 className="mt-3 font-serif text-2xl font-semibold text-foreground">
            {t('verify.emptyTitle')}
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-muted-foreground">
            {t('verify.emptyBody')}
          </p>
        </section>
      ) : verifyQuery.isLoading ? (
        <CardGridSkeleton count={2} columnsClass="grid gap-6" />
      ) : verifyQuery.isError ? (
        <ErrorBanner
          message={getApiErrorMessage(verifyQuery.error)}
          onRetry={() => void verifyQuery.refetch()}
        />
      ) : !passport ? (
        <section className="rounded-2xl border border-border bg-card p-8 text-center print:hidden">
          <ShieldX className="mx-auto h-10 w-10 text-destructive" aria-hidden="true" />
          <h2 className="mt-3 font-serif text-2xl font-semibold text-foreground">
            {t('verify.notFoundTitle')}
          </h2>
          <p className="mx-auto mt-1.5 max-w-lg text-sm text-muted-foreground">
            {t('verify.notFoundBody', { code: trimmedCode.toUpperCase() })}
          </p>
        </section>
      ) : (
        <div className="space-y-8">
          <PassportCard passport={passport} lang={activeLang} onPrint={() => window.print()} />

          <div className="grid gap-8 lg:grid-cols-12 print:hidden">
            {rawImage && enhancedImage ? (
              <section
                aria-labelledby="passport-photo-proof-heading"
                className="space-y-4 rounded-2xl border border-border bg-card p-6 lg:col-span-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2
                    id="passport-photo-proof-heading"
                    className="font-serif text-xl font-semibold text-foreground"
                  >
                    {t('verify.photoComparisonTitle')}
                  </h2>
                  {productQuery.data ? (
                    <Badge variant="outline">{format(productQuery.data.price.totalMinor)}</Badge>
                  ) : null}
                </div>
                <RawVsAiSlider
                  rawImage={rawImage}
                  enhancedImage={enhancedImage}
                  alt={passport.product.title}
                />
              </section>
            ) : null}

            <div className={rawImage && enhancedImage ? 'lg:col-span-6' : 'lg:col-span-12'}>
              <ProvenanceTimeline passport={passport} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
