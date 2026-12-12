import { History, MapPin, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Artisan } from '@/types/domain';

interface LineageBlockProps {
  artisan: Artisan;
}

export function LineageBlock({ artisan }: LineageBlockProps) {
  const { t } = useTranslation();

  return (
    <div className="rounded-lg border border-border bg-background p-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {t('artisan.lineageLabel')}
      </p>
      <dl className="mt-3 grid gap-3 sm:grid-cols-3">
        <div className="flex items-start gap-2.5">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <dt className="text-xs text-muted-foreground">Craft Tradition</dt>
            <dd className="text-sm font-semibold text-foreground">
              {artisan.primaryCraft?.name ?? 'Traditional Craft'}
            </dd>
          </div>
        </div>
        <div className="flex items-start gap-2.5">
          <History className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <dt className="text-xs text-muted-foreground">Heritage Depth</dt>
            <dd className="text-sm font-semibold text-foreground">
              {t('artisan.generationValue', { count: artisan.generationsPracticed })} ·{' '}
              {artisan.tools.slice(0, 2).join(', ')}
            </dd>
          </div>
        </div>
        <div className="flex items-start gap-2.5">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <dt className="text-xs text-muted-foreground">Cluster</dt>
            <dd className="text-sm font-semibold text-foreground">
              {artisan.region ? `${artisan.region.cluster}, ${artisan.region.state}` : 'India'}
            </dd>
          </div>
        </div>
      </dl>
    </div>
  );
}
