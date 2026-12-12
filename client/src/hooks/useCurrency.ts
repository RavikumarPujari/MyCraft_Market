import { useCallback } from 'react';
import { usePrefsStore } from '@/store/prefs';
import type { CurrencyCode } from '@/types/domain';

/** Formats integer paise values in domestic INR using Indian numbering separators. */
export function formatPaise(paise: number, currency: CurrencyCode = 'INR'): string {
  const majorUnits = paise / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(majorUnits);
}

export function useCurrency() {
  const currency = usePrefsStore((state) => state.currency);
  const setCurrency = usePrefsStore((state) => state.setCurrency);

  const format = useCallback((paise: number) => formatPaise(paise, currency), [currency]);

  return { currency, setCurrency, format };
}
