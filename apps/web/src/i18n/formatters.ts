import type { LocaleCode } from './locales';

/**
 * Safely format numbers with runtime validation and resilient fallbacks.
 * Never throws TypeError on null/undefined values.
 */
export function formatNumber(
  value: unknown,
  locale: LocaleCode = 'mr',
  options?: Intl.NumberFormatOptions,
  fallback: string = 'Not available'
): string {
  if (value === null || value === undefined || value === '') return fallback;
  const num = typeof value === 'number' ? value : Number(value);
  if (isNaN(num) || !isFinite(num)) return fallback;
  try {
    return new Intl.NumberFormat(locale, options).format(num);
  } catch {
    return String(num);
  }
}

/**
 * Safely format currency values with strict validation.
 * Displays "Not available" rather than ₹0 if the amount is genuinely unavailable.
 */
export function formatCurrency(
  value: unknown,
  locale: LocaleCode = 'mr',
  currency: string = 'INR',
  fallback: string = 'Not available'
): string {
  if (value === null || value === undefined || value === '') return fallback;
  const num = typeof value === 'number' ? value : Number(value);
  if (isNaN(num) || !isFinite(num)) return fallback;
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(num);
  } catch {
    return `₹${Math.round(num).toLocaleString('en-IN')}`;
  }
}

/**
 * Safely format decimal values with fixed digits.
 * Safely handles null, undefined, NaN, and non-numeric values without throwing TypeError.
 */
export function formatDecimal(
  value: unknown,
  digits: number = 2,
  fallback: string = 'Not available'
): string {
  if (value === null || value === undefined || value === '') return fallback;
  const num = typeof value === 'number' ? value : Number(value);
  if (isNaN(num) || !isFinite(num)) return fallback;
  return num.toFixed(digits);
}

/**
 * Safely format percentages with runtime validation.
 */
export function formatPercent(
  value: unknown,
  locale: LocaleCode = 'mr',
  fallback: string = 'Not available'
): string {
  if (value === null || value === undefined || value === '') return fallback;
  const num = typeof value === 'number' ? value : Number(value);
  if (isNaN(num) || !isFinite(num)) return fallback;
  try {
    return new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 }).format(num);
  } catch {
    return `${(num * 100).toFixed(1)}%`;
  }
}

/**
 * Safely format dates without crashing.
 */
export function formatDate(
  value: Date | string | number | null | undefined,
  locale: LocaleCode = 'mr',
  fallback: string = 'Not available'
): string {
  if (!value) return fallback;
  try {
    const d = new Date(value);
    if (isNaN(d.getTime())) return fallback;
    return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(d);
  } catch {
    return fallback;
  }
}
