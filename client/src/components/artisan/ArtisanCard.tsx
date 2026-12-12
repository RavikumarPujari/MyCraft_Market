import { ArrowRight, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { VerifiedCounter } from '@/components/artisan/VerifiedCounter';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import type { Artisan, SupportedLang } from '@/types/domain';

interface ArtisanCardProps {
  artisan: Artisan;
  lang: SupportedLang;
}

export function ArtisanCard({ artisan, lang }: ArtisanCardProps) {
  const { t } = useTranslation();

  return (
    <Card className="flex h-full flex-col justify-between overflow-hidden bg-background transition-shadow hover:shadow-md">
      <div>
        <CardHeader className="flex-row items-center gap-3.5 space-y-0 pb-3">
          <img
            src={artisan.avatarUrl}
            alt={artisan.name}
            loading="lazy"
            className="h-14 w-14 shrink-0 rounded-full border border-border object-cover"
          />
          <div className="min-w-0">
            <h3 className="truncate font-serif text-lg font-semibold text-foreground">
              {artisan.name}
            </h3>
            <p className="truncate text-xs font-semibold text-primary">{artisan.craftName}</p>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {artisan.region}, {artisan.state}
              </span>
            </p>
          </div>
        </CardHeader>

        <CardContent className="space-y-3 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">
              {t('artisan.generationValue', { count: artisan.generation })} ·{' '}
              {t('artisan.yearsValue', { years: artisan.lineageYears })}
            </Badge>
          </div>
          <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
            {artisan.bio}
          </p>
        </CardContent>
      </div>

      <CardFooter className="flex items-center justify-between gap-2 border-t border-border bg-card/60 py-3">
        <VerifiedCounter count={artisan.verifiedPiecesCount} />
        <Link
          to={`/${lang}/artisan/${artisan.slug}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
        >
          <span>Profile</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </CardFooter>
    </Card>
  );
}
