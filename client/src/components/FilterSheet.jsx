import { useEffect } from 'react';
import { X, SlidersHorizontal } from 'lucide-react';
import { lockScroll } from '../lib/scrollLock.js';

// The filter controls. From the sm breakpoint up they are laid out inline in the search panel; on phones they live in
// a bottom-sheet pop-up opened by the "Filters" button. `children` are rendered once, so state is shared.
export function FilterButton({ onClick, open, count = 0, className = '' }) {
  return (
    <button type="button" onClick={onClick} aria-haspopup="dialog" aria-expanded={open} className={`relative flex w-full shrink-0 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-bold text-white sm:hidden ${className}`}>
      <SlidersHorizontal size={16} aria-hidden="true" />Filters
      {count > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-accent-500 px-1 text-xs">{count}</span>}
    </button>
  );
}

export default function FilterSheet({ open, onClose, title = 'Filters', resultsText, onClear, hasActive, className = '', children }) {
  useEffect(() => {
    if (!open) return undefined;
    const unlock = lockScroll('sheet');
    const key = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', key);
    return () => { unlock(); document.removeEventListener('keydown', key); };
  }, [open, onClose]);

  return (
    <div className={open ? 'fixed inset-0 z-[90] flex items-end sm:contents' : 'hidden sm:contents'} role={open ? 'dialog' : undefined} aria-modal={open ? 'true' : undefined} aria-label={title}>
      <button type="button" aria-label="Close filters" onClick={onClose} className="absolute inset-0 animate-pop bg-brand-900/70 backdrop-blur-sm sm:hidden" tabIndex={-1} />
      <div className="sheet-up relative flex max-h-[88dvh] w-full flex-col rounded-t-[1.75rem] bg-[linear-gradient(160deg,var(--color-brand-900),var(--color-brand-700))] shadow-[0_-20px_60px_-10px_rgb(0_0_0/0.5)] sm:contents">
        <div className="flex shrink-0 items-center justify-between px-5 pb-3 pt-4 sm:hidden">
          <span className="absolute left-1/2 top-2 h-1 w-10 -translate-x-1/2 rounded-full bg-white/30" aria-hidden="true" />
          <h3 className="flex items-center gap-2 font-display text-lg font-bold text-white"><SlidersHorizontal size={18} className="text-accent-400" aria-hidden="true" />{title}</h3>
          <button type="button" onClick={onClose} aria-label="Close filters" className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-white"><X size={18} aria-hidden="true" /></button>
        </div>

        <div className={`relative z-20 grid min-h-0 flex-1 gap-x-8 gap-y-5 overflow-y-auto overscroll-contain border-t border-white/10 px-5 pb-48 pt-5 sm:mt-6 sm:flex-none sm:overflow-visible sm:px-0 sm:pb-0 sm:pt-6 ${className}`}>
          {children}
        </div>

        <div className="flex shrink-0 items-center gap-3 border-t border-white/10 bg-brand-900/95 px-5 py-3.5 sm:hidden">
          <button type="button" onClick={onClear} disabled={!hasActive} className="rounded-full px-4 py-3 text-sm font-bold text-white/80 disabled:opacity-40">Clear all</button>
          <button type="button" onClick={onClose} className="hdr-grad flex-1 rounded-full px-5 py-3 text-sm font-extrabold uppercase tracking-wide text-white shadow-lg">{resultsText || 'Show results'}</button>
        </div>
      </div>
    </div>
  );
}
