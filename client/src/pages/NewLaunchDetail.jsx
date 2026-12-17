import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MapPin, Building2, Ruler, BedDouble, CalendarClock, ShieldCheck, Layers, Trees, Phone, MessageCircle, ExternalLink, Check, ArrowLeft, ArrowRight, Sparkles, FileText, Star, Map as MapIcon, Images, Share2, Download, CalendarCheck, Table2, LayoutGrid, Dumbbell, Trophy, Shield, Construction, Navigation, Scale, Landmark, KeyRound, Search } from 'lucide-react';
import { useContent } from '../context/ContentContext.jsx';
import { useApi } from '../lib/api.js';
import ContactForm from '../components/ContactForm.jsx';
import EnquireBand from '../components/EnquireBand.jsx';
import Lightbox from '../components/Lightbox.jsx';
import MapEmbed from '../components/MapEmbed.jsx';
import NewLaunchCard, { categoryLabel } from '../components/NewLaunchCard.jsx';
import Reveal from '../components/Reveal.jsx';
import Img from '../components/Img.jsx';
import Seo from '../components/Seo.jsx';
import NotFound from './NotFound.jsx';
import { formatPrice } from '../lib/format.js';
import { pricingRows, amenityGroups, connectivity, societyType, zoneName } from '../lib/launchInfo.js';

const GROUP_ICON = { 'Clubhouse & Fitness': Dumbbell, 'Sports & Play': Trophy, 'Green & Open Spaces': Trees, 'Safety & Convenience': Shield, Infrastructure: Construction };

function Section({ id, icon: Icon, eyebrow, title, sub, children }) {
  return (
    <Reveal as="section" id={id} className="scroll-mt-36 rounded-[1.75rem] border border-brand-100 bg-white p-5 shadow-xl shadow-brand-900/5 sm:p-8">
      <div className="mb-6 flex items-start gap-3.5">
        <span className="hdr-grad grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white shadow-md"><Icon size={22} aria-hidden="true" /></span>
        <div className="min-w-0">
          {eyebrow && <p className="text-[0.7rem] font-extrabold uppercase tracking-[0.18em] text-accent-600">{eyebrow}</p>}
          <h2 className="font-display text-xl font-bold leading-tight text-brand-800 sm:text-2xl">{title}</h2>
          {sub && <p className="mt-1 text-sm text-slate-500">{sub}</p>}
        </div>
      </div>
      {children}
    </Reveal>
  );
}

