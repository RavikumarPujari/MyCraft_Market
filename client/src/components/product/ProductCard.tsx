import { ArrowRight, Clock, Leaf, ShieldCheck, SlidersHorizontal, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useCurrency } from '@/hooks/useCurrency';
import { resolveMediaUrl } from '@/lib/media';
import type { Product, SupportedLang } from '@/types/domain';

interface ProductCardProps {
  product: Product;
  lang: SupportedLang;
}

export function ProductCard({ product, lang }: ProductCardProps) {
  const { t } = useTranslation();
  const { format } = useCurrency();

  const primaryMedia = product.media.find((m) => m.kind === 'ai_photo') ?? product.media[0];
  const imageUrl = resolveMediaUrl(primaryMedia?.url ?? primaryMedia?.storageKey);

  return (
    <Card className="flex h-full flex-col justify-between overflow-hidden bg-background transition-shadow hover:shadow-md">
      <div>
        <Link
          to={`/${lang}/product/${product.slug}`}
          className="relative block aspect-[4/3] overflow-hidden bg-muted"
        >
          <img
            src={imageUrl}
            alt={product.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
          />
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            {product.isGi ? (
              <Badge variant="verified" className="gap-1 shadow-sm">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                {t('home.giRegistered')}
              </Badge>
            ) : (
              <Badge variant="ochre" className="shadow-sm">
                {t('home.heritageCraft')}
              </Badge>
            )}
            <Badge variant="secondary" className="gap-1 shadow-sm">
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              {t('catalog.authenticBadge')}
            </Badge>
          </div>
        </Link>

        <CardHeader className="space-y-1.5 pb-2">
          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="truncate font-semibold text-primary">
              {product.craft?.name ?? 'Indian Craft'}
            </span>
            {product.artisan?.region ? (
              <span className="truncate">{product.artisan.region.state}</span>
            ) : null}
          </div>
          <CardTitle className="text-lg">
            <Link to={`/${lang}/product/${product.slug}`} className="hover:text-primary">
              {product.title}
            </Link>
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-3 pb-4">
          <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {product.story}
          </p>

          <div className="flex flex-wrap gap-1.5 text-[11px]">
            <span className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2.5 py-0.5 font-medium text-foreground">
              <Clock className="h-3 w-3 text-primary" aria-hidden="true" />
              {t('catalog.craftingDaysShort', { days: product.craftingDays })}
            </span>
            {product.ecoFriendly ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-verified/30 bg-verified/10 px-2.5 py-0.5 font-medium text-verified">
                <Leaf className="h-3 w-3" aria-hidden="true" />
                {t('catalog.ecoBadge')}
              </span>
            ) : null}
            {product.customizable ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2.5 py-0.5 font-medium text-foreground">
                <SlidersHorizontal className="h-3 w-3 text-primary" aria-hidden="true" />
                {t('catalog.customizableBadge')}
              </span>
            ) : null}
          </div>

          {product.artisan ? (
            <p className="text-xs text-muted-foreground">
              By{' '}
              <Link
                to={`/${lang}/artisan/${product.artisan.slug}`}
                className="font-semibold text-foreground hover:text-primary hover:underline"
              >
                {product.artisan.displayName}
              </Link>
            </p>
          ) : null}
        </CardContent>
      </div>

      <CardFooter className="flex items-center justify-between border-t border-border bg-card/50 py-3">
        <span className="text-base font-bold text-foreground">
          {format(product.price.totalMinor)}
        </span>
        <Link
          to={`/${lang}/product/${product.slug}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
        >
          <span>{t('catalog.viewPiece')}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </CardFooter>
    </Card>
  );
}
