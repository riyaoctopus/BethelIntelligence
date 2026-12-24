import { useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { SearchX, RotateCcw, SlidersHorizontal, Building2, Home, Trees, LayoutGrid, Compass, MapPin, IndianRupee, ArrowUpDown } from 'lucide-react';
import SearchBox from '../components/SearchBox.jsx';
import FilterSheet, { FilterButton } from '../components/FilterSheet.jsx';
import Select from '../components/Select.jsx';
import { ChipGroup, ResultsBar } from '../components/FilterBits.jsx';
import { useApi } from '../lib/api.js';
import PageBanner from '../components/PageBanner.jsx';
import NewLaunchCard from '../components/NewLaunchCard.jsx';
import Reveal from '../components/Reveal.jsx';
import Seo from '../components/Seo.jsx';
import { budgetRanges } from '../lib/format.js';

const PAGE = 12;
const tabs = [
  { value: 'all', label: 'All', icon: LayoutGrid },
  { value: 'apartment', label: 'Apartments / Flats', icon: Building2 },
  { value: 'villa', label: 'Villas / Houses', icon: Home },
  { value: 'plot', label: 'Plots / Land', icon: Trees },
];
const zoneLabel = (z) => String(z || '').replace(/\s*zone$/i, ' BLR').trim();

export default function NewLaunches() {
  const { data, loading, error } = useApi('/api/new-launches');
  const [params, setParams] = useSearchParams();
  const [visible, setVisible] = useState(PAGE);
  const [showFilters, setShowFilters] = useState(false);

  const f = {
    category: params.get('category') || 'all',
    q: params.get('q') || '',
    zone: params.get('zone') || '',
    location: params.get('location') || '',
    budget: params.get('budget') || '',
    sort: params.get('sort') || 'default',
  };
  const set = (patch) => {
    const next = { ...f, ...patch };
    if ('zone' in patch) next.location = '';
    const sp = new URLSearchParams();
    if (next.category !== 'all') sp.set('category', next.category);
    ['q', 'zone', 'location', 'budget'].forEach((k) => next[k] && sp.set(k, next[k]));
    if (next.sort !== 'default') sp.set('sort', next.sort);
    setParams(sp, { replace: true });
    setVisible(PAGE);
  };

  const all = data || [];
  const zones = useMemo(() => [...new Set(all.map((p) => p.zone).filter(Boolean))].sort(), [all]);
  const locations = useMemo(() => [...new Set(all.filter((p) => !f.zone || p.zone === f.zone).map((p) => p.locality).filter(Boolean))].sort(), [all, f.zone]);

  const suggest = useMemo(() => all.flatMap((p) => [
    { label: p.name, kind: 'project' },
    ...(p.developer ? [{ label: p.developer, kind: 'developer' }] : []),
    ...(p.locality ? [{ label: p.locality, kind: 'location' }] : []),
  ]), [all]);
  const popular = useMemo(() => {
    const n = {};
    all.forEach((p) => { if (p.locality) n[p.locality] = (n[p.locality] || 0) + 1; });
    return Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([l]) => l);
  }, [all]);

  const results = useMemo(() => {
    const term = f.q.trim().toLowerCase();
    const range = budgetRanges.find((b) => b.value === f.budget);
    let r = all.filter((p) => {
      if (f.category !== 'all' && p.category !== f.category) return false;
      if (f.zone && p.zone !== f.zone) return false;
      if (f.location && p.locality !== f.location) return false;
      if (term && !`${p.name} ${p.location} ${p.developer}`.toLowerCase().includes(term)) return false;
      if (range && !(p.price != null && p.price >= range.min && p.price < range.max)) return false;
      return true;
    });
    if (f.sort === 'price-asc' || f.sort === 'price-desc') {
      const dir = f.sort === 'price-asc' ? 1 : -1;
      r = [...r].sort((a, b) => (a.price == null ? 1 : b.price == null ? -1 : (a.price - b.price) * dir));
    } else r = [...r].sort((a, b) => Number(b.featured) - Number(a.featured));
    return r;
  }, [all, f.category, f.q, f.zone, f.location, f.budget, f.sort]); // eslint-disable-line react-hooks/exhaustive-deps

  const chips = [
    f.category !== 'all' && { key: 'c', label: tabs.find((t) => t.value === f.category)?.label, onRemove: () => set({ category: 'all' }) },
    f.zone && { key: 'z', label: zoneLabel(f.zone), onRemove: () => set({ zone: '' }) },
    f.location && { key: 'l', label: f.location, onRemove: () => set({ location: '' }) },
    f.budget && { key: 'b', label: budgetRanges.find((b) => b.value === f.budget)?.label, onRemove: () => set({ budget: '' }) },
    f.q && { key: 'q', label: `“${f.q}”`, onRemove: () => set({ q: '' }) },
  ].filter(Boolean);
  const active = f.category !== 'all' || f.q || f.zone || f.location || f.budget || f.sort !== 'default';

  return (
    <div className="theme-launch">
      <Seo title="New Launch Properties" description="Browse apartments, villas and plots from the latest new launches in Bengaluru." />
      <PageBanner title="New Launch Properties" subtitle="Browse apartments, villas and plots from the latest launches." crumbs={[{ label: 'New Launch Properties' }]} slides={['/uploads/2023/10/g1-1.jpg', '/uploads/2023/11/b3-1400w.webp']} waveColor="#f6f8fc" />

      <section className="relative isolate overflow-clip bg-[linear-gradient(180deg,#f6f8fc,#ffffff_70%)] pb-16 pt-6 sm:pb-24">
        <span className="pointer-events-none absolute -left-24 top-20 -z-10 h-80 w-80 rounded-full bg-accent-500/10 blur-3xl" aria-hidden="true" />
        <span className="pointer-events-none absolute -right-24 top-96 -z-10 h-96 w-96 rounded-full bg-brand-500/10 blur-3xl" aria-hidden="true" />
        <div className="container-x">
          <div className="relative z-40 mb-8 rounded-3xl bg-[linear-gradient(160deg,var(--color-brand-900),var(--color-brand-700))] p-4 shadow-2xl shadow-brand-900/30 sm:rounded-[1rem] sm:rounded-br-[4rem] sm:rounded-tl-[4rem] sm:p-8">
            <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl sm:rounded-[2rem]" aria-hidden="true">
              <span className="deco-grid absolute inset-0 opacity-30" />
              <span className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-accent-500/30 blur-3xl" />
              <span className="absolute -bottom-24 -left-10 h-56 w-56 rounded-full bg-brand-400/30 blur-3xl" />
            </div>

            <div className="relative">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-accent-400">Find your new home</p>
              <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">Search new launches</h2>
            </div>

            <SearchBox id="nl-search" label="Search new launches" value={f.q} onChange={(v) => set({ q: v })} placeholder="Project, developer or location" options={suggest} popular={popular} className="relative z-30 mt-5" />

            <div role="tablist" aria-label="Property type" className="relative z-10 mt-4 grid grid-cols-2 gap-2 sm:mt-5 sm:flex sm:flex-wrap sm:gap-2.5">
              {tabs.map((t) => {
                const on = f.category === t.value;
                const n = t.value === 'all' ? all.length : all.filter((p) => p.category === t.value).length;
                return (
                  <button key={t.value} type="button" role="tab" aria-selected={on} onClick={() => set({ category: t.value })} className={`inline-flex min-w-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2 py-2.5 text-xs font-bold transition sm:shrink-0 sm:gap-2 sm:px-5 sm:text-sm ${on ? 'hdr-grad text-white shadow-lg shadow-black/30' : 'border border-white/15 bg-white/10 text-white/90 hover:-translate-y-0.5 hover:bg-white/20'}`}><t.icon size={15} className="hidden shrink-0 min-[400px]:block" aria-hidden="true" />{t.label}{!loading && <span className={`rounded-full px-1.5 text-xs font-extrabold ${on ? 'bg-white/25' : 'bg-white/15 text-white/80'}`}>{n}</span>}</button>
                );
              })}
            </div>
            <FilterButton onClick={() => setShowFilters(true)} open={showFilters} count={[f.zone, f.location, f.budget].filter(Boolean).length} className="mt-2" />

            <FilterSheet open={showFilters} onClose={() => setShowFilters(false)} title="Filter new launches" hasActive={chips.length > 0} onClear={() => setParams({}, { replace: true })} resultsText={loading ? 'Show results' : `Show ${results.length} ${results.length === 1 ? 'new launch' : 'new launches'}`} className="lg:grid-cols-[1fr_1fr_16rem]">
              <ChipGroup label="Area" icon={Compass} value={f.zone} onChange={(v) => set({ zone: v })} options={zones.map((z) => ({ value: z, label: zoneLabel(z), count: all.filter((p) => p.zone === z).length }))} />
              <ChipGroup label="Budget" icon={IndianRupee} value={f.budget} onChange={(v) => set({ budget: v })} options={budgetRanges.map((b) => ({ value: b.value, label: b.label }))} />
              <Select label="Locality" icon={MapPin} searchable searchPlaceholder="Search locality" value={f.location} onChange={(v) => set({ location: v })} options={[{ value: '', label: 'All localities' }, ...locations.map((l) => ({ value: l, label: l, count: all.filter((p) => p.locality === l).length }))]} />
            </FilterSheet>
          </div>

          <ResultsBar count={loading ? '…' : results.length} noun={results.length === 1 ? 'new launch' : 'new launches'} onClear={() => setParams({}, { replace: true })} chips={chips}>
            <Select variant="pill" tone="light" label="Sort" icon={ArrowUpDown} value={f.sort} onChange={(v) => set({ sort: v })} options={[{ value: 'default', label: 'Featured' }, { value: 'price-asc', label: 'Price: Low to High' }, { value: 'price-desc', label: 'Price: High to Low' }]} />
          </ResultsBar>

          {loading && <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <div key={i} className="h-96 animate-pulse rounded-2xl bg-brand-50" />)}</div>}
          {error && <p className="rounded-xl bg-red-50 p-6 text-center text-red-600">Could not load properties. Please refresh the page.</p>}
          {!loading && !error && results.length === 0 && (
            <div className="rounded-2xl bg-brand-50 p-12 text-center"><SearchX size={40} className="mx-auto text-brand-300" aria-hidden="true" /><p className="mt-3 font-display text-xl font-bold text-brand-800">No properties match your filters</p><button type="button" onClick={() => setParams({}, { replace: true })} className="btn-brand mt-5">Clear filters</button></div>
          )}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {results.slice(0, visible).map((p, i) => <NewLaunchCard key={p.id} property={p} index={i} />)}
          </div>
          {results.length > visible && <div className="mt-10 text-center"><button type="button" onClick={() => setVisible((v) => v + PAGE)} className="btn-brand">Load more ({results.length - visible} more)</button></div>}
        </div>
      </section>

      <Reveal as="section" className="relative isolate overflow-hidden bg-[linear-gradient(135deg,var(--color-accent-500),var(--color-accent-600)_45%,var(--color-brand-600))] py-14 text-center text-white sm:py-16">
        <span className="deco-grid pointer-events-none absolute inset-0 -z-10 opacity-40" aria-hidden="true" />
        <div className="container-x">
          <h2 className="font-display text-2xl font-bold sm:text-3xl">Can't find what you are looking for?</h2>
          <p className="mx-auto mt-3 max-w-xl text-white/90">Tell us your budget and preferred location. We will shortlist the best new launches for you.</p>
          <Link to="/contact-us" className="btn mt-6 bg-white text-brand-800 hover:bg-brand-50">Contact Us</Link>
        </div>
      </Reveal>
    </div>
  );
}
