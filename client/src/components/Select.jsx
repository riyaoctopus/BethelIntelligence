import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, Check, Search } from 'lucide-react';

// Custom dropdown (replaces the native <select>) with keyboard support.
// tone: "dark" for the navy filter panel, "light" elsewhere.
// variant: "field" (label above, full width) or "pill" (compact, label inside the button).
// searchable: adds a search box at the top of the menu (for long lists). options: [{ value, label, count? }]
export default function Select({ label, value, onChange, options, icon: Icon, tone = 'dark', variant = 'field', searchable = false, forceDown = false, searchPlaceholder = 'Search…', menuClass = '', className = '' }) {
  const uid = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [up, setUp] = useState(false);
  const [filter, setFilter] = useState('');
  const root = useRef(null);
  const btn = useRef(null);
  const list = useRef(null);
  const search = useRef(null);
  const sel = Math.max(0, options.findIndex((o) => o.value === value));
  const current = options[sel];
  const term = filter.trim().toLowerCase();
  const shown = searchable && term ? options.filter((o) => o.label.toLowerCase().includes(term)) : options;

  useEffect(() => {
    const away = (e) => { if (root.current && !root.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', away);
    return () => document.removeEventListener('mousedown', away);
  }, []);
  useEffect(() => { if (open) list.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: 'nearest' }); }, [active, open]);
  useEffect(() => { if (open && searchable) search.current?.focus(); }, [open, searchable]);

  const openMenu = () => {
    const r = btn.current.getBoundingClientRect();
    setUp(!(forceDown && window.innerWidth >= 1024) && window.innerHeight - r.bottom < (pill ? 200 : 340) && r.top > (pill ? 200 : 340));
    setFilter(''); setActive(Math.max(0, options.findIndex((o) => o.value === value))); setOpen(true);
  };
  const close = (refocus = true) => { setOpen(false); if (refocus) btn.current?.focus(); };
  const choose = (i) => { if (!shown[i]) return; onChange(shown[i].value); close(); };
  const onKey = (e) => {
    if (!open) { if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); openMenu(); } return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, shown.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === 'Home' && !searchable) { e.preventDefault(); setActive(0); }
    else if (e.key === 'End' && !searchable) { e.preventDefault(); setActive(shown.length - 1); }
    else if (e.key === 'Enter' || (e.key === ' ' && !searchable)) { e.preventDefault(); choose(active); }
    else if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'Tab') setOpen(false);
    else if (!searchable && e.key.length === 1) { const i = shown.findIndex((o, k) => k > active && o.label.toLowerCase().startsWith(e.key.toLowerCase())); const j = i >= 0 ? i : shown.findIndex((o) => o.label.toLowerCase().startsWith(e.key.toLowerCase())); if (j >= 0) setActive(j); }
  };

  const dark = tone === 'dark';
  const pill = variant === 'pill';
  const set = !!current?.value;
  const trigger = pill
    ? `inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-sm sm:gap-2 sm:px-4 sm:py-2.5 ${dark ? `border-white/20 bg-white/10 text-white hover:bg-white/20 ${open ? 'bg-white/20' : ''}` : `border-brand-100 bg-white text-brand-800 shadow-sm hover:border-brand-300 ${open ? 'border-accent-500' : ''}`}`
    : `flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left ${dark ? `border border-white/15 bg-white/10 text-white backdrop-blur hover:bg-white/15 ${open ? 'border-accent-400 bg-white/20' : ''}` : `border border-brand-100 bg-white text-brand-800 hover:border-brand-300 ${open ? 'border-accent-500' : ''}`}`;

  return (
    <div ref={root} className={`relative ${className}`}>
      {!pill && <span id={`${uid}-l`} className={`mb-1.5 block text-[0.68rem] font-extrabold uppercase tracking-[0.14em] ${dark ? 'text-white/60' : 'text-slate-500'}`}>{label}</span>}
      <button
        ref={btn} type="button" aria-haspopup="listbox" aria-expanded={open} aria-label={pill ? `${label}: ${current?.label}` : undefined} aria-labelledby={pill ? undefined : `${uid}-l ${uid}-b`}
        onClick={() => (open ? setOpen(false) : openMenu())} onKeyDown={onKey}
        className={`${trigger} font-bold transition focus:outline-none focus-visible:ring-4 focus-visible:ring-accent-500/40`}
      >
        {Icon && <span className={`grid shrink-0 place-items-center rounded-xl ${pill ? 'h-6 w-6 rounded-full' : 'h-8 w-8'} ${set ? 'hdr-grad text-white' : dark ? 'bg-white/15 text-white' : 'bg-brand-50 text-brand-600'}`}><Icon size={pill ? 13 : 15} aria-hidden="true" /></span>}
        {pill && <span className={`hidden text-xs font-extrabold uppercase tracking-wider sm:inline ${dark ? 'text-white/60' : 'text-slate-400'}`}>{label}</span>}
        <span id={`${uid}-b`} className={`min-w-0 truncate text-[0.8rem] font-semibold sm:text-sm ${pill ? 'max-w-[7.5rem] sm:max-w-none' : 'flex-1'}`}>{current?.label}</span>
        <ChevronDown size={pill ? 16 : 18} aria-hidden="true" className={`shrink-0 transition duration-300 ${open ? 'rotate-180 text-accent-400' : dark ? 'text-white/70' : 'text-slate-400'}`} />
      </button>

      {open && (
        <div className={`absolute z-50 overflow-hidden rounded-2xl bg-white shadow-[0_30px_60px_-15px_rgb(11_26_61/0.55)] ring-1 ring-brand-100 ${pill ? 'right-0 w-64 max-w-[85vw] sm:left-0 sm:right-auto' : 'inset-x-0'} ${up ? 'bottom-full mb-2' : 'top-full mt-2'} ${menuClass}`} onKeyDown={searchable ? onKey : undefined}>
          {searchable && (
            <div className="border-b border-brand-100 p-2">
              <label className="flex items-center gap-2 rounded-xl bg-brand-50 px-3 py-2 focus-within:ring-2 focus-within:ring-accent-500/40">
                <Search size={15} className="shrink-0 text-slate-400" aria-hidden="true" />
                <input ref={search} value={filter} onChange={(e) => { setFilter(e.target.value); setActive(0); }} placeholder={searchPlaceholder} aria-label={searchPlaceholder} className="w-full bg-transparent text-sm text-brand-900 placeholder:text-slate-400 focus:outline-none" />
              </label>
            </div>
          )}
          <ul ref={list} role="listbox" aria-labelledby={`${uid}-l`} className="max-h-64 overflow-y-auto p-1.5">
            {shown.length === 0 && <li className="px-3 py-3 text-sm text-slate-500">No match found</li>}
            {shown.map((o, i) => {
              const on = o.value === value;
              return (
                <li key={o.value} role="option" aria-selected={on} data-i={i} onMouseEnter={() => setActive(i)} onMouseDown={(e) => e.preventDefault()} onClick={() => choose(i)}
                  className={`flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2.5 text-sm transition ${i === active ? 'bg-brand-50' : ''} ${on ? 'font-extrabold text-accent-600' : 'font-semibold text-brand-800'}`}>
                  <span className="min-w-0 flex-1 truncate">{o.label}</span>
                  {o.count != null && <span className="shrink-0 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-bold text-slate-500">{o.count}</span>}
                  {on && <Check size={16} className="shrink-0 text-accent-500" aria-hidden="true" />}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
