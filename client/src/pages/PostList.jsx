import { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowRight, SearchX, Building2, Quote, MapPin, TrendingUp, Compass, BedDouble, ArrowUpDown, SlidersHorizontal, X, RotateCcw } from 'lucide-react';
import { useContent } from '../context/ContentContext.jsx';
import { useApi } from '../lib/api.js';
import PageBanner from '../components/PageBanner.jsx';
import PostCard from '../components/PostCard.jsx';
import GableCard from '../components/GableCard.jsx';
import { projectFacts } from '../lib/facts.js';
import Reveal from '../components/Reveal.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import Gallery from '../components/Gallery.jsx';
import Img from '../components/Img.jsx';
import Seo from '../components/Seo.jsx';
import SearchBox from '../components/SearchBox.jsx';
import Select from '../components/Select.jsx';
import { extractFacts } from '../lib/facts.js';
import { ClientsSay } from './Home.jsx';

const PAGE = 12;

// A row of equal segments on one dark track; pressing the chosen one clears it.
function Segments({ label, icon: Icon, options, value, onChange }) {
  return (
    <div className="min-w-0">
      <p className="mb-2 flex items-center gap-1.5 text-[0.68rem] font-extrabold uppercase tracking-[0.14em] text-white/60"><Icon size={13} aria-hidden="true" />{label}</p>
      <div role="group" aria-label={label} className="grid auto-cols-fr grid-flow-col gap-1 rounded-2xl bg-black/25 p-1.5 ring-1 ring-white/10">
        {options.map((o) => {
          const on = value === o.value;
          return (
            <button key={o.value} type="button" aria-pressed={on} onClick={() => onChange(on ? '' : o.value)} className={`h-11 min-w-0 whitespace-nowrap rounded-xl px-1 text-sm font-bold transition ${on ? 'bg-white text-brand-900 shadow-lg' : 'text-white hover:bg-white/10'}`}>{o.label}</button>
          );
        })}
      </div>
    </div>
  );
}

