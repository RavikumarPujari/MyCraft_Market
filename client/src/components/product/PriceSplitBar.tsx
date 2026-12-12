import { useTranslation } from 'react-i18next';
import { useCurrency } from '@/hooks/useCurrency';
import type { PriceSplit } from '@/types/domain';

interface PriceSplitBarProps {
  paise: number;
  split?: PriceSplit;
}

const DEFAULT_SPLIT: PriceSplit = {
  artisanPercent: 68,
  materialsPercent: 16,
  logisticsPercent: 8,
  platformPercent: 8,
};

export function PriceSplitBar({ paise, split = DEFAULT_SPLIT }: PriceSplitBarProps) {
  const { t } = useTranslation();
  const { format } = useCurrency();

  const segments = [
    {
      key: 'artisan',
      label: t('product.splitArtisan'),
      percent: split.artisanPercent,
      amountPaise: Math.round((paise * split.artisanPercent) / 100),
      colorClass: 'bg-primary',
      dotClass: 'bg-primary',
    },
    {
      key: 'materials',
      label: t('product.splitMaterials'),
      percent: split.materialsPercent,
      amountPaise: Math.round((paise * split.materialsPercent) / 100),
      colorClass: 'bg-verified',
      dotClass: 'bg-verified',
    },
    {
      key: 'logistics',
      label: t('product.splitLogistics'),
      percent: split.logisticsPercent,
      amountPaise: Math.round((paise * split.logisticsPercent) / 100),
      colorClass: 'bg-ochre',
      dotClass: 'bg-ochre',
    },
    {
      key: 'platform',
      label: t('product.splitPlatform'),
      percent: split.platformPercent,
      amountPaise: Math.round((paise * split.platformPercent) / 100),
      colorClass: 'bg-secondary',
      dotClass: 'bg-secondary',
    },
  ];

  return (
    <div className="space-y-3 rounded-xl border border-border bg-card p-5">
      <div>
        <h2 className="font-serif text-lg font-semibold text-foreground">
          {t('product.priceSplitTitle')}
        </h2>
        <p className="text-xs text-muted-foreground">{t('product.priceSplitSubtitle')}</p>
      </div>

      {/* Stacked Breakdown Bar */}
      <div
        className="flex h-4 w-full overflow-hidden rounded-full bg-muted"
        role="img"
        aria-label={segments.map((s) => `${s.label} ${s.percent}%`).join(', ')}
      >
        {segments.map((segment) => (
          <div
            key={segment.key}
            className={segment.colorClass}
            style={{ width: `${segment.percent}%` }}
            title={`${segment.label}: ${segment.percent}% (${format(segment.amountPaise)})`}
          />
        ))}
      </div>

      {/* Legend */}
      <dl className="grid gap-2.5 pt-1 sm:grid-cols-2">
        {segments.map((segment) => (
          <div
            key={segment.key}
            className="flex items-center justify-between gap-2 rounded-md bg-background px-3 py-2 text-xs"
          >
            <dt className="flex items-center gap-2 font-medium text-foreground">
              <span
                className={`h-2.5 w-2.5 shrink-0 rounded-full ${segment.dotClass}`}
                aria-hidden="true"
              />
              <span>{segment.label}</span>
            </dt>
            <dd className="font-semibold tabular-nums text-foreground">
              {segment.percent}% · {format(segment.amountPaise)}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
