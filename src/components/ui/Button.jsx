/**
 * devclarity.dev — Button  (Tailwind v4)
 * Decisions: #9 Loading state · #19 Disabled styling · #25 Touch target
 */
import React from 'react';
import { cn } from '../../utils/cn';

const base = 'inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-md text-sm font-medium border-[1.5px] cursor-pointer transition-all duration-150 select-none whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2';

const variants = {
  primary:   'bg-brand-green text-white border-brand-green hover:opacity-90 active:scale-[0.98]',
  secondary: 'bg-transparent text-gray-800 border-gray-300 hover:bg-gray-50 active:scale-[0.98]',
  danger:    'bg-error text-white border-error hover:opacity-90 active:scale-[0.98]',
  ghost:     'bg-transparent text-gray-500 border-transparent hover:bg-gray-100',
};

function Spinner() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"
      className="animate-spin-fast">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.25"/>
      <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
    </svg>
  );
}

export function Button({
  children, variant = 'primary', loading = false, disabled = false,
  loadingText, onClick, type = 'button', className = '', 'aria-label': ariaLabel, ...rest
}) {
  const isDisabled = disabled || loading;
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      aria-disabled={isDisabled}
      aria-busy={loading}
      aria-label={ariaLabel}
      className={cn(base, variants[variant], isDisabled && 'opacity-45 cursor-not-allowed pointer-events-none', className)}
      {...rest}
    >
      {loading && <Spinner />}
      {loading && loadingText ? loadingText : children}
    </button>
  );
}

export default Button;
