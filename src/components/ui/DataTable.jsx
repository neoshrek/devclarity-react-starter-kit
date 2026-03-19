/**
 * devclarity.dev — DataTable  (Tailwind v4)
 * Decisions: #28 Sorting · #29 Pagination · #38 Bulk actions · #16 Empty state
 */
import React, { useState, useMemo } from 'react';
import { cn } from '../../utils/cn';
import { EmptyState } from './StateComponents';

export function DataTable({ columns, data = [], pageSize = 10, selectable = false, bulkActions = [],
  emptyTitle = 'No results', emptyDescription, emptyAction, className = '' }) {

  const [sortKey, setSortKey]   = useState(null);
  const [sortDir, setSortDir]   = useState('asc');
  const [page, setPage]         = useState(1);
  const [selected, setSelected] = useState(new Set());

  function handleSort(key) {
    if (!key) return;
    sortKey === key ? setSortDir(d => d === 'asc' ? 'desc' : 'asc') : (setSortKey(key), setSortDir('asc'));
    setPage(1);
  }

  const sorted = useMemo(() => {
    if (!sortKey) return data;
    return [...data].sort((a, b) => {
      const cmp = String(a[sortKey] ?? '').localeCompare(String(b[sortKey] ?? ''), undefined, { numeric: true });
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [data, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const paginated  = sorted.slice((page - 1) * pageSize, page * pageSize);

  const rowKey  = (row, i) => row.id ?? JSON.stringify(row) ?? i;
  const allSel  = paginated.length > 0 && paginated.every(r => selected.has(rowKey(r)));

  function toggleAll() {
    setSelected(prev => {
      const next = new Set(prev);
      allSel ? paginated.forEach(r => next.delete(rowKey(r))) : paginated.forEach(r => next.add(rowKey(r)));
      return next;
    });
  }

  function toggleRow(row, i) {
    const k = rowKey(row, i);
    setSelected(prev => { const next = new Set(prev); next.has(k) ? next.delete(k) : next.add(k); return next; });
  }

  const selectedRows = data.filter((r, i) => selected.has(rowKey(r, i)));

  function SortChevron({ col }) {
    if (!col.key) return null;
    if (sortKey !== col.key) return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="opacity-30 ml-1 inline"><path d="M12 5v14M5 12l7-7 7 7"/></svg>;
    return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true" className="text-brand-green ml-1 inline">
      {sortDir === 'asc' ? <path d="M12 19V5M5 12l7-7 7 7"/> : <path d="M12 5v14M5 12l7 7 7-7"/>}
    </svg>;
  }

  return (
    <div className={className}>
      {/* Bulk action bar — Decision #38 */}
      {selectable && selected.size > 0 && (
        <div className="flex items-center gap-3 px-3 py-2.5 mb-2 bg-info-light border border-info rounded-lg">
          <span className="text-sm text-info-text font-medium">{selected.size} selected</span>
          {bulkActions.map((a, i) => (
            <button key={i} onClick={() => { a.onClick(selectedRows); setSelected(new Set()); }}
              className={cn('px-3 py-1 rounded-md border-[1.5px] text-xs font-medium bg-transparent cursor-pointer min-h-0 transition-colors',
                a.variant === 'danger' ? 'border-error text-error hover:bg-error-light' : 'border-gray-300 text-gray-600 hover:bg-gray-50')}>
              {a.label}
            </button>
          ))}
          <button onClick={() => setSelected(new Set())} className="ml-auto text-xs text-gray-400 hover:text-gray-600 bg-transparent border-none cursor-pointer min-h-0">Clear</button>
        </div>
      )}

      <div className="overflow-x-auto border border-gray-200 rounded-lg">
        <table className="w-full border-collapse min-w-[480px]">
          <thead>
            <tr>
              {selectable && (
                <th className="px-3 py-2.5 w-10 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide bg-gray-50 border-b border-gray-200">
                  <input type="checkbox" checked={allSel} onChange={toggleAll} aria-label="Select all" className="cursor-pointer" />
                </th>
              )}
              {columns.map(col => (
                <th key={col.key || col.label}
                  onClick={() => handleSort(col.key)}
                  aria-sort={sortKey === col.key ? (sortDir === 'asc' ? 'ascending' : 'descending') : undefined}
                  className={cn('px-3 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide bg-gray-50 border-b border-gray-200 whitespace-nowrap select-none', col.key && 'cursor-pointer hover:text-gray-700')}>
                  {col.label}<SortChevron col={col}/>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr><td colSpan={columns.length + (selectable ? 1 : 0)} className="p-0">
                <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction}/>
              </td></tr>
            ) : paginated.map((row, i) => {
              const k = rowKey(row, i);
              const isSel = selected.has(k);
              return (
                <tr key={k} className={cn('border-b border-gray-100 last:border-b-0', isSel ? 'bg-info-light' : i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50')}>
                  {selectable && (
                    <td className="px-3 py-3 w-10">
                      <input type="checkbox" checked={isSel} onChange={() => toggleRow(row, i)} aria-label={`Select row ${i + 1}`} className="cursor-pointer" />
                    </td>
                  )}
                  {columns.map(col => (
                    <td key={col.key || col.label} className="px-3 py-3 text-sm text-gray-800 align-middle">
                      {col.render ? col.render(row[col.key], row) : (row[col.key] ?? '—')}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination — Decision #29 */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-3 text-sm text-gray-500 flex-wrap gap-2">
          <span>Showing {((page-1)*pageSize)+1}–{Math.min(page*pageSize, sorted.length)} of {sorted.length.toLocaleString()} results</span>
          <div className="flex gap-1">
            {[['«', () => setPage(1), page===1], ['‹', () => setPage(p=>p-1), page===1],
              ['›', () => setPage(p=>p+1), page===totalPages], ['»', () => setPage(totalPages), page===totalPages]
            ].map(([label, action, disabled], i) => (
              <button key={i} onClick={action} disabled={disabled}
                className={cn('min-w-[44px] min-h-[44px] px-2 border-[1.5px] border-gray-200 rounded-md bg-white text-gray-700 font-medium cursor-pointer hover:bg-gray-50 transition-colors', disabled && 'opacity-40 cursor-not-allowed')}>
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default DataTable;
