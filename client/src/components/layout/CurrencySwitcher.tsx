import { IndianRupee } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useCurrency } from '@/hooks/useCurrency';

/**
 * Domestic-first currency switcher.
 * Multi-currency (USD/EUR/GBP) is deferred per roadmap; currently locked to INR.
 */
export function CurrencySwitcher() {
  const { t } = useTranslation();
  const { currency } = useCurrency();

  return (
    <div
      className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-semibold text-foreground"
      aria-label={`${t('switcher.currencyLabel')}: ${currency}`}
      title={t('switcher.inrOnlyNote')}
    >
      <IndianRupee className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
      <span>{currency}</span>
    </div>
  );
}
