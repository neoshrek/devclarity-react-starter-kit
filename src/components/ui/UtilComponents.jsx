/**
 * devclarity.dev — Utility Components  (Tailwind v4)
 * Decisions: #4 Copy · #12 Breadcrumb · #13 Back-to-top · #18 ErrorPage
 *            #32 Sensitive field · #33 Session timeout · #36 Search · #37 LazyImage
 */
import React, { useState, useEffect, useRef } from 'react';
import { cn } from '../../utils/cn';

/* ── Copy Button ── Decision #4 ──────────────────────────── */
export function CopyButton({ value, label = 'Copy', successLabel = 'Copied!', className = '' }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    // navigator.clipboard requires HTTPS or localhost.
    // Fails silently on non-secure contexts — button still shows feedback.
    try { await navigator.clipboard.writeText(value); } catch { /* unavailable */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button onClick={handleCopy} aria-label={copied ? successLabel : label}
      className={cn('inline-flex items-center gap-1.5 px-3 py-1.5 border-[1.5px] rounded-md text-xs font-medium cursor-pointer transition-all min-h-0',
        copied ? 'border-success bg-success-light text-success-text' : 'border-gray-300 bg-transparent text-gray-500 hover:bg-gray-50', className)}>
      {copied
        ? <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
        : <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>}
      {copied ? successLabel : label}
    </button>
  );
}

/* ── Sensitive Field ── Decision #32 ────────────────────── */
export function SensitiveField({ value = '', label, showLast = 4, className = '' }) {
  const [revealed, setRevealed] = useState(false);
  const masked  = '•'.repeat(Math.max(0, value.length - showLast)) + value.slice(-showLast);
  const display = revealed ? value : masked;
  return (
    <div className={className}>
      {label && <p className="text-xs text-gray-400 mb-1">{label}</p>}
      <div className="flex items-center gap-2">
        <code className={cn('font-mono text-sm text-gray-900', !revealed && 'tracking-widest')}>{display}</code>
        <button onClick={() => setRevealed(v => !v)} aria-label={revealed ? 'Hide' : 'Reveal'}
          className="text-gray-400 hover:text-gray-600 bg-transparent border-none cursor-pointer p-0 min-h-0 flex">
          {revealed
            ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
            : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>}
        </button>
        <CopyButton value={value} label="" successLabel="" className="px-1.5 py-0.5" />
      </div>
    </div>
  );
}

/* ── Back to Top ── Decision #13 ────────────────────────── */
export function BackToTop({ threshold = 400 }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > threshold);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [threshold]);

  if (!visible) return null;
  return (
    <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top"
      className="back-to-top fixed bottom-6 right-6 w-11 h-11 rounded-full bg-brand-dark text-white flex items-center justify-center shadow-lg z-50 min-h-0 border-none cursor-pointer hover:opacity-90 animate-fade-in transition-opacity">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M18 15l-6-6-6 6"/></svg>
    </button>
  );
}

/* ── Lazy Image ── Decision #37 ─────────────────────────── */
export function LazyImage({ src, alt, width, height, className = '', ...rest }) {
  return <img src={src} alt={alt} loading="lazy" decoding="async" width={width} height={height}
    className={cn('max-w-full h-auto', className)} {...rest} />;
}

/* ── Search Input ── Decision #36 ──────────────────────── */
export function SearchInput({ onSearch, placeholder = 'Search...', debounceMs = 350, className = '' }) {
  const [value, setValue] = useState('');
  const timer = useRef(null);

  function handleChange(e) {
    setValue(e.target.value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onSearch(e.target.value), debounceMs);
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <div className={cn('relative', className)}>
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
        aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
        <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
      </svg>
      <input type="search" value={value} onChange={handleChange} placeholder={placeholder} aria-label={placeholder}
        className="w-full min-h-[44px] pl-9 pr-3 border-[1.5px] border-gray-300 rounded-md text-sm text-gray-900 bg-white outline-none focus:border-brand-green transition-colors" />
    </div>
  );
}

