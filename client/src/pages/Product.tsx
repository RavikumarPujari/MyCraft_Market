import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Check,
  Clock,
  Languages,
  Leaf,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { productsApi } from '@/api';
import { PriceSplitBar } from '@/components/product/PriceSplitBar';
import { RawVsAiSlider } from '@/components/product/RawVsAiSlider';
import { VoiceNotePlayer } from '@/components/product/VoiceNotePlayer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useCurrency } from '@/hooks/useCurrency';
import { isSupportedLang } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { useCartStore } from '@/store/cart';

export function Product() {
  const { t } = useTranslation();
  const { lang, slug } = useParams<{ lang: string; slug: string }>();
  const activeLang = isSupportedLang(lang) ? lang : 'en';
  const { format } = useCurrency();
  const addItem = useCartStore((state) => state.addItem);

  const [mediaMode, setMediaMode] = useState<'compare' | 'gallery'>('compare');
  const [selectedGalleryIdx, setSelectedGalleryIdx] = useState(0);
  const [showAltStory, setShowAltStory] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const productQuery = useQuery({
    queryKey: ['product', slug, activeLang],
    queryFn: () => (slug ? productsApi.getBySlug(slug, activeLang) : Promise.resolve(null)),
    enabled: Boolean(slug),
  });

  if (productQuery.isLoading) {
    return (
      <div className="container py-14">
        <div className="h-96 animate-pulse rounded-2xl border border-border bg-card" />
      </div>
    );
  }

  const product = productQuery.data;

  if (!product) {
    return (
      <section className="container py-14">
        <div className="max-w-xl space-y-4 rounded-xl border border-border bg-card p-6 md:p-8">
          <h1 className="font-serif text-3xl font-semibold text-foreground">
            {t('product.notFoundTitle')}
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {t('product.notFoundBody')}
          </p>
          <Button asChild variant="outline">
            <Link to={`/${activeLang}/category`}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {t('product.backToCatalog')}
            </Link>
          </Button>
        </div>
      </section>
    );
  }

  const gallery =
    product.images.gallery.length > 0 ? product.images.gallery : [product.images.enhanced];
  const activeGalleryImg = gallery[selectedGalleryIdx] ?? gallery[0];

  const isHiActive = activeLang === 'hi';
  const primaryStory = product.story;
  const secondaryStory = isHiActive ? product.translations.en.story : product.translations.hi.story;
  const secondaryLabel = isHiActive
    ? t('product.storyToggleEnglish')
    : t('product.storyToggleOriginal');

  const handleAddToCart = () => {
    addItem(product, 1);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 2500);
  };

  return (
    <div className="container space-y-10 py-10 md:py-14">
      <div>
        <Link
          to={`/${activeLang}/category`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t('product.backToCatalog')}</span>
        </Link>
      </div>

      <div className="grid gap-10 lg:grid-cols-12">
        {/* Left Column: Gallery / Raw vs AI Slider + Voice Note */}
        <div className="space-y-6 lg:col-span-7">
          <div className="space-y-4 rounded-2xl border border-border bg-card p-4 md:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-lg border border-border bg-background p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setMediaMode('compare')}
                  className={cn(
                    'rounded-md px-3 py-1.5 font-semibold transition-colors',
                    mediaMode === 'compare'
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {t('product.compareTab')}
                </button>
                <button
                  type="button"
                  onClick={() => setMediaMode('gallery')}
                  className={cn(
                    'rounded-md px-3 py-1.5 font-semibold transition-colors',
                    mediaMode === 'gallery'
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {t('product.galleryTab')} ({gallery.length})
                </button>
              </div>
            </div>

            {mediaMode === 'compare' ? (
              <RawVsAiSlider
                rawImage={product.images.raw}
                enhancedImage={product.images.enhanced}
                alt={product.title}
              />
            ) : (
              <div className="space-y-3">
                <div className="aspect-[4/3] overflow-hidden rounded-xl border border-border bg-muted">
                  <img
                    src={activeGalleryImg}
                    alt={product.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                {gallery.length > 1 ? (
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {gallery.map((imgUrl, idx) => (
                      <button
                        key={`${imgUrl}-${idx}`}
                        type="button"
                        onClick={() => setSelectedGalleryIdx(idx)}
                        aria-label={`View photo ${idx + 1}`}
                        className={cn(
                          'h-16 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-opacity',
                          selectedGalleryIdx === idx
                            ? 'border-primary opacity-100'
                            : 'border-border opacity-70 hover:opacity-100'
                        )}
                      >
                        <img src={imgUrl} alt="" className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            )}
          </div>

          {product.voiceNote ? (
            <VoiceNotePlayer voiceNote={product.voiceNote} artisanName={product.artisan.name} />
          ) : null}
        </div>

        {/* Right Column: Story, Price Split, Care & Passport */}
        <div className="space-y-6 lg:col-span-5">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {product.isGi ? (
                <Badge variant="verified" className="gap-1">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  {t('home.giRegistered')}
                </Badge>
              ) : (
                <Badge variant="ochre">{t('home.heritageCraft')}</Badge>
              )}
              <Badge variant="outline" className="gap-1">
                <MapPin className="h-3 w-3" aria-hidden="true" />
                {product.region.name}, {product.region.state}
              </Badge>
            </div>

            <h1 className="font-serif text-3xl font-semibold leading-tight text-foreground">
              {product.title}
            </h1>

            <p className="text-2xl font-bold text-foreground">{format(product.price.paise)}</p>

            {/* Story + Bilingual Toggle */}
            <div className="space-y-2.5 rounded-xl border border-border bg-card p-4">
              <p className="text-sm leading-relaxed text-foreground">{primaryStory}</p>
              {showAltStory ? (
                <p className="border-t border-border pt-2.5 text-sm leading-relaxed text-muted-foreground">
                  {secondaryStory}
                </p>
              ) : null}
              <button
                type="button"
                onClick={() => setShowAltStory((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
              >
                <Languages className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{secondaryLabel}</span>
              </button>
            </div>

            {/* Craft Attributes */}
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 font-medium">
                <Clock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                {t('catalog.craftingDaysShort', { days: product.craftingDays })}
              </span>
              {product.ecoFriendly ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-verified/30 bg-verified/10 px-3 py-1 font-medium text-verified">
                  <Leaf className="h-3.5 w-3.5" aria-hidden="true" />
                  {t('catalog.ecoBadge')}
                </span>
              ) : null}
              {product.customizable ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 font-medium">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  {t('catalog.customizableBadge')}
                </span>
              ) : null}
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-3 pt-1">
              <Button type="button" size="lg" className="flex-1" onClick={handleAddToCart}>
                {justAdded ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    {t('product.addedToCart')}
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    {t('product.addToCart')}
                  </>
                )}
              </Button>
              {justAdded ? (
                <Button asChild variant="outline" size="lg">
                  <Link to={`/${activeLang}/cart`}>{t('product.viewCart')}</Link>
                </Button>
              ) : null}
              <Button asChild variant="secondary" size="lg" className="w-full sm:w-auto">
                <Link
                  to={`/${activeLang}/bulk?artisan=${encodeURIComponent(
                    product.artisan.slug
                  )}&artisanName=${encodeURIComponent(
                    product.artisan.name
                  )}&craft=${encodeURIComponent(product.craft.name)}`}
                >
                  <Briefcase className="h-4 w-4" aria-hidden="true" />
                  {t('product.commissionSimilar')}
                </Link>
              </Button>
            </div>
          </div>

          {/* Price Split Bar */}
          <PriceSplitBar paise={product.price.paise} split={product.priceSplit} />

          {/* Care & Handmade Imperfection Note */}
          <div className="space-y-2.5 rounded-xl border border-border bg-card p-5">
            <h2 className="font-serif text-lg font-semibold text-foreground">
              {t('product.careTitle')}
            </h2>
            {product.careNote ? (
              <p className="text-sm leading-relaxed text-muted-foreground">{product.careNote}</p>
            ) : null}
            {product.imperfectionNote ? (
              <div className="rounded-lg border border-border bg-background p-3 text-xs leading-relaxed text-muted-foreground">
                <span className="font-semibold text-foreground">
                  {t('product.imperfectionLabel')}:{' '}
                </span>
                {product.imperfectionNote}
              </div>
            ) : null}
          </div>

          {/* Provenance & Digital Craft Passport Link */}
          <div className="flex flex-col justify-between gap-4 rounded-xl border border-verified/30 bg-background p-5 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-verified">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                {t('product.passportTitle')}
              </p>
              <p className="text-xs text-muted-foreground">{t('product.passportBody')}</p>
            </div>
            <Button asChild variant="verified" size="sm" className="shrink-0">
              <Link to={`/${activeLang}/verify/${product.passportCode}`}>
                <span>{t('product.verifyLink', { code: product.passportCode })}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          {/* Artisan Attribution */}
          <Link
            to={`/${activeLang}/artisan/${product.artisan.slug}`}
            className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/50"
          >
            <div className="flex items-center gap-3">
              <img
                src={product.artisan.avatarUrl}
                alt={product.artisan.name}
                className="h-12 w-12 rounded-full border border-border object-cover"
              />
              <div>
                <p className="font-serif text-base font-semibold text-foreground">
                  {product.artisan.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {product.artisan.cluster} · {product.artisan.lineageYears}+ yrs
                </p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-primary" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
