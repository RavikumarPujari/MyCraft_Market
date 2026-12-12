import { MapPin, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { INDIA_OUTLINE_GEOJSON } from '@/mocks/indiaGeoJson';
import type { Region } from '@/types/domain';

interface IndiaCraftMapProps {
  regions: Region[];
  selectedRegionId: string | null;
  onSelectRegion: (region: Region | null) => void;
  className?: string;
}

const LNG_MIN = 67.0;
const LNG_MAX = 98.5;
const LAT_MIN = 6.5;
const LAT_MAX = 36.8;
const SVG_WIDTH = 340;
const SVG_HEIGHT = 340;

/** Projects [longitude, latitude] GeoJSON coordinates into the SVG viewBox. */
function projectPoint([lng, lat]: [number, number]): [number, number] {
  const x = ((lng - LNG_MIN) / (LNG_MAX - LNG_MIN)) * SVG_WIDTH;
  const y = ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * SVG_HEIGHT;
  return [Number(x.toFixed(1)), Number(y.toFixed(1))];
}

const INDIA_PATH_D = (() => {
  const ring = INDIA_OUTLINE_GEOJSON.features[0]?.geometry.coordinates[0] ?? [];
  return ring
    .map((coord, idx) => {
      const [x, y] = projectPoint([coord[0], coord[1]]);
      return `${idx === 0 ? 'M' : 'L'}${x},${y}`;
    })
    .join(' ')
    .concat(' Z');
})();

function shortClusterLabel(cluster: string): string {
  return cluster.split(' ')[0] ?? cluster;
}

export function IndiaCraftMap({
  regions,
  selectedRegionId,
  onSelectRegion,
  className,
}: IndiaCraftMapProps) {
  const { t } = useTranslation();
  const activeRegion =
    regions.find(
      (r) =>
        r.id === selectedRegionId ||
        r.state.toLowerCase() === (selectedRegionId ?? '').toLowerCase() ||
        r.cluster.toLowerCase() === (selectedRegionId ?? '').toLowerCase()
    ) ?? null;

  return (
    <section
      aria-label={t('map.title')}
      className={cn('rounded-xl border border-border bg-card p-5', className)}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
            {t('map.offlineNote')}
          </p>
          <h2 className="font-serif text-xl font-semibold text-foreground">{t('map.title')}</h2>
          <p className="text-xs text-muted-foreground">{t('map.subtitle')}</p>
        </div>

        {activeRegion ? (
          <Button type="button" variant="outline" size="sm" onClick={() => onSelectRegion(null)}>
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            {t('map.allClusters')}
          </Button>
        ) : null}
      </div>

      <div className="mt-4 grid items-center gap-6 md:grid-cols-12">
        {/* Offline GeoJSON Vector Map */}
        <div className="relative mx-auto w-full max-w-[320px] rounded-xl border border-border bg-background p-3 md:col-span-6">
          <svg
            viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
            className="h-auto w-full"
            role="img"
            aria-label={t('map.title')}
          >
            <path
              d={INDIA_PATH_D}
              fill="hsl(var(--accent))"
              stroke="hsl(var(--border))"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>

          {/* Accessible HTML Pin Overlays aligned to exact GeoJSON projections */}
          {regions.map((region) => {
            const [x, y] = projectPoint(region.location.coordinates);
            const leftPct = (x / SVG_WIDTH) * 100;
            const topPct = (y / SVG_HEIGHT) * 100;
            const isSelected = activeRegion?.id === region.id;

            return (
              <button
                key={region.id}
                type="button"
                onClick={() => onSelectRegion(isSelected ? null : region)}
                style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                aria-pressed={isSelected}
                aria-label={`${region.cluster}, ${region.state}`}
                className={cn(
                  'group absolute -translate-x-1/2 -translate-y-1/2 rounded-full border px-2 py-1 text-[10px] font-bold shadow transition-transform focus-visible:z-20',
                  isSelected
                    ? 'z-20 scale-110 border-background bg-primary text-primary-foreground'
                    : 'z-10 border-border bg-background/95 text-foreground hover:z-20 hover:scale-105 hover:border-primary'
                )}
              >
                <span className="inline-flex items-center gap-1 whitespace-nowrap">
                  <span
                    className={cn(
                      'h-2 w-2 rounded-full',
                      isSelected ? 'bg-primary-foreground' : 'bg-primary'
                    )}
                    aria-hidden="true"
                  />
                  {shortClusterLabel(region.cluster)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Cluster List & Active Summary */}
        <div className="space-y-2.5 md:col-span-6">
          {regions.map((region) => {
            const isSelected = activeRegion?.id === region.id;
            return (
              <button
                key={region.id}
                type="button"
                onClick={() => onSelectRegion(isSelected ? null : region)}
                aria-pressed={isSelected}
                className={cn(
                  'flex w-full items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-colors',
                  isSelected
                    ? 'border-primary bg-background shadow-sm'
                    : 'border-border bg-background/60 hover:bg-background'
                )}
              >
                <div className="flex items-start gap-2.5">
                  <MapPin
                    className={cn(
                      'mt-0.5 h-4 w-4 shrink-0',
                      isSelected ? 'text-primary' : 'text-muted-foreground'
                    )}
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-semibold text-foreground">{region.cluster}</p>
                    <p className="text-xs text-muted-foreground">
                      {region.state}
                      {region.highlightCraft ? ` · ${region.highlightCraft}` : ''}
                    </p>
                  </div>
                </div>
                {region.craftCount ? (
                  <Badge variant={isSelected ? 'default' : 'outline'}>
                    {t('map.craftCount', { count: region.craftCount })}
                  </Badge>
                ) : (
                  <Badge variant={isSelected ? 'default' : 'outline'}>{region.state}</Badge>
                )}
              </button>
            );
          })}

          {activeRegion ? (
            <p className="pt-1 text-xs font-semibold text-primary">
              {t('map.selectedCluster', {
                name: activeRegion.cluster,
                state: activeRegion.state,
              })}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
