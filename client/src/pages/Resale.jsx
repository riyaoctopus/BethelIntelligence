import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Building2, ChevronRight, Home, LayoutGrid, MapPin, Rows3, Search, SearchX, SlidersHorizontal, Trees, X } from 'lucide-react';
import { useApi } from '../lib/api.js';
import { lockScroll } from '../lib/scrollLock.js';
import Seo from '../components/Seo.jsx';
import Select from '../components/Select.jsx';
import ResaleCard from '../components/ResaleCard.jsx';

const KINDS = [['all', 'All homes', LayoutGrid], ['Apartment', 'Apartments', Building2], ['Villa', 'Villas', Home], ['Plot', 'Plots', Trees]];
const BUDGETS = [
  { value: 'all', label: 'Any budget', min: 0, max: Infinity },
  { value: 'u75', label: 'Under ₹75 Lakhs', min: 0, max: 75e5 },
  { value: '75-125', label: '₹75 L – ₹1.25 Cr', min: 75e5, max: 125e5 },
  { value: '125-200', label: '₹1.25 – 2 Cr', min: 125e5, max: 2e7 },
  { value: '200-350', label: '₹2 – 3.5 Cr', min: 2e7, max: 35e6 },
  { value: 'o350', label: 'Above ₹3.5 Cr', min: 35e6, max: Infinity },
];
const SORTS = [
  { value: 'new', label: 'Recently updated' },
  { value: 'low', label: 'Price: low to high' },
  { value: 'high', label: 'Price: high to low' },
  { value: 'area', label: 'Largest first' },
];
const PAGE = 12;

const FURNISH = ['Fully Furnished', 'Semi Furnished', 'Unfurnished'];
const FACING = ['East', 'West', 'North', 'South'];
const POSSESSION = ['Ready to Move-in', 'Under Construction', 'A living Society'];
const AMENITIES = ['Swimming Pool', 'Gymnasium', 'Clubhouse', "Kids' Play Area", '24/7 Security', 'Power Backup'];

