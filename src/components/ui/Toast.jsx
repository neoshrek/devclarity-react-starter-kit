/**
 * devclarity.dev — Toast  (Tailwind v4)
 * Decision #3: 4-variant toast system with provider and useToast hook.
 */
import React, { createContext, useContext, useState, useCallback } from 'react';
import { cn } from '../../utils/cn';

const ToastContext = createContext(null);

const VARIANTS = {
  success: { wrap: 'bg-success-light text-success-text border-success',   Icon: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg> },
  error:   { wrap: 'bg-error-light text-error-text border-error',         Icon: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg> },
  warning: { wrap: 'bg-warning-light text-warning-text border-warning',   Icon: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg> },
  info:    { wrap: 'bg-info-light text-info-text border-info',            Icon: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg> },
};

const POSITIONS = {
  'bottom-right': 'bottom-6 right-6 items-end',
  'top-right':    'top-6 right-6 items-end',
  'top-center':   'top-6 left-1/2 -translate-x-1/2 items-center',
  'bottom-center':'bottom-6 left-1/2 -translate-x-1/2 items-center',
};

let toastId = 0;

export function ToastProvider({ children, duration = 4000, position = 'bottom-right' }) {
  const [toasts, setToasts] = useState([]);

  const remove = useCallback((id) => setToasts(p => p.filter(t => t.id !== id)), []);

  const add = useCallback((message, variant = 'info', opts = {}) => {
    const id = ++toastId;
    const ms = opts.duration ?? duration;
    setToasts(p => [...p, { id, message, variant }]);
    setTimeout(() => remove(id), ms);
  }, [duration, remove]);

  const toast = {
    success: (m, o) => add(m, 'success', o),
    error:   (m, o) => add(m, 'error',   o),
    warning: (m, o) => add(m, 'warning', o),
    info:    (m, o) => add(m, 'info',    o),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div role="region" aria-label="Notifications" aria-live="polite"
        className={cn('fixed z-[300] flex flex-col gap-2 max-w-sm w-full', POSITIONS[position] ?? POSITIONS['bottom-right'])}>
        {toasts.map(t => {
          const { wrap, Icon } = VARIANTS[t.variant] ?? VARIANTS.info;
          return (
            <div key={t.id} role="alert"
              className={cn('flex items-start gap-2.5 px-4 py-3 text-sm border-[1.5px] rounded-lg shadow-lg animate-slide-in', wrap)}>
              <span className="shrink-0 mt-px"><Icon /></span>
              <span className="flex-1">{t.message}</span>
              <button onClick={() => remove(t.id)} aria-label="Dismiss"
                className="shrink-0 opacity-60 hover:opacity-100 bg-transparent border-none cursor-pointer p-0 min-h-0 flex items-center text-inherit">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within <ToastProvider>');
  return { toast: ctx };
}

export default ToastProvider;
