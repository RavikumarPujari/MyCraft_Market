import { ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

interface VerifiedCounterProps {
  count: number;
  variant?: 'compact' | 'detailed';
  className?: string;
}

export function VerifiedCounter({ count, variant = 'compact', className }: VerifiedCounterProps) {
  const { t } = useTranslation();

  if (variant === 'detailed') {
    return (
      <div
        className={cn(
          'flex items-start gap-3 rounded-lg border border-verified/30 bg-background p-4',
          className
        )}
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-verified text-verified-foreground">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <p className="text-2xl font-bold leading-none text-foreground">{count}</p>
          <p className="mt-1 text-sm font-semibold text-foreground">{t('artisan.verifiedLabel')}</p>
          <p className="text-xs text-muted-foreground">{t('artisan.verifiedSubtext')}</p>
        </div>
      </div>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-xs font-semibold text-verified',
        className
      )}
    >
      <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>
        {count} {t('artisan.verifiedLabel')}
      </span>
    </span>
  );
}