export default function NewLaunchDetail() {
  const { slug } = useParams();
  const { site } = useContent();
  const { data: p, loading, error } = useApi(`/api/new-launches/${slug}`);
  const { data: all } = useApi('/api/new-launches');
  const [open, setOpen] = useState(null);
  const [view, setView] = useState('cards');
  const [tab, setTab] = useState('overview');
  const [bar, setBar] = useState(false);
  const [copied, setCopied] = useState(false);

  const rows = useMemo(() => (p ? pricingRows(p) : []), [p]);
  const amenities = useMemo(() => (p ? amenityGroups(p) : []), [p]);
  const links = useMemo(() => (p ? connectivity(p) : []), [p]);
  const [amenFilter, setAmenFilter] = useState('All');

  const hasMap = !!(p && p.lat && p.lng);
  const related = useMemo(() => {
    if (!p) return [];
    const others = (all || []).filter((x) => x.id !== p.id);
    const same = others.filter((x) => x.zone === p.zone);
    const rest = others.filter((x) => x.zone !== p.zone && x.category === p.category);
    return { list: [...same, ...rest].slice(0, 3), total: same.length };
  }, [all, p]);

  const tabs = useMemo(() => p ? [
    { id: 'overview', label: 'Overview' },
    { id: 'pricing', label: 'Pricing', on: rows.length > 0 },
    { id: 'amenities', label: 'Amenities' },
    { id: 'connectivity', label: 'Connectivity' },
    { id: 'map', label: 'Map', on: hasMap },
    { id: 'more', label: 'More launches', on: related.list?.length > 0 },
    { id: 'legal', label: 'Legal & support' },
  ].filter((t) => t.on !== false) : [], [p, rows, hasMap, related]);

  useEffect(() => {
    if (!p) return undefined;
    const onScroll = () => {
      setBar(window.scrollY > 700);
      let cur = tabs[0]?.id;
      tabs.forEach((t) => { const el = document.getElementById(t.id); if (el && el.getBoundingClientRect().top < 190) cur = t.id; });
      setTab(cur);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [p, tabs]);

  if (error?.status === 404) return <NotFound />;
  if (loading) return <div className="container-x py-32"><div className="h-96 animate-pulse rounded-2xl bg-brand-50" /></div>;
  if (error) return <p className="container-x py-32 text-center text-red-600">Could not load this property. Please refresh.</p>;

  const photos = [...new Set([p.image, ...(p.gallery || [])].filter(Boolean))].map((src, k) => ({ src, alt: `${p.name} photo ${k + 1}` }));
  const stats = [
    { icon: Trees, label: p.category === 'plot' ? 'Land parcel' : 'Land area', value: p.landArea },
    { icon: Building2, label: 'Total units', value: p.totalUnits },
    { icon: BedDouble, label: 'Configurations', value: p.bhk },
    { icon: Ruler, label: 'Size (sq.ft)', value: p.areaSqft },
    { icon: CalendarClock, label: 'Possession', value: p.possession },
  ].filter((s) => s.value);
  const spec = [
    ['Project name', p.name], ['Developer / builder', p.developer], ['Project type', societyType(p.category)], ['Configurations', p.bhk],
    ['Size range', p.areaSqft && `${p.areaSqft} sq.ft`], ['Land area', p.landArea], ['Total units', p.totalUnits], ['Possession', p.possession],
    ['Locality', p.locality], ['Area', zoneName(p.zone)], ['Status', p.status], ['RERA number', p.reraNo],
  ].filter(([, v]) => v);
  const msg = (t) => `${site.whatsapp}?text=${encodeURIComponent(t)}`;
  const wa = msg(`Hi Bethel Associates, I am interested in ${p.name} (${p.location}). Please share details.`);
  const waBrochure = msg(`Hi Bethel Associates, please share the brochure, floor plans and price list for ${p.name} (${p.location}).`);
  const waMap = msg(`Hi Bethel Associates, please share the nearby connectivity details (metro, schools, hospitals, malls) for ${p.name}.`);
  const mapsUrl = hasMap ? `https://www.google.com/maps?q=${p.lat},${p.lng}` : `https://www.google.com/maps/search/${encodeURIComponent(`${p.name} ${p.location}`)}`;
  const jump = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: p.name, url });
      else { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1800); }
    } catch { /* cancelled */ }
  };
  const shown = amenFilter === 'All' ? amenities : amenities.filter((g) => g.group === amenFilter);
  const rateOf = (r) => (r.rate ? `~₹${r.rate.toLocaleString('en-IN')} / sq.ft` : '');
  const priceOf = (r) => r.price || (r.priceNum ? formatPrice(r.priceNum) : '');

  // photo mosaic: 1 big + up to 4 small
  const extra = photos.slice(1, 5);

  return (
    <div className="theme-launch">
      <Seo title={`${p.name} – New Launch`} description={p.description} />

      <section className="relative isolate overflow-clip bg-[linear-gradient(180deg,#eef3fb,#f6f8fc_70%)] pb-10 pt-6 sm:pt-8">
        <span className="pointer-events-none absolute -left-24 top-10 -z-10 h-80 w-80 rounded-full bg-accent-500/10 blur-3xl" aria-hidden="true" />
        <span className="pointer-events-none absolute -right-24 top-40 -z-10 h-96 w-96 rounded-full bg-brand-500/10 blur-3xl" aria-hidden="true" />
        <div className="container-x min-w-0">
          <div className="flex items-center justify-between gap-3">
            <Link to="/new-launch-properties" className="inline-flex items-center gap-2 text-sm font-bold text-brand-700 transition hover:text-accent-600"><ArrowLeft size={17} aria-hidden="true" />Back to New Launches</Link>
            <button type="button" onClick={share} className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white px-4 py-2 text-sm font-bold text-brand-800 shadow-sm transition hover:border-accent-400 hover:text-accent-600"><Share2 size={15} aria-hidden="true" />{copied ? 'Link copied' : 'Share'}</button>
          </div>

          <div className="mt-6 grid items-start gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-10">
            <Reveal className="min-w-0">
              <ul className="flex flex-wrap gap-2">
                <li className="rounded-full bg-accent-50 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide text-accent-700 ring-1 ring-accent-500/30">{categoryLabel[p.category] || p.category}</li>
                {p.zone && <li className="rounded-full bg-brand-50 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide text-brand-700 ring-1 ring-brand-100">{zoneName(p.zone)}</li>}
                <li className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-accent-500 to-amber-400 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide text-white"><Sparkles size={12} aria-hidden="true" />{p.status}</li>
              </ul>
              <h1 className="mt-4 font-display text-3xl font-bold leading-tight text-brand-800 sm:text-4xl lg:text-5xl">{p.name}</h1>
              <span className="mt-4 flex gap-1.5" aria-hidden="true"><span className="h-1.5 w-16 rounded-full bg-accent-500" /><span className="h-1.5 w-6 rounded-full bg-brand-600" /></span>
              <p className="mt-4 text-base font-semibold text-brand-700 sm:text-lg">by {p.developer}</p>
              <p className="mt-2 flex items-start gap-2 text-slate-600"><MapPin size={18} className="mt-0.5 shrink-0 text-accent-500" aria-hidden="true" />{p.location}</p>
              <ul className="mt-5 flex flex-wrap gap-2.5">
                {['Site visit assistance', 'Price sheet & availability', 'Home loan guidance', 'Documentation support'].map((t) => (
                  <li key={t} className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white px-3.5 py-2 text-xs font-semibold text-brand-800 shadow-sm sm:text-sm"><span className="hdr-grad grid h-5 w-5 place-items-center rounded-full text-white"><Check size={11} aria-hidden="true" /></span>{t}</li>
                ))}
              </ul>
              {p.reraNo && <p className="mt-4 inline-flex max-w-full items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 sm:text-sm"><ShieldCheck size={16} className="shrink-0" aria-hidden="true" /><span className="min-w-0 break-all">RERA: {p.reraNo}</span></p>}
            </Reveal>

            <Reveal className="relative min-w-0 overflow-hidden rounded-[1.75rem] bg-[linear-gradient(160deg,var(--color-brand-900),var(--color-brand-700))] p-6 text-white shadow-2xl shadow-brand-900/30 sm:p-8">
              <span className="deco-grid pointer-events-none absolute inset-0 opacity-30" aria-hidden="true" />
              <span className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-accent-500/40 blur-3xl" aria-hidden="true" />
              <div className="relative">
                <p className="inline-flex items-center gap-2 text-[0.7rem] font-extrabold uppercase tracking-[0.18em] text-accent-400"><ShieldCheck size={15} aria-hidden="true" />Bethel Associates desk</p>
                {p.price ? (<><p className="mt-4 text-xs font-bold uppercase tracking-widest text-white/70">{p.priceLabel || 'Starting from'}</p><p className="font-display text-4xl font-bold text-accent-400 sm:text-5xl">{formatPrice(p.price)}<span className="text-2xl">+</span></p></>) : <p className="mt-4 font-display text-2xl font-bold text-accent-400">Price on request</p>}
                <p className="mt-3 text-sm leading-relaxed text-white/80">Floor plans, master layout and the latest price sheet — shared on request by our team.</p>
                <div className="mt-6 grid gap-3">
                  <a href={waBrochure} target="_blank" rel="noopener noreferrer" className="btn bg-white text-brand-800 hover:bg-brand-50"><Download size={16} aria-hidden="true" />Get brochure &amp; price list</a>
                  <button type="button" onClick={() => jump('enquire')} className="btn-accent"><CalendarCheck size={16} aria-hidden="true" />Schedule a site visit</button>
                  <a href={`tel:${site.tel}`} className="btn border-2 border-white/40 text-white hover:bg-white/10"><Phone size={16} aria-hidden="true" />Call {site.phone}</a>
                </div>
              </div>
            </Reveal>
          </div>

          {/* photo mosaic */}
          <Reveal className="mt-10">
            <div className={`grid gap-3 sm:gap-4 ${extra.length ? 'lg:grid-cols-4 lg:grid-rows-2' : ''}`}>
              <button type="button" onClick={() => setOpen(0)} aria-label="Open photo viewer" className={`group relative block aspect-[16/10] w-full overflow-hidden rounded-[1.5rem] bg-brand-900 shadow-xl ${extra.length ? 'lg:col-span-2 lg:row-span-2 lg:aspect-auto lg:h-[26rem]' : 'sm:aspect-[21/9]'}`}>
                <Img src={photos[0]?.src} alt={p.name} eager className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                <span className="absolute inset-0 bg-gradient-to-t from-brand-900/45 via-transparent to-transparent" aria-hidden="true" />
              </button>
              {extra.length > 0 && (
                <div className={`grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-2 lg:row-span-2 lg:h-[26rem] ${extra.length < 3 ? 'lg:grid-cols-1' : ''}`}>
                  {extra.map((ph, k) => (
                    <button key={ph.src} type="button" onClick={() => setOpen(k + 1)} aria-label={`Open ${ph.alt}`} className="group relative block aspect-[4/3] w-full overflow-hidden rounded-2xl bg-brand-50 shadow-md lg:aspect-auto lg:h-full">
                      <Img src={ph.src} alt={ph.alt} className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                      {k === extra.length - 1 && (
                        <span className="absolute inset-x-0 bottom-0 flex items-center justify-end p-3"><span className="inline-flex items-center gap-2 rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-bold text-brand-800 shadow-lg sm:text-sm"><Images size={15} aria-hidden="true" />View all {photos.length} photos</span></span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </Reveal>
          <Lightbox images={photos} index={open} onChange={setOpen} />

          {/* key numbers */}
          {stats.length > 0 && (
            <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
              {stats.map(({ icon: Icon, label, value }, i) => (
                <li key={label} className={`flex min-w-0 items-center gap-3 rounded-2xl border border-brand-100 border-l-4 border-l-accent-500 bg-white p-3.5 shadow-sm ${i === 0 && stats.length % 2 ? 'col-span-2 md:col-span-1' : ''}`}>
                  <span className="hdr-grad grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white shadow-md"><Icon size={18} aria-hidden="true" /></span>
                  <div className="min-w-0 leading-tight"><p className="text-[0.62rem] font-bold uppercase tracking-wider text-slate-400">{label}</p><p className="mt-0.5 break-words text-sm font-bold text-brand-800">{value}</p></div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* section tabs */}
      <div className="sticky top-[3.75rem] z-30 border-y border-brand-100 bg-white/90 backdrop-blur">
        <div className="container-x">
          <ul className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto py-2" role="tablist" aria-label="Page sections">
            {tabs.map((t) => (
              <li key={t.id} className="shrink-0">
                <button type="button" role="tab" aria-selected={tab === t.id} onClick={() => jump(t.id)} className={`rounded-full px-4 py-2 text-sm font-bold transition ${tab === t.id ? 'hdr-grad text-white shadow-md' : 'text-brand-700 hover:bg-brand-50'}`}>{t.label}</button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <section className="relative isolate overflow-clip bg-surface py-10 sm:py-14">
        <div className="container-x min-w-0 space-y-8 lg:space-y-10">
          {/* overview */}
          <Section id="overview" icon={FileText} eyebrow="Overview" title={`About ${p.name}`}>
            <p className="leading-relaxed text-slate-600">{p.description}</p>
            {p.highlights?.length > 0 && (
              <ul className="mt-6 grid gap-3 md:grid-cols-2">
                {p.highlights.map((h) => <li key={h} className="flex gap-3 rounded-2xl border border-brand-100 bg-brand-50/60 p-4 text-sm leading-relaxed text-slate-700"><span className="hdr-grad mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-white"><Check size={13} aria-hidden="true" /></span>{h}</li>)}
              </ul>
            )}
            <h3 className="mb-3 mt-8 flex items-center gap-2 font-display text-lg font-bold text-brand-800"><Star size={18} className="text-accent-500" aria-hidden="true" />Project specifications</h3>
            <dl className="grid overflow-hidden rounded-2xl border border-brand-100 sm:grid-cols-2">
              {spec.map(([k, v], i) => (
                <div key={k} className={`flex min-w-0 items-baseline justify-between gap-4 px-4 py-3 text-sm ${i % 4 < 2 ? 'bg-brand-50/60' : 'bg-white'} ${i % 2 === 0 ? 'sm:border-r sm:border-brand-100' : ''} border-b border-brand-100 last:border-b-0`}>
                  <dt className="shrink-0 text-xs font-bold uppercase tracking-wider text-slate-400">{k}</dt>
                  <dd className="min-w-0 break-words text-right font-bold text-brand-800">{v}</dd>
                </div>
              ))}
            </dl>
          </Section>

          {/* pricing */}
          {rows.length > 0 && (
            <Section id="pricing" icon={Layers} eyebrow="Pricing" title="Configurations & pricing" sub="Available typologies, sizes and starting costs">
              <div className="mb-5 inline-flex rounded-full bg-brand-50 p-1 ring-1 ring-brand-100" role="tablist" aria-label="Pricing view">
                {[['cards', 'Cards', LayoutGrid], ['table', 'Comparison table', Table2]].map(([v, l, I]) => (
                  <button key={v} type="button" role="tab" aria-selected={view === v} onClick={() => setView(v)} className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-bold transition sm:px-4 ${view === v ? 'hdr-grad text-white shadow' : 'text-brand-700'}`}><I size={15} aria-hidden="true" />{l}</button>
                ))}
              </div>
              {view === 'cards' ? (
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {rows.map((r) => (
                    <li key={r.name} className="flex flex-col overflow-hidden rounded-2xl border border-brand-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                      <div className="hdr-grad flex items-center justify-between gap-2 px-5 py-3 font-display text-lg font-bold text-white"><span className="min-w-0 truncate">{r.name}</span>{priceOf(r) && <span className="shrink-0 rounded-full bg-white/20 px-2.5 py-0.5 text-[0.65rem] font-extrabold uppercase tracking-wide">Available</span>}</div>
                      <div className="flex flex-1 flex-col gap-3 p-5">
                        <p className="font-display text-2xl font-extrabold text-brand-800">{priceOf(r) ? <>{r.first && <span className="mr-1 text-xs font-bold uppercase tracking-wider text-slate-400">From</span>}{priceOf(r)}</> : <span className="text-lg text-slate-500">Price on request</span>}</p>
                        {rateOf(r) && <p className="text-xs font-semibold text-accent-600">Est. rate {rateOf(r)}</p>}
                        {r.size && <p className="flex items-center gap-2 text-sm text-slate-600"><Ruler size={15} className="text-accent-500" aria-hidden="true" />{r.size}</p>}
                        <a href={msg(`Hi Bethel Associates, please share the floor plan and cost sheet for ${r.name} at ${p.name}.`)} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex items-center gap-1.5 pt-2 text-sm font-bold text-brand-600 hover:text-accent-600">View floor plan &amp; cost sheet <ArrowRight size={14} aria-hidden="true" /></a>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-brand-100">
                  <table className="w-full min-w-[32rem] text-left text-sm">
                    <thead className="hdr-grad text-white"><tr><th className="px-4 py-3 font-bold">Configuration</th><th className="px-4 py-3 font-bold">Size</th><th className="px-4 py-3 font-bold">Price</th><th className="px-4 py-3 font-bold">Est. rate</th></tr></thead>
                    <tbody>
                      {rows.map((r, i) => (
                        <tr key={r.name} className={i % 2 ? 'bg-brand-50/50' : 'bg-white'}><td className="px-4 py-3 font-bold text-brand-800">{r.name}</td><td className="px-4 py-3 text-slate-600">{r.size || '—'}</td><td className="px-4 py-3 font-bold text-brand-800">{priceOf(r) || 'On request'}</td><td className="px-4 py-3 text-slate-600">{rateOf(r) || '—'}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <p className="mt-5 rounded-xl bg-accent-50/70 p-4 text-xs leading-relaxed text-slate-600 sm:text-sm">Prices vary by floor, facing and inventory. The starting price applies to the smallest available unit; estimated rates are indicative. Contact our team for the exact all-inclusive cost sheet.</p>
            </Section>
          )}

          {/* amenities */}
          <Section id="amenities" icon={Dumbbell} eyebrow="Amenities" title="Lifestyle & recreation" sub={`Facilities at ${p.name}`}>
            {amenities.length > 0 ? (
              <>
                {amenities.length > 1 && (
                  <div className="mb-5 flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
                    {['All', ...amenities.map((g) => g.group)].map((g) => (
                      <button key={g} type="button" aria-pressed={amenFilter === g} onClick={() => setAmenFilter(g)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition ${amenFilter === g ? 'hdr-grad text-white shadow-md' : 'border border-brand-100 bg-brand-50/60 text-brand-700 hover:bg-brand-50'}`}>{g}</button>
                    ))}
                  </div>
                )}
                <div className="grid gap-6 md:grid-cols-2">
                  {shown.map(({ group, items }) => {
                    const I = GROUP_ICON[group] || Star;
                    return (
                      <div key={group} className="rounded-2xl border border-brand-100 bg-brand-50/40 p-5">
                        <h3 className="mb-3 flex items-center gap-2.5 font-display text-base font-bold text-brand-800"><span className="hdr-grad grid h-9 w-9 place-items-center rounded-xl text-white"><I size={17} aria-hidden="true" /></span>{group}</h3>
                        <ul className="grid gap-2 sm:grid-cols-2">{items.map((it) => <li key={it} className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm"><Check size={14} className="shrink-0 text-accent-500" aria-hidden="true" />{it}</li>)}</ul>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="flex flex-col items-start gap-4 rounded-2xl border border-dashed border-brand-200 bg-brand-50/50 p-6 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-slate-600"><strong className="block text-brand-800">Full amenity list on request</strong>Ask our team for the developer's verified list of clubhouse, sports and community facilities.</p>
                <a href={msg(`Hi Bethel Associates, please share the amenities list for ${p.name}.`)} target="_blank" rel="noopener noreferrer" className="btn-accent shrink-0"><MessageCircle size={16} aria-hidden="true" />Ask on WhatsApp</a>
              </div>
            )}
          </Section>

          {/* connectivity */}
          <Section id="connectivity" icon={Navigation} eyebrow="Connectivity" title="Location advantages" sub="What makes this address convenient">
            {links.length > 0 ? (
              <ul className="grid gap-3 md:grid-cols-2">
                {links.map((l) => <li key={l} className="flex items-start gap-3 rounded-2xl border border-brand-100 bg-brand-50/60 p-4 text-sm leading-relaxed text-slate-700"><span className="hdr-grad mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full text-white"><MapPin size={14} aria-hidden="true" /></span>{l}</li>)}
              </ul>
            ) : (
              <div className="rounded-2xl border border-dashed border-brand-200 bg-brand-50/50 p-6 text-sm text-slate-600">Distances to metro, schools, hospitals and malls are being verified for {p.name}. Ask our team for a verified rundown.</div>
            )}
            <div className="mt-5 flex flex-wrap gap-3">
              <a href={waMap} target="_blank" rel="noopener noreferrer" className="btn bg-[#25d366] text-white hover:bg-[#1ebe5b]"><MessageCircle size={16} aria-hidden="true" />Ask about nearby places</a>
              <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="btn-outline-dark"><ExternalLink size={16} aria-hidden="true" />Open in Google Maps</a>
            </div>
          </Section>

          {/* map */}
          {hasMap && (
            <Section id="map" icon={MapIcon} eyebrow="Map" title="Map & neighbourhood" sub={p.location}>
              <MapEmbed src={`https://www.google.com/maps?q=${p.lat},${p.lng}&z=14&output=embed`} title={`${p.name} location`} />
            </Section>
          )}

          {/* more launches */}
          {related.list?.length > 0 && (
            <section id="more" className="scroll-mt-36">
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                <div><p className="text-[0.7rem] font-extrabold uppercase tracking-[0.18em] text-accent-600">Recommended</p><h2 className="font-display text-2xl font-bold text-brand-800 sm:text-3xl">More new launches{related.total ? ` in ${zoneName(p.zone)}` : ''}</h2></div>
                <Link to="/new-launch-properties" className="inline-flex items-center gap-2 text-sm font-bold text-brand-600 hover:text-accent-600">View all launches <ArrowRight size={16} aria-hidden="true" /></Link>
              </div>
              <div className="m-scroll grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{related.list.map((r, i) => <NewLaunchCard key={r.id} property={r} index={i} />)}</div>
            </section>
          )}

          {/* legal & support */}
          <Section id="legal" icon={Scale} eyebrow="Legal & support" title="Developer & documentation" sub="Know who is building it, and how we help you buy">
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
              <div className="rounded-2xl border border-brand-100 bg-brand-50/50 p-5">
                <p className="text-[0.65rem] font-bold uppercase tracking-widest text-slate-400">Developer</p>
                <p className="mt-1 font-display text-xl font-bold text-brand-800">{p.developer}</p>
                {p.reraNo ? (<><p className="mt-4 text-[0.65rem] font-bold uppercase tracking-widest text-slate-400">RERA registration</p><p className="mt-1 break-all font-semibold text-brand-800">{p.reraNo}</p></>) : <p className="mt-4 text-sm text-slate-600">Ask our team for the RERA registration and approvals for this project.</p>}
                {p.url && <a href={p.url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-brand-600 hover:text-accent-600"><ExternalLink size={15} aria-hidden="true" />Visit developer website</a>}
              </div>
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                {[[Search, 'Site visit support', 'We arrange and accompany your visit to the project.'], [FileText, 'Documentation help', 'Guidance on agreements, khata and registration paperwork.'], [Landmark, 'Home loan assistance', 'Help with eligibility and bank loan processing.'], [KeyRound, 'Booking support', 'Assistance from price sheet to booking and handover.']].map(([I, t, d]) => (
                  <li key={t} className="flex gap-3 rounded-2xl border border-brand-100 bg-white p-4 shadow-sm"><span className="hdr-grad grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white"><I size={18} aria-hidden="true" /></span><div><p className="text-sm font-bold text-brand-800">{t}</p><p className="mt-0.5 text-xs leading-relaxed text-slate-500">{d}</p></div></li>
                ))}
              </ul>
            </div>
          </Section>

          <EnquireBand title={`Interested in ${p.name}?`} text="Talk to our team for price sheets, site visits and booking support." tel={site.tel} phone={site.phone} wa={wa} points={['Site visit assistance', 'Price sheet and availability', 'Booking and home loan guidance']}
            extra={p.url && <a href={p.url} target="_blank" rel="noopener noreferrer" className="btn border-2 border-white/70 text-white hover:bg-white/15 sm:col-span-2 lg:col-span-1 xl:col-span-2"><ExternalLink size={16} aria-hidden="true" />Developer website</a>}>
            <ContactForm variant="newlaunch" subject={p.name} source={`New launch: ${p.name}`} />
          </EnquireBand>

          <Link to="/new-launch-properties" className="inline-flex items-center gap-2 font-bold text-brand-600 hover:text-accent-600"><ArrowLeft size={18} aria-hidden="true" />Back to New Launch Properties</Link>
        </div>
      </section>

      {/* sticky action bar */}
      <div className={`fixed inset-x-0 bottom-0 z-40 border-t border-brand-100 bg-white/95 shadow-[0_-12px_30px_-12px_rgb(11_26_61/0.25)] backdrop-blur transition duration-300 ${bar ? 'translate-y-0' : 'translate-y-full'}`} aria-hidden={!bar}>
        <div className="container-x flex items-center justify-between gap-3 py-3 pl-[4.5rem] pr-[6.25rem] sm:pl-20 sm:pr-28">
          <div className="hidden min-w-0 md:block"><p className="truncate text-xs font-bold uppercase tracking-wider text-slate-400">{p.developer}</p><p className="truncate font-display text-base font-bold text-brand-800">{p.name}{p.price ? <span className="ml-3 text-accent-600">{formatPrice(p.price)}+</span> : null}</p></div>
          <div className="flex flex-1 items-center justify-end gap-2 sm:gap-3 md:flex-none">
            <a href={wa} target="_blank" rel="noopener noreferrer" tabIndex={bar ? 0 : -1} className="btn bg-[#25d366] !px-4 !py-2.5 text-xs text-white hover:bg-[#1ebe5b] sm:text-sm"><MessageCircle size={16} aria-hidden="true" /><span className="hidden sm:inline">WhatsApp enquiry</span><span className="sm:hidden">WhatsApp</span></a>
            <button type="button" tabIndex={bar ? 0 : -1} onClick={() => jump('enquire')} className="btn-accent !px-4 !py-2.5 text-xs sm:text-sm"><CalendarCheck size={16} aria-hidden="true" /><span className="sm:hidden">Visit</span><span className="hidden sm:inline">Book site visit</span></button>
          </div>
        </div>
      </div>
      {bar && <span className="block h-16" aria-hidden="true" />}
    </div>
  );
}
