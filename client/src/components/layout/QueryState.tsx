import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ErrorBannerProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorBanner({ message, onRetry }: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-5 sm:flex-row sm:items-center"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" aria-hidden="true" />
        <div className="space-y-0.5">
          <p className="text-sm font-semibold text-foreground">Unable to load data</p>
          <p className="text-xs text-muted-foreground">{message}</p>
        </div>
      </div>
      {onRetry ? (
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Retry
        </Button>
      ) : null}
    </div>
  );
}

interface CardGridSkeletonProps {
  count?: number;
  columnsClass?: string;
}

export function CardGridSkeleton({
  count = 3,
  columnsClass = 'grid gap-6 sm:grid-cols-2 lg:grid-cols-3',
}: CardGridSkeletonProps) {
  return (
    <div className={columnsClass} aria-busy="true" aria-label="Loading content">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="h-72 animate-pulse rounded-xl border border-border bg-card" />
      ))}
    </div>
  );
}
