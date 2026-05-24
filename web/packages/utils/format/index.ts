/**
 * COE formatting utilities.
 *
 * All functions are pure — no side-effects, no runtime dependencies.
 */

// ---------------------------------------------------------------------------
// Date
// ---------------------------------------------------------------------------

const DEFAULT_DATE_LOCALE = 'en-US';

const DATE_FORMAT_OPTIONS: Intl.DateTimeFormatOptions = {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
};

/**
 * Format a date (string, number, or Date) to a human-readable string.
 *
 * @example
 * ```ts
 * formatDate('2025-06-15')        // 'Jun 15, 2025'
 * formatDate(Date.now(), 'fr-FR') // '15 juin 2025'
 * ```
 */
export function formatDate(
  date: string | number | Date,
  locale: string = DEFAULT_DATE_LOCALE,
): string {
  const d = new Date(date);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleDateString(locale, DATE_FORMAT_OPTIONS);
}

// ---------------------------------------------------------------------------
// Currency
// ---------------------------------------------------------------------------

/**
 * Format a number as currency.
 *
 * @example
 * ```ts
 * formatCurrency(1250)         // '$1,250.00'
 * formatCurrency(99.5, 'EUR')  // '€99.50'
 * ```
 */
export function formatCurrency(
  amount: number,
  currency: string = 'USD',
  locale: string = DEFAULT_DATE_LOCALE,
): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

// ---------------------------------------------------------------------------
// Phone
// ---------------------------------------------------------------------------

/**
 * Format a phone number. Handles:
 * - 10-digit US numbers        → (555) 123-4567
 * - Numbers with +1 prefix    → +1 (555) 123-4567
 * - 7-digit numbers           → 123-4567
 * - Everything else is returned as-is after stripping non-digits
 *
 * @example
 * ```ts
 * formatPhone('5551234567')    // '(555) 123-4567'
 * formatPhone('+15551234567')  // '+1 (555) 123-4567'
 * ```
 */
export function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, '');

  // +1 prefix
  if (value.startsWith('+1') && digits.length === 11 && digits.startsWith('1')) {
    const area = digits.slice(1, 4);
    const mid = digits.slice(4, 7);
    const last = digits.slice(7, 11);
    return `+1 (${area}) ${mid}-${last}`;
  }

  // 10-digit US
  if (digits.length === 10) {
    const area = digits.slice(0, 3);
    const mid = digits.slice(3, 6);
    const last = digits.slice(6, 10);
    return `(${area}) ${mid}-${last}`;
  }

  // 7-digit fallback
  if (digits.length === 7) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 7)}`;
  }

  // Return as-is if we cannot format
  return value;
}

// ---------------------------------------------------------------------------
// Truncate
// ---------------------------------------------------------------------------

/**
 * Truncate text to `maxLength`, appending "..." when truncated.
 *
 * @example
 * ```ts
 * truncate('Hello world', 5) // 'Hello...'
 * truncate('Hi', 10)         // 'Hi'
 * ```
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}

// ---------------------------------------------------------------------------
// Capitalize
// ---------------------------------------------------------------------------

/**
 * Capitalize the first character of a string, lower-casing the rest.
 *
 * @example
 * ```ts
 * capitalize('hello')  // 'Hello'
 * capitalize('HELLO')  // 'Hello'
 * ```
 */
export function capitalize(text: string): string {
  if (!text) return text;
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}

// ---------------------------------------------------------------------------
// File size
// ---------------------------------------------------------------------------

const UNITS = ['B', 'KB', 'MB', 'GB'] as const;

/**
 * Format a byte count as a human-readable file size.
 *
 * @example
 * ```ts
 * formatFileSize(1024)        // '1.0 KB'
 * formatFileSize(1048576)     // '1.0 MB'
 * formatFileSize(5368709120)  // '5.0 GB'
 * ```
 */
export function formatFileSize(bytes: number, decimals: number = 1): string {
  if (bytes === 0) return '0 B';
  if (bytes < 0) return '';

  const factor = 1024;
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(factor)), UNITS.length - 1);
  const value = bytes / Math.pow(factor, i);

  return `${value.toFixed(decimals)} ${UNITS[i]}`;
}