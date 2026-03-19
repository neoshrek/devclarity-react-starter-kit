/**
 * devclarity.dev — className utility
 * Merges Tailwind class strings, filtering out falsy values.
 * Lightweight alternative to clsx — no extra dependency needed.
 *
 * Usage:
 *   cn('px-4 py-2', isActive && 'bg-brand-green', disabled && 'opacity-50')
 */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}