// Grid with location chips + search. Used by /property, /our-projects and /category/:slug
function Listing({ type, category, baseFor }) {
  const [params, setParams] = useSearchParams();
  const location = category || params.get('location') || '';
  const q = params.get('q') || '';
  const [visible, setVisible] = useState(PAGE);
  const query = type ? `?type=${type}` : '';
  const { data: posts, loading, error } = useApi(`/api/properties${query}`);
  const { data: cats } = useApi(`/api/categories${query}`);

  const facetOf = (p, icon) => extractFacts(p.summary).facts.find((x) => x.icon === icon)?.value || '';
  const enriched = useMemo(() => (posts || []).map((p) => ({ p, facing: facetOf(p, 'facing'), bhk: facetOf(p, 'bhk') })), [posts]);
  const facing = params.get('facing') || '';
  const bhk = params.get('bhk') || '';
  const sort = params.get('sort') || 'new';

  const results = useMemo(() => {
    let list = enriched.filter(({ p, facing: fa, bhk: bh }) => {
      if (location && !p.categories.some((c) => c.slug === location)) return false;
      if (facing && fa !== facing) return false;
      if (bhk && bh !== bhk) return false;
      if (q && !`${p.title} ${p.summary} ${p.categories.map((c) => c.name).join(' ')}`.toLowerCase().includes(q.toLowerCase())) return false;
      return true;
    }).map((x) => x.p);
    if (sort === 'old') list = [...list].sort((a, b) => String(a.date).localeCompare(String(b.date)));
    else if (sort === 'az') list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    else list = [...list].sort((a, b) => String(b.date).localeCompare(String(a.date)));
    return list;
  }, [enriched, location, facing, bhk, q, sort]);

  const count = (key, val) => enriched.filter((x) => x[key] === val).length;
  const facingOpts = useMemo(() => ['East', 'West', 'North', 'South'].filter((v) => enriched.some((x) => x.facing === v)).map((v) => ({ value: v, label: `${v} facing`, count: enriched.filter((x) => x.facing === v).length })), [enriched]);
  const bhkOpts = useMemo(() => [...new Set(enriched.map((x) => x.bhk).filter(Boolean))].sort().map((v) => ({ value: v, label: v, count: enriched.filter((x) => x.bhk === v).length })), [enriched]);

  const suggest = useMemo(() => [
    ...(cats || []).map((c) => ({ label: c.name, kind: 'location' })),
    ...(posts || []).map((p) => ({ label: p.title, kind: 'project' })),
  ], [cats, posts]);
  const popular = useMemo(() => [...(cats || [])].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)).slice(0, 6), [cats]);
  const areaOptions = useMemo(() => [{ value: '', label: 'All areas' }, ...[...(cats || [])].sort((a, b) => a.name.localeCompare(b.name)).map((c) => ({ value: c.slug, label: c.name, count: c.count }))], [cats]);
  const activeName = (cats || []).find((c) => c.slug === location)?.name;

  const update = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v && v !== 'new' ? next.set(k, v) : next.delete(k)));
    setParams(next, { replace: true });
    setVisible(PAGE);
  };
  const chips = [
    activeName && { key: 'loc', label: activeName, onRemove: () => update({ location: '' }) },
    facing && { key: 'fa', label: `${facing} facing`, onRemove: () => update({ facing: '' }) },
    bhk && { key: 'bh', label: bhk, onRemove: () => update({ bhk: '' }) },
    q && { key: 'q', label: `“${q}”`, onRemove: () => update({ q: '' }) },
  ].filter(Boolean);

  return (
    <div>
      {!category && (
        <>
          {type === 'project' ? (
          <div className="theme-rose relative z-[46] mb-10 rounded-[1.75rem] border border-brand-100 bg-[linear-gradient(135deg,#fff5f6,#ffffff_55%,#fff4ea)] p-4 shadow-xl shadow-brand-900/10 sm:p-6">
            <span className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-accent-500/15 blur-3xl" aria-hidden="true" />
            <div className="relative flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-600/30"><Building2 size={22} aria-hidden="true" /></span>
                <div>
                  <p className="text-[0.7rem] font-extrabold uppercase tracking-[0.18em] text-brand-600">Find a project</p>
                  <h2 className="font-display text-xl font-bold leading-tight text-brand-900 sm:text-2xl">Search our projects</h2>
                </div>
              </div>
              <p className="shrink-0 rounded-full bg-brand-600 px-3.5 py-1.5 text-sm font-semibold text-white shadow-md shadow-brand-600/25" aria-live="polite"><span className="font-display text-base font-extrabold">{loading ? '…' : results.length}</span> {results.length === 1 ? 'project' : 'projects'}</p>
            </div>
            <div className="relative z-30 mt-5 grid grid-cols-2 gap-3 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_auto] lg:items-center">
              <SearchBox id="post-search" label="Search" value={q} onChange={(v) => update({ q: v })} placeholder="Search by name or location" options={suggest} popular={popular.map((c) => c.name)} className="relative z-30 w-full !max-w-none min-w-0 col-span-2 lg:col-span-1 [&_input]:!text-brand-900" />
              <Select tone="light" label="Area" icon={MapPin} searchable searchPlaceholder="Search area" value={location} onChange={(v) => update({ location: v })} options={[{ value: '', label: 'All areas' }, ...[...(cats || [])].sort((a, b) => a.name.localeCompare(b.name)).map((c) => ({ value: c.slug, label: c.name, count: c.count }))]} className="[&>span]:sr-only [&>button]:!rounded-full [&>button]:!py-3" />
              <Select variant="pill" tone="light" label="Sort" icon={ArrowUpDown} value={sort} onChange={(v) => update({ sort: v })} options={SORTS} className="[&>button]:!py-3.5 [&>button]:!w-full sm:[&>button]:!w-auto" />
            </div>
            {chips.length > 0 && (
              <ul className="relative mt-4 flex flex-wrap items-center gap-2">
                {chips.map((c) => (
                  <li key={c.key}>
                    <button type="button" onClick={c.onRemove} aria-label={`Remove filter ${c.label}`} className="group inline-flex items-center gap-1.5 rounded-full bg-brand-50 py-1 pl-3 pr-1.5 text-xs font-bold text-brand-700 ring-1 ring-brand-200 transition hover:bg-brand-600 hover:text-white">
                      {c.label}<span className="grid h-5 w-5 place-items-center rounded-full bg-white text-brand-500"><X size={11} aria-hidden="true" /></span>
                    </button>
                  </li>
                ))}
                <li><button type="button" onClick={() => setParams({}, { replace: true })} className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold text-slate-500 transition hover:text-brand-600"><RotateCcw size={12} aria-hidden="true" />Clear all</button></li>
              </ul>
            )}
          </div>
          ) : (
          <div className="theme-forest relative z-[46] mb-10 rounded-[2rem] bg-[linear-gradient(160deg,var(--color-brand-900),var(--color-brand-700))] p-4 shadow-2xl shadow-brand-900/30 sm:p-7">
            <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[2rem]" aria-hidden="true">
              <span className="deco-grid absolute inset-0 opacity-30" />
              <span className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-accent-500/30 blur-3xl" />
              <span className="absolute -bottom-24 -left-10 h-56 w-56 rounded-full bg-brand-400/30 blur-3xl" />
            </div>
            <div className="relative flex items-center justify-between gap-4 px-1">
              <div className="min-w-0 border-l-4 border-accent-500 pl-4">
                <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-accent-400">Find a property</p>
                <h2 className="mt-1 font-display text-2xl font-bold leading-tight text-white sm:text-3xl">Search our properties</h2>
              </div>
              <p className="shrink-0 text-right" aria-live="polite">
                <span className="block font-display text-4xl font-extrabold leading-none text-accent-400 sm:text-5xl">{loading ? '…' : results.length}</span>
                <span className="text-xs font-bold uppercase tracking-[0.14em] text-white/70">{results.length === 1 ? 'property' : 'properties'}</span>
              </p>
            </div>

            {/* one white bar: search, area and sort */}
            <div className="relative z-30 mt-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-3xl bg-white p-2 shadow-xl shadow-black/25 lg:grid-cols-[minmax(0,1fr)_17rem_auto]">
              <SearchBox id="post-search" label="Search" value={q} onChange={(v) => update({ q: v })} placeholder="Search by name or location" options={suggest} popular={popular.map((c) => c.name)} className="relative z-30 w-full !max-w-none min-w-0 col-span-2 lg:col-span-1 [&>label+div]:!shadow-none [&>label+div]:!ring-0 [&>label+div:focus-within]:!ring-2" />
              <Select tone="light" label="Area" icon={MapPin} searchable searchPlaceholder="Search area" value={location} onChange={(v) => update({ location: v })} options={areaOptions} className="min-w-0 max-sm:[&>button>span:first-child]:!hidden [&>span]:sr-only [&>button]:!h-12 [&>button]:!border-0 [&>button]:!bg-brand-50 [&>button]:!py-0" />
              <Select variant="pill" tone="light" label="Sort" icon={ArrowUpDown} value={sort} onChange={(v) => update({ sort: v })} options={SORTS} className="shrink-0 [&>button]:!h-12 [&>button]:!rounded-2xl [&>button]:!py-0" />
            </div>
            <div className="relative z-20 mt-5 grid gap-4 border-t border-white/10 pt-5 lg:grid-cols-2 lg:gap-6">
              {facingOpts.length > 0 && <Segments label="Facing" icon={Compass} value={facing} onChange={(v) => update({ facing: v })} options={facingOpts.map((o) => ({ ...o, label: o.label.replace(/ facing$/i, '') }))} />}
              {bhkOpts.length > 0 && <Segments label="Home size" icon={BedDouble} value={bhk} onChange={(v) => update({ bhk: v })} options={bhkOpts} />}
            </div>

            {chips.length > 0 && (
              <ul className="relative z-10 mt-4 flex flex-wrap items-center gap-2">
                {chips.map((c) => (
                  <li key={c.key}>
                    <button type="button" onClick={c.onRemove} aria-label={`Remove filter ${c.label}`} className="group inline-flex items-center gap-1.5 rounded-full bg-white/15 py-1 pl-3 pr-1.5 text-xs font-bold text-white ring-1 ring-white/20 transition hover:bg-accent-500">
                      {c.label}<span className="grid h-5 w-5 place-items-center rounded-full bg-white/20"><X size={11} aria-hidden="true" /></span>
                    </button>
                  </li>
                ))}
                <li><button type="button" onClick={() => setParams({}, { replace: true })} className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold text-white/70 transition hover:text-accent-400"><RotateCcw size={12} aria-hidden="true" />Clear all</button></li>
              </ul>
            )}
          </div>
          )}

        </>
      )}

      {loading && <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <div key={i} className="h-80 animate-pulse rounded-2xl bg-brand-50" />)}</div>}
      {error && <p className="rounded-xl bg-red-50 p-6 text-center text-red-600">Could not load the list. Please refresh.</p>}
      {!loading && !error && results.length === 0 && (
        <div className="rounded-2xl bg-brand-50 p-12 text-center"><SearchX size={40} className="mx-auto text-brand-300" aria-hidden="true" /><p className="mt-3 font-display text-xl font-bold text-brand-800">No properties found</p><button type="button" onClick={() => update({ location: '', q: '' })} className="btn-brand mt-5">Show all</button></div>
      )}
      <div className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {results.slice(0, visible).map((p, i) => <PostCard key={p.slug} post={p} base={baseFor(p)} index={i} />)}
      </div>
      {results.length > visible && (
        <div className="mt-10 text-center"><button type="button" onClick={() => setVisible((v) => v + PAGE)} className="btn-brand">Load more ({results.length - visible} more)</button></div>
      )}
    </div>
  );
}