/* ── Breadcrumb ── Decision #12 ─────────────────────────── */
export function Breadcrumb({ items = [], className = '' }) {
  // Each item: { label, href?, external? }
  // external: true → opens in new tab with rel="noopener noreferrer"
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-1 list-none m-0 p-0 text-sm">
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <li key={i} className="flex items-center gap-1">
              {i > 0 && <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="text-gray-300"><polyline points="9 18 15 12 9 6"/></svg>}
              {isLast || !item.href
                ? <span aria-current={isLast ? 'page' : undefined} className={cn(isLast ? 'text-gray-900 font-medium' : 'text-gray-500')}>{item.label}</span>
                : <a href={item.href}
                  {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="text-gray-500 no-underline hover:text-brand-green transition-colors">{item.label}</a>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* ── Session Timeout Warning ── Decision #33 ────────────── */
export function SessionTimeoutWarning({ warningAtSeconds = 120, onExtend, onLogout, tokenExpiresAt }) {
  const [secondsLeft, setSecondsLeft] = useState(null);

  useEffect(() => {
    if (!tokenExpiresAt) return;
    const id = setInterval(() => {
      const rem = Math.floor((new Date(tokenExpiresAt) - Date.now()) / 1000);
      setSecondsLeft(rem <= warningAtSeconds ? rem : null);
    }, 1000);
    return () => clearInterval(id);
  }, [tokenExpiresAt, warningAtSeconds]);

  if (!secondsLeft || secondsLeft <= 0) return null;

  const mins = Math.floor(secondsLeft / 60), secs = secondsLeft % 60;
  const timeStr = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;

  return (
    <div role="alertdialog" aria-labelledby="session-title" aria-live="assertive"
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[300] w-full max-w-sm px-5 py-4 bg-warning-light border-[1.5px] border-warning rounded-lg shadow-lg">
      <p id="session-title" className="font-semibold text-sm text-warning-text mb-1">Your session is about to expire</p>
      <p className="text-sm text-warning-text mb-3">You will be logged out in <strong>{timeStr}</strong>.</p>
      <div className="flex gap-2">
        <button onClick={onExtend} className="px-4 py-1.5 bg-warning text-white rounded-md text-sm font-medium border-none cursor-pointer hover:opacity-90 min-h-0">Stay logged in</button>
        <button onClick={onLogout} className="px-4 py-1.5 bg-transparent text-warning-text border-[1.5px] border-warning rounded-md text-sm font-medium cursor-pointer hover:bg-warning/10 min-h-0">Log out</button>
      </div>
    </div>
  );
}

/* ── Error Page ── Decision #18 ─────────────────────────── */
export function ErrorPage({ code = 404, title, description, homeHref = '/', externalHome = false, onRetry }) {
  const defaults = {
    404: { title: 'Page not found',   description: "The page you're looking for doesn't exist or has been moved." },
    500: { title: 'Server error',     description: 'Something went wrong on our end. Please try again in a moment.' },
  };
  const t = title       || defaults[code]?.title       || 'Error';
  const d = description || defaults[code]?.description || 'An error occurred.';

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-6 py-12">
      <p className="text-[5rem] font-extrabold text-gray-200 leading-none mb-4">{code}</p>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">{t}</h1>
      <p className="text-gray-500 text-base max-w-md mb-8">{d}</p>
      <div className="flex gap-3 flex-wrap justify-center">
        <a href={homeHref}
          {...(externalHome ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className="px-6 py-2.5 min-h-[44px] rounded-md bg-brand-green text-white text-sm font-medium no-underline hover:opacity-90 transition-opacity flex items-center">Go home</a>
        {code === 500 && onRetry && (
          <button onClick={onRetry} className="px-6 py-2.5 min-h-[44px] rounded-md border-[1.5px] border-gray-300 text-gray-600 text-sm font-medium bg-transparent cursor-pointer hover:bg-gray-50 transition-colors">Try again</button>
        )}
      </div>
    </div>
  );
}
