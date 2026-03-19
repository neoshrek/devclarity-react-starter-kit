/**
 * devclarity.dev — Input  (Tailwind v4)
 * Decisions: #2 Password toggle · #7 Inline validation · #10 Char limit · #22 Focus ring · #25 Touch target
 */
import React, { useState, useId } from 'react';
import { cn } from '../../utils/cn';

function EyeIcon({ open }) {
  return open ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  );
}

export function Input({
  label, type = 'text', value, onChange, onBlur, error, hint,
  maxLength, required, disabled, placeholder, autoFocus, name,
  id: providedId, validate, className = '', ...rest
}) {
  const generatedId = useId();
  const id = providedId || generatedId;
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError]     = useState('');
  const [touched, setTouched]           = useState(false);

  const isPassword  = type === 'password';
  const inputType   = isPassword ? (showPassword ? 'text' : 'password') : type;
  const displayError = error || (touched ? localError : '');
  const charCount   = value ? String(value).length : 0;
  const nearLimit   = maxLength && charCount >= maxLength * 0.85;

  function handleBlur(e) {
    setTouched(true);
    if (validate) setLocalError(validate(e.target.value) || '');
    onBlur?.(e);
  }

  return (
    <div className={cn('mb-4', className)}>
      {label && (
        <label htmlFor={id} className="block mb-1.5 text-sm font-medium text-gray-900">
          {label}
          {required && <span aria-hidden="true" className="text-error ml-0.5"> *</span>}
        </label>
      )}

      <div className="relative">
        <input
          id={id} name={name} type={inputType} value={value} onChange={onChange}
          onBlur={handleBlur} disabled={disabled} placeholder={placeholder}
          autoFocus={autoFocus} maxLength={maxLength} required={required}
          aria-invalid={!!displayError}
          aria-describedby={displayError ? `${id}-error` : hint ? `${id}-hint` : undefined}
          className={cn(
            'w-full min-h-[44px] px-3 text-sm text-gray-900 bg-white border-[1.5px] rounded-md outline-none transition-colors',
            'focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-1',
            displayError ? 'border-error' : 'border-gray-300 focus:border-brand-green',
            isPassword && 'pr-10',
            disabled && 'opacity-50 cursor-not-allowed',
          )}
          {...rest}
        />

        {/* Decision #2: Password show/hide */}
        {isPassword && (
          <button type="button" onClick={() => setShowPassword(v => !v)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 min-h-0 bg-transparent border-none cursor-pointer flex items-center">
            <EyeIcon open={showPassword} />
          </button>
        )}
      </div>

      {displayError && (
        <p id={`${id}-error`} role="alert" className="mt-1 text-xs text-error">{displayError}</p>
      )}
      {hint && !displayError && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-gray-400">{hint}</p>
      )}
      {maxLength && (
        <p aria-live="polite" className={cn('mt-1 text-xs text-right', nearLimit ? 'text-warning' : 'text-gray-400')}>
          {charCount} / {maxLength}
        </p>
      )}
    </div>
  );
}

export default Input;
