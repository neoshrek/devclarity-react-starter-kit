/**
 * devclarity.dev — Utility Functions
 * Decisions covered:
 *   #27 Consistent date/time format
 *   #31 Consistent number formatting
 */

// Re-export cn so consumers can import everything from one place:
// import { formatDate, validators, cn } from './utils'
export { cn } from './cn.js';

/* ============================================================
   DATE / TIME — Decision #27
   One place for all date formatting. Use these everywhere.
   Never call new Date().toLocaleDateString() ad-hoc.
   ============================================================ */

const DEFAULT_LOCALE = typeof navigator !== 'undefined' ? navigator.language : 'en-CA';

/**
 * Format a date for display.
 * @param {Date|string|number} date
 * @param {'short'|'medium'|'long'|'relative'} style
 * @param {string} locale
 */
export function formatDate(date, style = 'medium', locale = DEFAULT_LOCALE) {
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d)) return '—';

  if (style === 'relative') {
    const diffMs  = Date.now() - d.getTime();
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHr  = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHr  / 24);

    if (diffSec < 60)  return 'just now';
    if (diffMin < 60)  return `${diffMin} minute${diffMin !== 1 ? 's' : ''} ago`;
    if (diffHr  < 24)  return `${diffHr} hour${diffHr !== 1 ? 's' : ''} ago`;
    if (diffDay < 7)   return `${diffDay} day${diffDay !== 1 ? 's' : ''} ago`;
    if (diffDay < 30)  return `${Math.floor(diffDay / 7)} week${Math.floor(diffDay / 7) !== 1 ? 's' : ''} ago`;
    if (diffDay < 365) return `${Math.floor(diffDay / 30)} month${Math.floor(diffDay / 30) !== 1 ? 's' : ''} ago`;
    return `${Math.floor(diffDay / 365)} year${Math.floor(diffDay / 365) !== 1 ? 's' : ''} ago`;
  }

  const formats = {
    short:  { month: '2-digit', day: '2-digit', year: '2-digit' },
    medium: { month: 'short',   day: 'numeric', year: 'numeric' },
    long:   { month: 'long',    day: 'numeric', year: 'numeric', weekday: 'long' },
  };

  return new Intl.DateTimeFormat(locale, formats[style] || formats.medium).format(d);
}

/**
 * Format a datetime for display.
 */
export function formatDateTime(date, locale = DEFAULT_LOCALE) {
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d)) return '—';
  return new Intl.DateTimeFormat(locale, {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit',
  }).format(d);
}


/* ============================================================
   NUMBER / CURRENCY — Decision #31
   Use these everywhere. Never format ad-hoc inline.
   ============================================================ */

/**
 * Format a number with locale-aware thousands separators.
 */
export function formatNumber(value, decimals = 0, locale = DEFAULT_LOCALE) {
  if (value === null || value === undefined || isNaN(value)) return '—';
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/**
 * Format a currency value.
 * @param {number} value
 * @param {'CAD'|'USD'|'GBP'|string} currency
 */
export function formatCurrency(value, currency = 'CAD', locale = DEFAULT_LOCALE) {
  if (value === null || value === undefined || isNaN(value)) return '—';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/**
 * Format a percentage.
 */
export function formatPercent(value, decimals = 1, locale = DEFAULT_LOCALE) {
  if (value === null || value === undefined || isNaN(value)) return '—';
  return new Intl.NumberFormat(locale, {
    style: 'percent',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value / 100);
}

/**
 * Format file size.
 */
export function formatFileSize(bytes) {
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${units[i]}`;
}


/* ============================================================
   VALIDATORS — Decision #7
   Reusable validator functions for useFormValidation.
   Each returns an error string or null.
   ============================================================ */

export const validators = {
  required: (label = 'This field') =>
    (v) => (!v || String(v).trim() === '') ? `${label} is required` : null,

  email: () =>
    (v) => v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? 'Enter a valid email address' : null,

  minLength: (min, label = 'This field') =>
    (v) => v && String(v).length < min ? `${label} must be at least ${min} characters` : null,

  maxLength: (max, label = 'This field') =>
    (v) => v && String(v).length > max ? `${label} must be ${max} characters or fewer` : null,

  passwordStrength: () =>
    (v) => {
      if (!v) return null;
      if (v.length < 8) return 'Password must be at least 8 characters';
      if (!/[A-Z]/.test(v)) return 'Password must include at least one uppercase letter';
      if (!/[0-9]/.test(v)) return 'Password must include at least one number';
      return null;
    },

  matches: (otherValue, label = 'Values') =>
    (v) => v !== otherValue ? `${label} do not match` : null,

  url: () =>
    (v) => {
      if (!v) return null;
      try { new URL(v); return null; }
      catch { return 'Enter a valid URL (include https://)'; }
    },

  // Compose multiple validators
  compose: (...fns) =>
    (v) => {
      for (const fn of fns) {
        const err = fn(v);
        if (err) return err;
      }
      return null;
    },
};
