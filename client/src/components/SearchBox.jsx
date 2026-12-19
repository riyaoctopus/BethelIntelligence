import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Search, X, MapPin, Building2, Briefcase, HelpCircle, BookOpen, TrendingUp, CornerDownLeft } from 'lucide-react';

const KIND_ICON = { project: Building2, developer: Briefcase, location: MapPin, question: HelpCircle, guide: BookOpen, topic: TrendingUp };

function Highlight({ text, term }) {
  const i = term ? text.toLowerCase().indexOf(term) : -1;
  if (i < 0) return text;
  return <>{text.slice(0, i)}<mark className="rounded bg-accent-500/20 px-0.5 font-extrabold text-accent-700">{text.slice(i, i + term.length)}</mark>{text.slice(i + term.length)}</>;
}

// Search field with live recommendations.
// options: [{ label, kind }]  popular: ['text', ...] shown when the field is empty and focused.
export default function SearchBox({ id, label, value, onChange, placeholder, options = [], popular = [], className = '', onSubmit, variant = 'pill' }) {
  const uid = useId();
  const listId = `${uid}-list`;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const wrap = useRef(null);
  const term = value.trim().toLowerCase();

  const items = useMemo(() => {
    if (!term) return popular.map((p) => ({ label: p, kind: 'topic' }));
    const seen = new Set();
    const scored = [];
    for (const o of options) {
      const l = o.label.toLowerCase();
      const at = l.indexOf(term);
      if (at < 0 || seen.has(l) || l === term) continue;
      seen.add(l);
      const wordStart = at === 0 || /[\s\-/(]/.test(l[at - 1]);
      scored.push({ o, s: at === 0 ? 0 : wordStart ? 1 : 2 });
    }
    return scored.sort((a, b) => a.s - b.s || a.o.label.length - b.o.label.length).slice(0, 6).map((x) => x.o);
  }, [term, options, popular]);

  useEffect(() => setActive(-1), [term]);
  useEffect(() => {
    const away = (e) => { if (wrap.current && !wrap.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', away);
    return () => document.removeEventListener('mousedown', away);
  }, []);

  const pick = (label) => { onChange(label); setOpen(false); onSubmit?.(label); };
  const onKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive((a) => (items.length ? (a + 1) % items.length : -1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => (items.length ? (a <= 0 ? items.length - 1 : a - 1) : -1)); }
    else if (e.key === 'Enter') { if (open && active >= 0 && items[active]) { e.preventDefault(); pick(items[active].label); } else { setOpen(false); onSubmit?.(value); } }
    else if (e.key === 'Escape') setOpen(false);
  };
  const show = open && items.length > 0;
  const glass = variant === 'glass';

  return (
    <div ref={wrap} className={`relative w-full max-w-2xl ${className}`}>
      <label htmlFor={id} className="sr-only">{label}</label>
      <div className={glass ? 'group flex items-center gap-1 rounded-2xl border border-white/25 border-b-2 border-b-accent-500 bg-white/10 p-1.5 pl-4 backdrop-blur-md transition focus-within:bg-white/15 focus-within:ring-2 focus-within:ring-accent-400/60' : 'group flex items-center gap-2 rounded-full bg-white p-1 pl-1.5 shadow-[0_10px_30px_-10px_rgb(11_26_61/0.45)] ring-1 ring-brand-100 transition focus-within:ring-4 focus-within:ring-accent-500/40'}>
        {glass ? <Search size={20} className="mr-2 shrink-0 text-accent-400" aria-hidden="true" /> : <span className="hdr-grad grid h-8 w-8 shrink-0 place-items-center rounded-full text-white shadow-md" aria-hidden="true"><Search size={15} /></span>}
        <input
          id={id} type="text" role="combobox" aria-expanded={show} aria-controls={listId} aria-autocomplete="list" aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          autoComplete="off" spellCheck="false" value={value} placeholder={placeholder}
          onChange={(e) => { onChange(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)} onKeyDown={onKey}
          className={`min-w-0 flex-1 bg-transparent py-2 text-[0.95rem] font-medium sm:py-1 sm:text-sm placeholder:font-normal focus:outline-none ${glass ? 'text-white placeholder:text-white/50 sm:text-base' : 'text-brand-900 placeholder:text-slate-400'}`}
        />
        {value && <button type="button" aria-label="Clear search" onClick={() => { onChange(''); setOpen(true); document.getElementById(id)?.focus(); }} className={`grid h-8 w-8 shrink-0 place-items-center rounded-full transition ${glass ? 'text-white/60 hover:bg-white/15 hover:text-white' : 'text-slate-400 hover:bg-slate-100 hover:text-brand-700'}`}><X size={16} /></button>}
        <button type="button" onClick={() => { setOpen(false); onSubmit?.(value); }} className={glass ? 'shrink-0 rounded-xl bg-accent-500 px-4 py-2.5 text-xs font-extrabold uppercase tracking-wide text-white shadow-lg transition hover:bg-accent-400 sm:px-6' : 'hdr-grad hidden shrink-0 rounded-full px-5 py-2 text-xs font-extrabold uppercase tracking-wide text-white shadow-md transition hover:brightness-110 sm:block'}>{glass ? 'Find guides' : 'Search'}</button>
      </div>

      {show && (
        <div className="absolute inset-x-0 top-full z-40 mt-2 overflow-hidden rounded-3xl bg-white p-2 shadow-[0_30px_60px_-15px_rgb(11_26_61/0.5)] ring-1 ring-brand-100">
          <p className="flex items-center gap-1.5 px-3 pb-1 pt-2 text-[0.68rem] font-extrabold uppercase tracking-[0.14em] text-slate-400">
            <TrendingUp size={12} className="text-accent-500" aria-hidden="true" />{term ? 'Suggestions' : 'Popular searches'}
          </p>
          <ul id={listId} role="listbox" aria-label="Search suggestions">
            {items.map((o, i) => {
              const Icon = KIND_ICON[o.kind] || Search;
              return (
                <li key={`${o.kind}-${o.label}`} id={`${listId}-${i}`} role="option" aria-selected={i === active}>
                  <button type="button" tabIndex={-1} onMouseDown={(e) => e.preventDefault()} onMouseEnter={() => setActive(i)} onClick={() => pick(o.label)} className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition ${i === active ? 'bg-gradient-to-r from-accent-50 to-brand-50' : 'hover:bg-brand-50'}`}>
                    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl transition ${i === active ? 'hdr-grad text-white' : 'bg-brand-50 text-brand-600'}`}><Icon size={15} aria-hidden="true" /></span>
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold text-brand-800"><Highlight text={o.label} term={term} /></span>
                    {o.kind !== 'topic' && <span className="shrink-0 rounded-full bg-brand-50 px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-wider text-slate-500">{o.kind}</span>}
                    {i === active && <CornerDownLeft size={14} className="shrink-0 text-accent-500" aria-hidden="true" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