// one row of a single-choice list, with the number of homes it would show
function Choice({ on, label, count, onClick }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} disabled={!on && count === 0} className="group flex w-full items-center gap-2.5 rounded-lg py-1 text-left text-sm transition disabled:opacity-40">
      <span className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border-2 transition ${on ? 'border-accent-500' : 'border-brand-200 group-hover:border-accent-400'}`} aria-hidden="true">{on && <span className="h-2 w-2 rounded-full bg-accent-500" />}</span>
      <span className={`min-w-0 flex-1 truncate ${on ? 'font-bold text-brand-900' : 'font-medium text-brand-700'}`}>{label}</span>
      <span className="text-xs tabular-nums text-slate-400">{count}</span>
    </button>
  );
}

const Group = ({ title, children }) => (
  <fieldset className="min-w-0 border-t border-brand-100 pt-4">
    <legend className="float-left mb-2 w-full font-resale text-sm font-semibold text-brand-900">{title}</legend>
    <div className="clear-both">{children}</div>
  </fieldset>
);

export default function Resale() {
  const { data, error, loading } = useApi('/api/resale');
  const [params, setParams] = useSearchParams();
  const [sheet, setSheet] = useState(false);
  const [view, setView] = useState('grid');
  const [focus, setFocus] = useState(false);
  const [shown, setShown] = useState(PAGE);
  const results = useRef(null);
  useEffect(() => {
    if (!sheet) return undefined;
    const unlock = lockScroll('sheet');
    const key = (e) => e.key === 'Escape' && setSheet(false);
    document.addEventListener('keydown', key);
    return () => { unlock(); document.removeEventListener('keydown', key); };
  }, [sheet]);
  const get = (k, d = 'all') => params.get(k) || d;
  const q = get('q', '');
  const kind = get('type');
  const beds = get('bhk');
  const budget = get('budget');
  const area = get('area');
  const furnish = get('furnishing');
  const sort = get('sort', 'new');
  const facing = get('facing');
  const possession = get('possession');
  const amenityParam = get('amenities', '');
  const amenities = useMemo(() => (amenityParam ? amenityParam.split(',') : []), [amenityParam]);

  // filters live in the URL, so "back" from a home returns to the same results
  const set = useCallback((key, value) => {
    setShown(PAGE);
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (!value || value === 'all' || (key === 'sort' && value === 'new')) next.delete(key);
      else next.set(key, value);
      return next;
    }, { replace: true, preventScrollReset: true });
  }, [setParams]);
  const clear = () => { setShown(PAGE); setParams({}, { replace: true, preventScrollReset: true }); };

  const pool = useMemo(() => data?.items || [], [data]);
  const places = useMemo(() => {
    const m = new Map();
    for (const p of pool) m.set(p.locality, (m.get(p.locality) || 0) + 1);
    return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [pool]);

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    const b = BUDGETS.find((x) => x.value === budget) || BUDGETS[0];
    const out = pool.filter((p) =>
      (kind === 'all' || p.kind === kind) &&
      (beds === 'all' || (beds === '4' ? p.beds >= 4 : String(p.beds) === beds)) &&
      (area === 'all' || p.locality === area) &&
      (furnish === 'all' || p.furnishing === furnish) &&
      (facing === 'all' || p.facing === facing) &&
      (possession === 'all' || p.availability === possession) &&
      amenities.every((a) => p.amenities.includes(a)) &&
      p.price >= b.min && p.price < b.max &&
      (!term || `${p.title} ${p.address} ${p.propertyType}`.toLowerCase().includes(term)));
    const by = { low: (x, y) => x.price - y.price, high: (x, y) => y.price - x.price, area: (x, y) => y.areaSqft - x.areaSqft, new: (x, y) => y.updatedAt.localeCompare(x.updatedAt) };
    return out.sort(by[sort] || by.new);
  }, [pool, q, kind, beds, budget, area, furnish, facing, possession, amenities, sort]);

  const suggestions = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return [];
    const names = [...places.map(([n]) => n), ...pool.map((p) => p.title)];
    return [...new Set(names)].filter((n) => n.toLowerCase().includes(term) && n.toLowerCase() !== term).slice(0, 6);
  }, [q, places, pool]);

  const active = [
    q && ['q', `“${q}”`],
    kind !== 'all' && ['type', kind],
    beds !== 'all' && ['bhk', beds === '4' ? '4+ BHK' : `${beds} BHK`],
    budget !== 'all' && ['budget', BUDGETS.find((x) => x.value === budget)?.label],
    area !== 'all' && ['area', area],
    furnish !== 'all' && ['furnishing', furnish],
    facing !== 'all' && ['facing', `${facing} facing`],
    possession !== 'all' && ['possession', possession],
    amenities.length > 0 && ['amenities', amenities.join(', ')],
  ].filter(Boolean);

  const inKind = useMemo(() => (kind === 'all' ? pool : pool.filter((p) => p.kind === kind)), [pool, kind]);
  const toTop = () => { if (results.current && results.current.getBoundingClientRect().top < 0) results.current.scrollIntoView({ behavior: 'smooth' }); };
  const choose = (key, value) => { set(key, value); toTop(); };
  const sideCount = active.filter(([k]) => ['furnishing', 'facing', 'possession', 'amenities'].includes(k)).length;

  // only what the search panel and the type buttons do not already offer; used by the left column and the bottom sheet
  const toggleAmenity = (a) => choose('amenities', (amenities.includes(a) ? amenities.filter((x) => x !== a) : [...amenities, a]).join(','));
  const pill = (on) => `rounded-xl px-2 text-sm font-bold transition disabled:opacity-40 ${on ? 'bg-brand-900 text-white' : 'bg-brand-50 text-brand-800 hover:bg-brand-100'}`;
  const filters = (
    <div className="space-y-4">
      <Group title="Furnishing">
        {['all', ...FURNISH].map((f) => <Choice key={f} label={f === 'all' ? 'Any' : f} on={furnish === f} onClick={() => choose('furnishing', f)} count={f === 'all' ? inKind.length : inKind.filter((p) => p.furnishing === f).length} />)}
      </Group>
      <Group title="Facing">
        <div className="grid grid-cols-4 gap-1.5">
          {FACING.map((f) => <button key={f} type="button" aria-pressed={facing === f} onClick={() => choose('facing', facing === f ? 'all' : f)} disabled={facing !== f && !inKind.some((p) => p.facing === f)} className={`h-9 ${pill(facing === f)}`}>{f}</button>)}
        </div>
      </Group>
      <Group title="Possession">
        {['all', ...POSSESSION].map((v) => <Choice key={v} label={v === 'all' ? 'Any' : v} on={possession === v} onClick={() => choose('possession', v)} count={v === 'all' ? inKind.length : inKind.filter((p) => p.availability === v).length} />)}
      </Group>
      <Group title="Amenities">
        <div className="flex flex-wrap gap-1.5">
          {AMENITIES.map((a) => <button key={a} type="button" aria-pressed={amenities.includes(a)} onClick={() => toggleAmenity(a)} className={`h-8 !px-3 !text-xs ${pill(amenities.includes(a))}`}>{a}</button>)}
        </div>
      </Group>
    </div>
  );

  return (
    <div className="theme-resale bg-surface">
      <Seo title="Resale Properties in Bangalore" description="Resale apartments, villas and plots in Bangalore with photos, price and size. Search by locality, budget and BHK." />

      {/* tall hero: a full-width photo with the main search on it */}
      <section className="relative z-40 flex items-center">
        <div className="absolute inset-0 overflow-hidden bg-brand-900" aria-hidden="true">
          <img src="/uploads/2023/11/b3-1400w.webp" alt="" fetchPriority="high" className="h-full w-full object-cover" />
          <span className="absolute inset-0 bg-gradient-to-b from-brand-900/70 via-brand-900/55 to-brand-900/90" />
        </div>
        <div className="container-x relative w-full py-7 text-center sm:py-9">
          <nav aria-label="Breadcrumb" className="flex items-center justify-center gap-1.5 text-xs text-white/70"><Link to="/" className="hover:text-white">Home</Link><ChevronRight size={12} aria-hidden="true" /><span className="text-accent-400">Resale Properties</span></nav>
          <h1 className="mx-auto mt-3 max-w-3xl font-resale text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl">Find your <span className="text-accent-400">resale</span> home</h1>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">Apartments, villas and plots in Bengaluru, with real photos.</p>

          <form className="relative mx-auto mt-5 grid max-w-4xl grid-cols-2 gap-3 rounded-3xl bg-white p-4 text-left shadow-2xl lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-end" role="search" onSubmit={(e) => { e.preventDefault(); setFocus(false); results.current?.scrollIntoView({ behavior: 'smooth' }); }}>
            <div className="relative col-span-2 min-w-0 lg:col-span-1">
              <label htmlFor="resale-q" className="mb-1.5 block text-[0.68rem] font-extrabold uppercase tracking-[0.14em] text-slate-500">Locality or project</label>
              <Search size={17} className="pointer-events-none absolute bottom-[0.95rem] left-3.5 text-accent-500" aria-hidden="true" />
              <input id="resale-q" autoComplete="off" value={q} onChange={(e) => set('q', e.target.value)} onFocus={() => setFocus(true)} onBlur={() => setTimeout(() => setFocus(false), 150)} placeholder="Where do you want to live?" className="h-12 w-full rounded-2xl border border-brand-100 bg-white pl-10 pr-10 text-sm font-semibold text-brand-900 outline-none transition placeholder:font-medium placeholder:text-slate-400 focus:ring-2 focus:ring-accent-500" />
              {q && <button type="button" aria-label="Clear search" onClick={() => set('q', '')} className="absolute bottom-2 right-2 grid h-8 w-8 place-items-center rounded-full text-slate-400 hover:bg-brand-100"><X size={15} aria-hidden="true" /></button>}
              {focus && suggestions.length > 0 && (
                <ul className="absolute inset-x-0 top-full z-40 mt-2 overflow-hidden rounded-2xl bg-white p-1.5 shadow-2xl ring-1 ring-brand-100">
                  {suggestions.map((t) => <li key={t}><button type="button" onClick={() => { set('q', t); setFocus(false); }} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-brand-800 hover:bg-brand-50"><MapPin size={14} className="shrink-0 text-accent-500" aria-hidden="true" /><span className="truncate">{t}</span></button></li>)}
                </ul>
              )}
            </div>
            <Select tone="light" label="Bedrooms" value={beds} onChange={(v) => set('bhk', v)} options={[['all', 'Any'], ['1', '1 BHK'], ['2', '2 BHK'], ['3', '3 BHK'], ['4', '4+ BHK']].map(([value, label]) => ({ value, label }))} className="min-w-0 [&>button]:!h-12 [&>button]:!py-0 [&>button]:!pl-4" />
            <Select tone="light" label="Budget" value={budget} onChange={(v) => set('budget', v)} options={BUDGETS} className="min-w-0 [&>button]:!h-12 [&>button]:!py-0 [&>button]:!pl-4" />
            <button type="submit" className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-accent-500 px-8 text-sm font-bold text-white transition hover:bg-accent-600 col-span-2 lg:col-span-1"><Search size={17} aria-hidden="true" />Search</button>
          </form>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:justify-center">
            {places.filter(([n]) => n !== 'Bengaluru').slice(0, 5).map(([n], i) => (
              <button key={n} type="button" aria-pressed={area === n} onClick={() => { set('area', area === n ? '' : n); results.current?.scrollIntoView({ behavior: 'smooth' }); }} className={`truncate rounded-full border px-4 py-2 text-xs font-bold backdrop-blur transition sm:py-1.5 ${i === 4 ? 'hidden sm:block' : ''} ${area === n ? 'border-accent-500 bg-accent-500 text-white' : 'border-white/30 bg-white/10 text-white hover:bg-white/25'}`}>{n}</button>
            ))}
          </div>
        </div>
      </section>

      {/* command bar: type, sort and view stay with you while scrolling */}
      <div className="sticky top-[4.25rem] z-30 border-b border-brand-100 bg-white/90 backdrop-blur-md">
        <div className="container-x flex items-center gap-2 py-2.5 sm:gap-3">
          <div role="group" aria-label="Property type" className="grid min-w-0 flex-1 grid-cols-4 gap-1.5 py-0.5 sm:no-scrollbar sm:flex sm:gap-2 sm:overflow-x-auto">
            {KINDS.map(([id, label, Icon]) => (
              <button key={id} type="button" aria-pressed={kind === id} onClick={() => choose('type', id)} className={`inline-flex h-11 min-w-0 flex-col items-center justify-center whitespace-nowrap rounded-2xl text-[0.7rem] font-bold leading-tight transition sm:h-9 sm:shrink-0 sm:flex-row sm:gap-2 sm:rounded-full sm:px-4 sm:text-sm ${kind === id ? 'bg-accent-500 text-white' : 'bg-white text-brand-800 ring-1 ring-brand-100 hover:ring-accent-400'}`}>
                <Icon size={15} className="hidden sm:block" aria-hidden="true" />{label}<span className={`text-[0.65rem] sm:text-xs ${kind === id ? 'text-white/75' : 'text-slate-400'}`}>{id === 'all' ? pool.length : pool.filter((p) => p.kind === id).length}</span>
              </button>
            ))}
          </div>
          <button type="button" aria-label="Back to search" onClick={() => { window.scrollTo({ top: 0, behavior: 'smooth' }); document.getElementById('resale-q')?.focus({ preventScroll: true }); }} className="hidden h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-800 ring-1 ring-brand-100 transition hover:bg-brand-100 sm:grid"><Search size={17} aria-hidden="true" /></button>
          <button type="button" onClick={() => setSheet(true)} aria-haspopup="dialog" aria-expanded={sheet} className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-900 text-white lg:hidden" aria-label="Filters">
            <SlidersHorizontal size={17} aria-hidden="true" />
            {sideCount > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-5 w-5 place-items-center rounded-full bg-accent-500 text-[0.65rem] font-bold">{sideCount}</span>}
          </button>
          <Select variant="pill" tone="light" label="Sort" value={sort} onChange={(v) => choose('sort', v)} options={SORTS} className="hidden shrink-0 sm:block [&>button]:!h-11" />
          <div role="group" aria-label="Layout" className="hidden shrink-0 rounded-full bg-brand-50 p-1 ring-1 ring-brand-100 md:flex">
            {[['grid', LayoutGrid, 'Grid view'], ['list', Rows3, 'List view']].map(([v, Icon, label]) => (
              <button key={v} type="button" aria-label={label} aria-pressed={view === v} onClick={() => setView(v)} className={`grid h-9 w-9 place-items-center rounded-full transition ${view === v ? 'bg-brand-900 text-white' : 'text-brand-600 hover:bg-white'}`}><Icon size={16} aria-hidden="true" /></button>
            ))}
          </div>
        </div>
      </div>

      <div ref={results} className="container-x scroll-mt-32 pb-16 pt-5 sm:pb-24">
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
          <aside aria-label="Filters" className="no-scrollbar sticky top-[9rem] hidden max-h-[calc(100vh-9.75rem)] self-start overflow-y-auto rounded-3xl bg-white p-5 ring-1 ring-brand-100 lg:block">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-resale text-base font-bold text-brand-900"><SlidersHorizontal size={16} className="text-accent-500" aria-hidden="true" />Filters</h2>
              {active.length > 0 && <button type="button" onClick={clear} className="text-xs font-bold text-accent-600 underline underline-offset-4">Clear all</button>}
            </div>
            {filters}
          </aside>

          <section className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="mr-1 font-resale text-base font-semibold text-brand-900" aria-live="polite">{loading ? 'Loading homes…' : `${list.length} ${list.length === 1 ? 'home' : 'homes'}`}</p>
              {active.map(([k, label]) => (
                <button key={k} type="button" onClick={() => set(k, '')} className="inline-flex items-center gap-1.5 rounded-full bg-white py-1 pl-3 pr-1.5 text-xs font-bold text-brand-800 ring-1 ring-brand-200 transition hover:ring-accent-500">{label}<span className="grid h-5 w-5 place-items-center rounded-full bg-accent-500 text-white"><X size={11} aria-hidden="true" /></span><span className="sr-only">remove filter</span></button>
              ))}
              <Select variant="pill" tone="light" label="Sort" value={sort} onChange={(v) => choose('sort', v)} options={SORTS} className="ml-auto sm:hidden" />
            </div>

            {error && <p className="mt-6 rounded-2xl bg-white p-8 text-center text-brand-800 ring-1 ring-brand-100">We could not load the homes. Please refresh the page.</p>}
            {loading && <ul className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((i) => <li key={i} className="h-[29rem] animate-pulse rounded-[1.75rem] bg-brand-100" />)}</ul>}
            {!loading && !error && list.length === 0 && (
              <div className="mt-6 rounded-3xl bg-white p-10 text-center ring-1 ring-brand-100">
                <SearchX size={38} className="mx-auto text-brand-300" aria-hidden="true" />
                <p className="mt-3 font-resale text-lg font-semibold text-brand-900">No home matches these filters</p>
                <button type="button" onClick={clear} className="mt-4 rounded-full bg-brand-900 px-5 py-2.5 text-sm font-bold text-white">Clear filters</button>
              </div>
            )}
            {list.length > 0 && (
              <ul className={`mt-4 grid grid-cols-[minmax(0,1fr)] gap-5 ${view === 'list' ? '' : 'sm:grid-cols-2 xl:grid-cols-3'}`}>
                {list.slice(0, shown).map((p) => <li key={p.id} className="min-w-0"><ResaleCard p={p} base={data.imageBase} view={view} /></li>)}
              </ul>
            )}
            {list.length > shown && (
              <div className="mt-10 flex flex-col items-center gap-3">
                <span className="h-1.5 w-48 overflow-hidden rounded-full bg-brand-100" aria-hidden="true"><span className="block h-full rounded-full bg-accent-500" style={{ width: `${(shown / list.length) * 100}%` }} /></span>
                <button type="button" onClick={() => setShown((n) => n + PAGE)} className="rounded-full border-2 border-brand-900 px-7 py-3 text-sm font-bold text-brand-900 transition hover:bg-brand-900 hover:text-white">Show more homes ({list.length - shown} left)</button>
              </div>
            )}
          </section>
        </div>
      </div>

      {sheet && (
        <div className="fixed inset-0 z-[90] flex items-end justify-center lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <button type="button" aria-label="Close filters" tabIndex={-1} onClick={() => setSheet(false)} className="absolute inset-0 animate-pop bg-brand-900/70 backdrop-blur-sm" />
          <div className="sheet-up relative flex max-h-[85dvh] w-full max-w-lg flex-col rounded-t-[1.75rem] bg-white">
            <div className="flex shrink-0 items-center justify-between px-5 pb-3 pt-4">
              <h2 className="font-resale text-lg font-bold text-brand-900">Filters</h2>
              <button type="button" onClick={() => setSheet(false)} aria-label="Close filters" className="grid h-9 w-9 place-items-center rounded-full bg-brand-50 text-brand-900"><X size={18} aria-hidden="true" /></button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5">{filters}</div>
            <div className="flex shrink-0 gap-3 border-t border-brand-100 px-5 py-3.5">
              <button type="button" onClick={clear} disabled={!active.length} className="rounded-full px-4 py-3 text-sm font-bold text-brand-700 disabled:opacity-40">Clear all</button>
              <button type="button" onClick={() => setSheet(false)} className="flex-1 rounded-full bg-brand-900 px-5 py-3 text-sm font-bold text-white">Show {list.length} homes</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
