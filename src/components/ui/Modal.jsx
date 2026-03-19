/**
 * devclarity.dev — Modal  (Tailwind v4)
 * Decisions: #5 Standard modals · #11 Autofocus · #21 Keyboard nav · #23 ARIA
 */
import React, { useEffect, useRef } from 'react';
import { cn } from '../../utils/cn';

const FOCUSABLE = [
  'a[href]','button:not([disabled])','input:not([disabled])',
  'select:not([disabled])','textarea:not([disabled])','[tabindex]:not([tabindex="-1"])',
].join(', ');

const SIZES = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-3xl', xl: 'max-w-5xl', full: 'max-w-[95vw]' };

export function Modal({ open, onClose, title, children, footer, size = 'md', closeOnOverlay = true, 'aria-label': ariaLabel }) {
  const overlayRef = useRef(null);
  const panelRef   = useRef(null);
  const lastFocusRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    lastFocusRef.current = document.activeElement;

    function onKey(e) {
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key !== 'Tab') return;
      const focusable = panelRef.current?.querySelectorAll(FOCUSABLE);
      if (!focusable?.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (e.shiftKey) { if (document.activeElement === first) { e.preventDefault(); last.focus(); } }
      else            { if (document.activeElement === last)  { e.preventDefault(); first.focus(); } }
    }

    document.addEventListener('keydown', onKey);
    setTimeout(() => panelRef.current?.querySelector(FOCUSABLE)?.focus(), 0);
    return () => { document.removeEventListener('keydown', onKey); lastFocusRef.current?.focus(); };
  }, [open, onClose]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  if (!open) return null;

  return (
    <div ref={overlayRef} role="dialog" aria-modal="true"
      aria-labelledby={title ? 'dc-modal-title' : undefined}
      aria-label={ariaLabel}
      onClick={closeOnOverlay ? (e) => { if (e.target === overlayRef.current) onClose(); } : undefined}
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm animate-fade-in">

      <div ref={panelRef}
        className={cn('w-full flex flex-col bg-white rounded-xl shadow-xl animate-slide-up overflow-hidden max-h-[90vh]', SIZES[size] ?? SIZES.md)}>

        {title && (
          <div className="flex items-center justify-between px-6 py-5 border-b border-gray-200 shrink-0">
            <h2 id="dc-modal-title" className="text-lg font-semibold text-gray-900 m-0">{title}</h2>
            <button onClick={onClose} aria-label="Close modal"
              className="p-1 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 bg-transparent border-none cursor-pointer min-h-0 flex items-center transition-colors">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
        )}

        <div className="px-6 py-6 overflow-y-auto flex-1">{children}</div>

        {footer && (
          <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-200 shrink-0">{footer}</div>
        )}
      </div>
    </div>
  );
}

export default Modal;
