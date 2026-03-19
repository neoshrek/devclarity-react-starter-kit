/**
 * devclarity.dev — State Components  (Tailwind v4)
 * Decisions: #15 Skeleton · #16 Empty state · #17 Error state · #30 Avatar fallback
 */
import React, { useState } from 'react';
import { cn } from '../../utils/cn';

/* ── Skeleton ── Decision #15 ─────────────────────────────── */
function SkeletonBox({ className = '' }) {
  return (
    <div aria-hidden="true"
      className={cn('rounded-md bg-[length:200%_100%] animate-shimmer', className)}
      style={{ background: 'linear-gradient(90deg, #F3F4F6 25%, #E5E7EB 50%, #F3F4F6 75%)', backgroundSize: '200% 100%' }} />
  );
}

export function Skeleton({ variant = 'text', lines = 3, className = '' }) {
  if (variant === 'text') return (
    <div role="status" aria-label="Loading..." className={cn('flex flex-col gap-2', className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <SkeletonBox key={i} className={cn('h-3.5', i === lines - 1 ? 'w-2/3' : 'w-full')} />
      ))}
    </div>
  );

  if (variant === 'card') return (
    <div role="status" aria-label="Loading..."
      className={cn('p-5 border border-gray-200 rounded-lg flex flex-col gap-3', className)}>
      <div className="flex gap-3 items-center">
        <SkeletonBox className="w-10 h-10 rounded-full shrink-0" />
        <div className="flex-1 flex flex-col gap-1.5">
          <SkeletonBox className="h-3.5 w-2/5" />
          <SkeletonBox className="h-3 w-1/4" />
        </div>
      </div>
      <SkeletonBox className="h-3.5 w-full" />
      <SkeletonBox className="h-3.5 w-4/5" />
      <SkeletonBox className="h-3.5 w-3/5" />
    </div>
  );

  if (variant === 'table') return (
    <div role="status" aria-label="Loading..." className={cn('flex flex-col gap-2', className)}>
      <SkeletonBox className="h-10 w-full" />
      {Array.from({ length: lines }).map((_, i) => <SkeletonBox key={i} className="h-12 w-full" />)}
    </div>
  );

  return <SkeletonBox className={className} />;
}

/* ── Empty State ── Decision #16 ─────────────────────────── */
export function EmptyState({ icon, title = 'Nothing here yet', description, action, className = '' }) {
  const DefaultIcon = (
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
      aria-hidden="true" className="text-gray-300">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
    </svg>
  );
  return (
    <div className={cn('flex flex-col items-center justify-center text-center py-12 px-6 gap-4', className)}>
      <div>{icon ?? DefaultIcon}</div>
      <div>
        <p className="font-semibold text-gray-900 mb-1">{title}</p>
        {description && <p className="text-sm text-gray-500 max-w-md">{description}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

/* ── Error State ── Decision #17 ─────────────────────────── */
export function ErrorState({ title = 'Something went wrong', description = 'An unexpected error occurred. Please try again.', onRetry, supportLink, className = '' }) {
  return (
    <div className={cn('flex flex-col items-center text-center py-12 px-6 gap-4', className)}>
      <div className="w-12 h-12 rounded-full bg-error-light flex items-center justify-center text-error">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
      </div>
      <div>
        <p className="font-semibold text-gray-900 mb-1">{title}</p>
        <p className="text-sm text-gray-500 max-w-md">{description}</p>
      </div>
      <div className="flex gap-3 flex-wrap justify-center">
        {onRetry && (
          <button onClick={onRetry}
            className="px-5 py-2 min-h-[44px] rounded-md bg-brand-green text-white text-sm font-medium border-none cursor-pointer hover:opacity-90 transition-opacity">
            Try again
          </button>
        )}
        {supportLink && (
          <a href={supportLink} target="_blank" rel="noopener noreferrer"
            className="px-5 py-2 min-h-[44px] rounded-md border-[1.5px] border-gray-300 text-gray-600 text-sm font-medium no-underline hover:bg-gray-50 flex items-center transition-colors">
            Contact support
          </a>
        )}
      </div>
    </div>
  );
}

/* ── Avatar ── Decision #30 ─────────────────────────────── */
const AVATAR_PALETTE = [
  ['#DBEAFE','#1E40AF'],['#D1FAE5','#065F46'],['#FEF3C7','#92400E'],
  ['#FCE7F3','#9D174D'],['#EDE9FE','#4C1D95'],['#FEE2E2','#991B1B'],
];

function colorFor(name = '') {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  return AVATAR_PALETTE[Math.abs(h) % AVATAR_PALETTE.length];
}

function initials(name = '') {
  const p = name.trim().split(/\s+/);
  return p.length === 1 ? p[0].slice(0, 2).toUpperCase() : (p[0][0] + p[p.length - 1][0]).toUpperCase();
}

export function Avatar({ src, name = '', size = 40, className = '' }) {
  const [err, setErr] = useState(false);
  const [bg, fg] = colorFor(name);

  if (src && !err) return (
    <img src={src} alt={name || 'Avatar'} onError={() => setErr(true)}
      width={size} height={size}
      className={cn('rounded-full object-cover shrink-0', className)} />
  );

  return (
    <div role="img" aria-label={name}
      className={cn('rounded-full shrink-0 inline-flex items-center justify-center font-semibold', className)}
      style={{ width: size, height: size, fontSize: size * 0.36, background: bg, color: fg }}>
      {initials(name) || '?'}
    </div>
  );
}
