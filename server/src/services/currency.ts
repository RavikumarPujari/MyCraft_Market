export type SupportedCurrency = 'INR' | 'USD' | 'EUR' | 'GBP' | 'AED' | 'JPY';

export const SUPPORTED_CURRENCIES: readonly SupportedCurrency[] = [
  'INR',
  'USD',
  'EUR',
  'GBP',
  'AED',
  'JPY',
] as const;

export interface ExchangeRatesSnapshot {
  base: 'INR';
  rates: Record<SupportedCurrency, number>;
  fetchedAt: number;
  expiresAt: number;
}

export interface ICurrencyService {
  getRates(): Promise<ExchangeRatesSnapshot>;
  convertMinor(amountMinor: number, from: SupportedCurrency, to: SupportedCurrency): Promise<number>;
}

const DAILY_CACHE_TTL_MS = 24 * 60 * 60 * 1000;

/**
 * Mock daily exchange-rate provider (INR base).
 * Minor units: INR (paise, 100), USD/EUR/GBP/AED (cents/fils, 100), JPY (yen, 1).
 */
export class MockCurrencyService implements ICurrencyService {
  private cache: ExchangeRatesSnapshot | null = null;

  private readonly mockRatesPerInr: Record<SupportedCurrency, number> = {
    INR: 1,
    USD: 0.0118,
    EUR: 0.0109,
    GBP: 0.0093,
    AED: 0.0433,
    JPY: 1.81,
  };

  async getRates(): Promise<ExchangeRatesSnapshot> {
    const now = Date.now();
    if (this.cache && now < this.cache.expiresAt) {
      return this.cache;
    }

    this.cache = {
      base: 'INR',
      rates: { ...this.mockRatesPerInr },
      fetchedAt: now,
      expiresAt: now + DAILY_CACHE_TTL_MS,
    };

    return this.cache;
  }

  async convertMinor(
    amountMinor: number,
    from: SupportedCurrency,
    to: SupportedCurrency,
  ): Promise<number> {
    if (from === to) return amountMinor;
    const { rates } = await this.getRates();

    const fromRate = rates[from];
    const toRate = rates[to];

    // Convert minor -> major in `from`, then to `to`, then to minor in `to`
    const fromMinorDivisor = from === 'JPY' ? 1 : 100;
    const toMinorMultiplier = to === 'JPY' ? 1 : 100;

    const amountMajorFrom = amountMinor / fromMinorDivisor;
    const amountInInr = amountMajorFrom / fromRate;
    const amountMajorTo = amountInInr * toRate;

    return Math.round(amountMajorTo * toMinorMultiplier);
  }
}

export const currencyService: ICurrencyService = new MockCurrencyService();
