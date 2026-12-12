import { useTranslation } from 'react-i18next';
import { useCurrency } from '@/hooks/useCurrency';
import type { ProductPrice } from '@/types/domain';

interface PriceSplitBarProps {
  price: ProductPrice;
}

export function PriceSplitBar({ price }: PriceSplitBarProps) {
  const { t } = useTranslation();
  const { format } = useCurrency();

  const total = Math.max(1, price.totalMinor);
  const artisanPct = Math.round((price.artisanPayoutMinor / total) * 100);
  const materialsPct = Math.round((price.materialsMinor / total) * 100);
  const packagingPct = Math.round((price.packagingMinor / total) * 100);
  const platformPct = Math.max(0, 100 - artisanPct - materialsPct - packagingPct);

  const segments = [
    {
      key: 'artisan',
      label: t('product.splitArtisan'),
      percent: artisanPct,
      amountMinor: price.artisanPayoutMinor,
      colorClass: 'bg-primary',
      dotClass: 'bg-primary',
    },
    {
      key: 'materials',
      label: t('product.splitMaterials'),
      percent: materialsPct,
      amountMinor: price.materialsMinor,
      colorClass: 'bg-verified',
      dotClass: 'bg-verified',
    },
    {
      key: 'logistics',
      label: t('product.splitLogistics'),
      percent: packagingPct,
      amountMinor: price.packagingMinor,
      colorClass: 'bg-ochre',
      dotClass: 'bg-ochre',
    },
    {
      key: 'platform',
      label: t('product.splitPlatform'),
      percent: platformPct,
      amountMinor: price.platformFeeMinor,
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
            title={`${segment.label}: ${segment.percent}% (${format(segment.amountMinor)})`}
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
              {segment.percent}% · {format(segment.amountMinor)}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