const SORTS = [{ value: 'new', label: 'Newest first' }, { value: 'old', label: 'Oldest first' }, { value: 'az', label: 'Name A–Z' }];

export function PropertyPage() {
  const { propertyPage: d } = useContent();
  return (
    <>
      <Seo title="Our Property" description={d.text} />
      <PageBanner title={d.title} crumbs={[{ label: 'Property' }]} slides={d.slides} waveColor="#f6f8fc" />
      <section className="relative overflow-clip bg-surface pb-20 pt-10 sm:pt-14">
        <div className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-10" style={{ backgroundImage: `url(${d.bg})` }} aria-hidden="true" />
        <span className="hero-orb pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-accent-500/15 blur-3xl" aria-hidden="true" />
        <span className="hero-orb hero-orb-2 pointer-events-none absolute -right-24 bottom-10 h-80 w-80 rounded-full bg-brand-500/15 blur-3xl" aria-hidden="true" />
        <div className="container-x relative grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <Reveal variant="left">
            <p className="eyebrow">Bethel Associates</p>
            <h2 className="section-title mt-3 sm:!text-5xl">{d.heading}</h2>
            <span className="mt-5 flex items-center gap-1.5"><span className="h-1.5 w-20 rounded-full bg-accent-500" /><span className="h-1.5 w-6 rounded-full bg-brand-500" /></span>
            <p className="mt-6 max-w-xl rounded-r-2xl border-l-4 border-accent-500 bg-white/80 p-5 text-base font-medium leading-relaxed text-brand-800 shadow-lg shadow-brand-900/5 backdrop-blur">{d.text}</p>
            <Link to="/contact-us" className="btn-accent mt-8">Contact us <ArrowRight size={16} aria-hidden="true" /></Link>
          </Reveal>
          <Reveal variant="right">
            <div className="relative mx-auto w-full max-w-md px-3 pb-8 pt-3">
              <span className="absolute inset-x-0 bottom-3 top-0 translate-x-3 rotate-3 rounded-[2rem] bg-gradient-to-br from-accent-500 to-brand-600 opacity-90" aria-hidden="true" />
              <div className="sun-frame relative rounded-[2rem]">
                <span className="sun-halo" aria-hidden="true" />
                <Img src={d.image} alt="Bethel Associates properties" className="relative aspect-[436/420] w-full rounded-[2rem] border-4 border-white object-cover shadow-2xl" />
              </div>
              <div className="intro-float absolute -bottom-1 left-0 z-20 flex items-center gap-3 rounded-2xl border border-white/70 bg-white/90 py-2.5 pl-2.5 pr-5 shadow-2xl shadow-brand-900/25 backdrop-blur-md">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-accent-500 to-brand-600 text-white shadow-lg"><Building2 size={20} aria-hidden="true" /></span>
                <span className="leading-tight"><span className="block font-display text-sm font-bold text-brand-800">Bethel Associates</span><span className="block text-[0.68rem] font-semibold uppercase tracking-wider text-slate-500">Since 2005</span></span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
      <section className="relative bg-[linear-gradient(180deg,#f6f8fc_0%,#ffffff_30%)] pb-20 pt-6">
        <div className="container-x">
          <SectionHeading center={false} eyebrow="Plots · Houses · Apartments" title="Property" />
          <div className="mt-8"><Listing type="property" baseFor={() => '/property'} /></div>
        </div>
      </section>
    </>
  );
}

