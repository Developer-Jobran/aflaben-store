import type { CurrencyCode, CurrencyConfig } from '../types';

export function getCurrency(currencies: CurrencyConfig[], code: CurrencyCode): CurrencyConfig {
  return currencies.find((c) => c.code === code) ?? currencies[0];
}

export function convertFromSAR(amountSAR: number, currency: CurrencyConfig): number {
  const raw = amountSAR * currency.ratePerSAR;
  const factor = Math.pow(10, currency.decimals);
  return Math.round(raw * factor) / factor;
}

export function convertToSAR(amountInCurrency: number, ratePerSAR: number): number {
  if (!ratePerSAR || ratePerSAR <= 0) return amountInCurrency;
  return Math.round((amountInCurrency / ratePerSAR) * 10000) / 10000;
}

export function formatMoney(
  amountInCurrency: number,
  currency: Pick<CurrencyConfig, 'symbol' | 'decimals'>
): string {
  const formatted = amountInCurrency.toLocaleString('en-US', {
    minimumFractionDigits: currency.decimals,
    maximumFractionDigits: currency.decimals,
  });
  return `${formatted} ${currency.symbol}`;
}

export function formatSARAs(
  amountSAR: number,
  currencies: CurrencyConfig[],
  targetCode: CurrencyCode
): string {
  const c = getCurrency(currencies, targetCode);
  return formatMoney(convertFromSAR(amountSAR, c), c);
}

export function formatSAR(amountSAR: number): string {
  return `${amountSAR.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} ر.س`;
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function formatArabicDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('ar-SA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function formatArabicDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('ar-SA', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function isDateInRange(dateStr: string, start: string, end: string): boolean {
  if (!start && !end) return true;
  if (start && dateStr < start) return false;
  if (end && dateStr > end) return false;
  return true;
}
