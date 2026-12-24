import { X, RotateCcw } from 'lucide-react';

// A labelled row of single-choice chips. Clicking the selected chip clears it.
// tone "dark" is for the navy filter panel.
export function ChipGroup({ label, options, value, onChange, tone = 'dark', icon: Icon, wrap = false }) {
  const dark = tone === 'dark';
  return (
    <div className="min-w-0">
      <p className={`mb-2 flex items-center gap-1.5 text-[0.68rem] font-extrabold uppercase tracking-[0.14em] ${dark ? 'text-white/60' : 'text-slate-500'}`}>{Icon && <Icon size={12} aria-hidden="true" />}{label}</p>
      <div role="group" aria-label={label} className={wrap ? 'flex flex-wrap gap-2' : 'no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:-mx-1 sm:flex-wrap sm:overflow-visible sm:px-1 sm:pb-0'}>
        {options.map((o) => {
          const on = value === o.value;
          return (
            <button key={o.value} type="button" aria-pressed={on} onClick={() => onChange(on ? '' : o.value)}
              className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full text-sm gap-2 px-4 py-2 font-bold transition ${on ? 'hdr-grad text-white shadow-lg shadow-black/25' : dark ? 'border border-white/15 bg-white/10 text-white/90 hover:-translate-y-0.5 hover:bg-white/20' : 'border border-brand-100 bg-brand-50/60 text-brand-700 hover:-translate-y-0.5 hover:border-accent-400 hover:bg-white'}`}>
              {o.label}
              {o.count != null && <span className={`rounded-full px-1.5 text-xs font-extrabold ${on ? 'bg-white/25' : dark ? 'bg-white/15 text-white/80' : 'bg-white text-slate-500'}`}>{o.count}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// Result count, removable chips for every active filter, "clear all", and a slot (children) for the sort control.
export function ResultsBar({ count, noun, chips = [], onClear, children }) {
  return (
    <div className="relative z-[45] md:sticky md:top-[3.75rem] mb-8 flex flex-wrap items-center gap-x-3 gap-y-3 rounded-2xl border border-brand-100 bg-white/90 px-4 py-3 shadow-lg shadow-brand-900/5 backdrop-blur-md" aria-live="polite">
      <p className="min-w-0 shrink font-display text-base font-bold leading-tight text-brand-800 sm:text-lg"><span className="text-accent-600">{count}</span> {noun}</p>
      {chips.length > 0 && (
        <ul className="order-last flex w-full min-w-0 flex-wrap items-center gap-2 sm:order-none sm:w-auto sm:flex-1">
          {chips.map((c) => (
            <li key={c.key}>
              <button type="button" onClick={c.onRemove} aria-label={`Remove filter ${c.label}`} className="group inline-flex items-center gap-1.5 rounded-full bg-brand-50 py-1 pl-3 pr-1.5 text-xs font-bold text-brand-700 ring-1 ring-brand-100 transition hover:bg-accent-50 hover:text-accent-700">
                {c.label}<span className="grid h-5 w-5 place-items-center rounded-full bg-white text-slate-400 transition group-hover:bg-accent-500 group-hover:text-white"><X size={11} aria-hidden="true" /></span>
              </button>
            </li>
          ))}
          <li><button type="button" onClick={onClear} className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold text-slate-500 transition hover:text-accent-600"><RotateCcw size={12} aria-hidden="true" />Clear all</button></li>
        </ul>
      )}
      <div className="ml-auto flex shrink-0 items-center gap-2">{children}</div>
    </div>
  );
}