export function ProjectsPage() {
  const c = useContent();
  const d = c.projectsPage;
  const { data: projects } = useApi('/api/projects');
  return (
    <>
      <Seo title="Our Projects" description={d.intro.text} />
      <PageBanner title={d.bannerTitle} crumbs={[{ label: 'Our Projects' }]} slides={d.bannerSlides} waveColor="#f6f8fc" />

      <section className="relative overflow-clip bg-surface pb-20 pt-10 sm:pt-14">
        <span className="hero-orb pointer-events-none absolute -right-24 top-10 h-80 w-80 rounded-full bg-accent-500/15 blur-3xl" aria-hidden="true" />
        <span className="hero-orb hero-orb-2 pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-brand-500/15 blur-3xl" aria-hidden="true" />
        <div className="container-x relative grid items-center gap-14 lg:grid-cols-2">
          <div className="mx-auto grid w-full max-w-xl grid-cols-2 gap-5 lg:mx-0">
            <Reveal variant="left">
              <div className="sun-frame relative rounded-3xl"><span className="sun-halo" aria-hidden="true" /><Img src={d.intro.imageLeft} alt="Interior design" className="relative aspect-[268/420] w-full rounded-3xl border-4 border-white object-cover shadow-2xl" /></div>
            </Reveal>
            <Reveal variant="left" delay={150} className="mt-10">
              <div className="sun-frame relative rounded-3xl"><span className="sun-halo" aria-hidden="true" /><Img src={d.intro.image} alt="Interior design" className="relative aspect-[274/420] w-full rounded-3xl border-4 border-white object-cover shadow-2xl" /></div>
            </Reveal>
          </div>
          <Reveal variant="right">
            <p className="eyebrow">{d.intro.subtitle}</p>
            <h2 className="section-title mt-3 sm:!text-5xl">{d.intro.title}</h2>
            <span className="mt-5 flex items-center gap-1.5"><span className="h-1.5 w-20 rounded-full bg-accent-500" /><span className="h-1.5 w-6 rounded-full bg-brand-500" /></span>
            <p className="mt-6 leading-relaxed text-slate-600">{d.intro.text}</p>
            <div className="relative mt-7 overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-800 to-brand-900 p-6 pl-7 text-white shadow-2xl shadow-brand-900/30">
              <span className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-accent-400 to-accent-600" aria-hidden="true" />
              <span className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-accent-500/30 blur-2xl" aria-hidden="true" />
              <Quote size={28} className="relative text-accent-400" aria-hidden="true" />
              <p className="relative mt-2 font-display text-xl font-bold leading-snug">{d.tagline}</p>
            </div>
            <Link to="/east-lalbagh" className="btn-accent mt-8">Read More <ArrowRight size={16} aria-hidden="true" /></Link>
          </Reveal>
        </div>
      </section>

      <section className="bg-[linear-gradient(180deg,#f6f8fc_0%,#ffffff_30%)] pb-20 pt-6">
        <div className="container-x">
          <SectionHeading center={false} eyebrow="Builder projects across Bengaluru" title="Projects" />
          <div className="mt-8"><Listing type="project" baseFor={() => '/our-projects'} /></div>
        </div>
      </section>

      <section className="relative isolate overflow-hidden bg-[linear-gradient(160deg,#0b1a3d_0%,#16307a_100%)] py-20">
        <span className="deco-grid pointer-events-none absolute inset-0 -z-10 opacity-60" aria-hidden="true" />
        <span className="hero-orb pointer-events-none absolute -left-24 top-10 -z-10 h-80 w-80 rounded-full bg-accent-500/25 blur-3xl" aria-hidden="true" />
        <span className="hero-orb hero-orb-2 pointer-events-none absolute -right-24 bottom-0 -z-10 h-96 w-96 rounded-full bg-sky-400/20 blur-3xl" aria-hidden="true" />
        <div className="container-x">
          <SectionHeading light eyebrow={d.recentSub} title={d.recentTitle} />
          <div className="m-scroll mt-12 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {(projects || []).map((p, i) => (
              <GableCard
                key={p.slug}
                to={`/${p.slug}`}
                image={d.recentImages[i] || p.heroImgs?.[0] || p.slides?.[0]}
                chip={p.tag}
                title={p.title.replace(/^Basic Project, /, '')}
                place={(p.location || '').replace(/\.$/, '')}
                facts={projectFacts(p.highlights)}
                index={i}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container-x">
          <SectionHeading eyebrow="Life at our projects" title={d.amenitiesTitle} />
          <ul className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {d.amenities.map((a, i) => (
              <Reveal as="li" key={a.label} delay={(i % 5) * 70} variant="zoom" className="group relative aspect-square overflow-hidden rounded-3xl shadow-xl shadow-brand-900/15 ring-2 ring-transparent transition duration-500 hover:-translate-y-1.5 hover:ring-accent-400">
                <Img src={a.image} alt={a.label} className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-900/80 via-transparent to-transparent transition group-hover:from-accent-600/70" />
                <span className="absolute inset-x-2.5 bottom-2.5 rounded-xl border border-white/30 bg-white/15 px-2 py-2 text-center font-display text-sm font-bold text-white backdrop-blur-md sm:text-base">{a.label}</span>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-surface py-16">
        <div className="container-x">
          <SectionHeading eyebrow="Our work" title="Gallery" />
          <div className="mt-10"><Gallery images={c.home.gallery} alt="Bethel Associates gallery" /></div>
        </div>
      </section>

      <section className="relative isolate overflow-hidden py-16">
        <Img src={d.testimonialsBg} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-white/85" aria-hidden="true" />
        <div className="container-x"><ClientsSay d={c.testimonials.clients} /></div>
      </section>
    </>
  );
}

// /category/:slug  - every post in one location
export function CategoryPage() {
  const { slug } = useParams();
  const { data: cats } = useApi('/api/categories');
  const name = cats?.find((c) => c.slug === slug)?.name || slug.replace(/-/g, ' ').toUpperCase();
  return (
    <>
      <Seo title={name} />
      <PageBanner title={name} subtitle="Properties and projects in this location" crumbs={[{ label: 'Property', to: '/property' }, { label: name }]} slides={['/uploads/2023/11/b3-1400w.webp']} />
      <section className="py-16"><div className="container-x"><Listing category={slug} baseFor={(p) => (p.types.includes('property') ? '/property' : '/our-projects')} /></div></section>
    </>
  );
}
