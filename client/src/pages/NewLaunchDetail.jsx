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

function Section({ id, n, eyebrow, title, sub, children }) {
  return (
    <Reveal as="section" id={id} className="scroll-mt-40">
      <div className="mb-7 flex flex-col items-start gap-2 border-b border-brand-200 pb-4 sm:flex-row sm:items-end sm:gap-5">
        <span className="est-serif text-4xl leading-none text-accent-500/70 sm:text-6xl" aria-hidden="true">{n}</span>
        <div className="min-w-0 pb-0.5">
          {eyebrow && <p className="text-[0.66rem] font-bold uppercase tracking-[0.26em] text-accent-600">{eyebrow}</p>}
          <h2 className="est-serif text-2xl leading-tight text-brand-900 sm:text-3xl">{title}</h2>
          {sub && <p className="mt-1 text-sm text-brand-500">{sub}</p>}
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

  const hasMap = !!p;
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
      setBar(window.scrollY > 560);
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
  // locate by the project's name (not raw coordinates) so Google Maps drops the pin on the named project
  const mapQuery = `${p.name} ${(p.developer || '').replace(/\s*\(.*?\)\s*/g, ' ').trim()} ${p.locality || ''} Bengaluru`.replace(/\s+/g, ' ').trim();
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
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

  const num = (id) => String(tabs.filter((t) => t.id !== 'more').findIndex((t) => t.id === id) + 1).padStart(2, '0'); // 'More launches' is a tab but not a numbered section
  const thumbs = photos.slice(1, 4);
  const points = ['Site visit assistance', 'Price sheet & availability', 'Home loan guidance', 'Documentation support'];

  return (
    <div className="theme-estate bg-surface">
      <Seo title={`${p.name} – New Launch`} description={p.description} />

      {/* cinematic hero */}
      <section className="relative isolate overflow-hidden bg-brand-900 text-white">
        <Img src={photos[0]?.src} alt={`${p.name} - ${p.location}`} eager className="est-zoom absolute inset-0 -z-20 h-full w-full object-cover" />
        <span className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,#14120f_3%,rgb(20_18_15/0.55)_48%,rgb(20_18_15/0.3))]" aria-hidden="true" />
        <span className="absolute inset-0 -z-10 hidden bg-[linear-gradient(to_right,rgb(20_18_15/0.7),transparent_65%)] lg:block" aria-hidden="true" />
        <div className="container-x flex min-h-[33rem] flex-col justify-between gap-12 pb-24 pt-5 sm:min-h-[38rem] lg:min-h-[41rem] lg:pb-28">
          <div className="flex items-center justify-between gap-3">
            <Link to="/new-launch-properties" className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/30 px-4 py-2 text-xs font-bold uppercase tracking-wider backdrop-blur-md transition hover:border-accent-400 hover:text-accent-400"><ArrowLeft size={15} aria-hidden="true" />All launches</Link>
            <button type="button" onClick={share} className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/30 px-4 py-2 text-xs font-bold uppercase tracking-wider backdrop-blur-md transition hover:border-accent-400 hover:text-accent-400"><Share2 size={14} aria-hidden="true" />{copied ? 'Link copied' : 'Share'}</button>
          </div>

          <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_auto]">
            <Reveal className="min-w-0">
              <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[0.68rem] font-bold uppercase tracking-[0.26em] text-accent-400 sm:text-xs">
                <span>{categoryLabel[p.category] || p.category}</span>
                {p.zone && <><span className="h-px w-7 bg-accent-400/60" aria-hidden="true" /><span>{zoneName(p.zone)}</span></>}
                {p.status && <span className="rounded-full border border-accent-400/60 px-3 py-1 tracking-[0.18em]">{p.status}</span>}
              </p>
              <h1 className="est-serif mt-4 text-[2.45rem] leading-[1.04] sm:text-6xl lg:text-7xl">{p.name}</h1>
              <p className="mt-4 text-base text-white/75 sm:text-lg">by <strong className="font-semibold text-white">{p.developer}</strong></p>
              <p className="mt-2 flex items-start gap-2 text-sm text-white/75 sm:text-base"><MapPin size={17} className="mt-0.5 shrink-0 text-accent-400" aria-hidden="true" />{p.location}</p>
            </Reveal>
            <div className="flex flex-wrap items-center gap-2.5">
              {thumbs.map((ph, k) => (
                <button key={ph.src} type="button" onClick={() => setOpen(k + 1)} aria-label={`Open ${ph.alt}`} className="group h-14 w-14 shrink-0 overflow-hidden rounded-lg ring-1 ring-white/50 transition hover:ring-2 hover:ring-accent-400 sm:h-20 sm:w-20">
                  <Img src={ph.src} alt={ph.alt} className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
                </button>
              ))}
              <button type="button" onClick={() => setOpen(0)} className="inline-flex items-center gap-2 rounded-lg border border-accent-400/70 bg-black/30 px-4 py-3 text-xs font-bold uppercase tracking-wider text-accent-400 backdrop-blur-md transition hover:bg-accent-400 hover:text-brand-900"><Images size={15} aria-hidden="true" />{photos.length > 1 ? `${photos.length} photos` : 'View photo'}</button>
            </div>
          </div>
        </div>
      </section>
      <Lightbox images={photos} index={open} onChange={setOpen} />

      {/* key-facts ribbon overlapping the hero */}
      <div className="container-x relative z-10 -mt-14 sm:-mt-16">
        <Reveal className="overflow-hidden rounded-2xl border border-brand-200 bg-white shadow-[0_30px_60px_-28px_rgb(20_18_15/0.55)] xl:flex">
          <div className="relative flex shrink-0 items-center justify-between gap-4 bg-brand-900 p-5 text-white sm:p-6 xl:w-60">
            <span className="est-grain pointer-events-none absolute inset-0" aria-hidden="true" />
            <div className="relative min-w-0">
              <p className="text-[0.66rem] font-bold uppercase tracking-[0.24em] text-accent-400">{p.price ? p.priceLabel || 'Starting from' : 'Price'}</p>
              <p className="est-serif est-gold-text mt-1 text-3xl sm:text-4xl">{p.price ? <>{formatPrice(p.price)}<span className="text-2xl">+</span></> : 'On request'}</p>
            </div>
            <button type="button" onClick={() => jump('enquire')} className="est-btn est-btn-gold relative hidden shrink-0 sm:inline-flex xl:hidden"><CalendarCheck size={16} aria-hidden="true" />Book site visit</button>
          </div>
          {stats.length > 0 && (
            <ul className="grid min-w-0 flex-1 grid-cols-2 gap-px bg-brand-100 xl:flex xl:[&>li]:flex-1">
              {stats.map(({ icon: Icon, label, value }, i) => (
                <li key={label} className={`flex min-w-0 items-center gap-3 bg-white p-4 ${i === stats.length - 1 && stats.length % 2 ? 'col-span-2 xl:col-span-1' : ''}`}>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-accent-500/40 text-accent-600"><Icon size={18} aria-hidden="true" /></span>
                  <div className="min-w-0 leading-tight"><p className="text-[0.62rem] font-bold uppercase tracking-wider text-brand-400">{label}</p><p className="mt-1 break-words text-sm font-bold text-brand-900">{value}</p></div>
                </li>
              ))}
            </ul>
          )}
          <div className="flex shrink-0 items-center border-t border-brand-100 p-4 sm:hidden xl:flex xl:border-l xl:border-t-0 xl:p-5">
            <button type="button" onClick={() => jump('enquire')} className="est-btn est-btn-gold w-full xl:w-auto"><CalendarCheck size={16} aria-hidden="true" />Book site visit</button>
          </div>
        </Reveal>
      </div>

      {/* section tabs */}
      <div className="sticky top-[3.75rem] z-30 mt-8 border-y border-brand-200 bg-surface/95 backdrop-blur">
        <div className="container-x">
          <ul className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto pt-6 sm:gap-3 sm:pt-8" role="tablist" aria-label="Page sections">
            {tabs.map((t) => (
              <li key={t.id} className="shrink-0">
                <button type="button" role="tab" aria-selected={tab === t.id} onClick={() => jump(t.id)} className={`relative px-3 py-3 text-[0.8rem] font-bold uppercase tracking-wider transition sm:px-4 ${tab === t.id ? 'text-brand-900' : 'text-brand-400 hover:text-brand-800'}`}>
                  {t.label}
                  <span className={`absolute inset-x-3 bottom-0 h-0.5 origin-left bg-accent-500 transition-transform duration-300 ${tab === t.id ? 'scale-x-100' : 'scale-x-0'}`} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="container-x grid gap-12 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-14 xl:grid-cols-[minmax(0,1fr)_23rem]">
        <div className="min-w-0 space-y-14 sm:space-y-20">
          {/* overview */}
          <Section id="overview" n={num('overview')} eyebrow="Overview" title={`About ${p.name}`}>
            <p className="leading-[1.85] text-brand-700 first-letter:est-serif first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-6xl first-letter:leading-[0.8] first-letter:text-accent-500 sm:text-[1.05rem]">{p.description}</p>
            {p.highlights?.length > 0 && (
              <ul className="mt-8 grid gap-x-10 sm:grid-cols-2">
                {p.highlights.map((h) => <li key={h} className="flex gap-3 border-t border-brand-200 py-4 text-sm leading-relaxed text-brand-700"><span className="mt-1.5 h-2 w-2 shrink-0 rotate-45 bg-accent-500" aria-hidden="true" />{h}</li>)}
              </ul>
            )}
            <h3 className="est-serif mb-2 mt-10 text-xl text-brand-900">Project specifications</h3>
            <dl className="grid gap-x-12 sm:grid-cols-2">
              {spec.map(([k, v]) => (
                <div key={k} className="flex min-w-0 items-baseline justify-between gap-4 border-b border-brand-200 py-3 text-sm">
                  <dt className="shrink-0 text-[0.68rem] font-bold uppercase tracking-wider text-brand-400">{k}</dt>
                  <dd className="min-w-0 break-words text-right font-semibold text-brand-900">{v}</dd>
                </div>
              ))}
            </dl>
          </Section>

          {/* pricing */}
          {rows.length > 0 && (
            <Section id="pricing" n={num('pricing')} eyebrow="Pricing" title="Configurations & price list" sub="Available typologies, sizes and starting costs">
              <ul className="divide-y divide-brand-200 overflow-hidden rounded-2xl border border-brand-200 bg-white">
                {rows.map((r) => (
                  <li key={r.name} className="grid gap-3 p-5 transition hover:bg-accent-50/60 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_auto] sm:items-center sm:gap-6">
                    <div className="min-w-0"><p className="est-serif text-xl text-brand-900">{r.name}</p>{r.size && <p className="mt-1 flex items-center gap-2 text-sm text-brand-500"><Ruler size={14} className="text-accent-600" aria-hidden="true" />{r.size}</p>}</div>
                    <div>
                      <p className="est-serif text-2xl text-accent-600">{priceOf(r) ? <>{r.first && <span className="mr-1.5 font-sans text-[0.65rem] font-bold uppercase tracking-wider text-brand-400">From</span>}{priceOf(r)}</> : <span className="font-sans text-base text-brand-500">Price on request</span>}</p>
                      {rateOf(r) && <p className="mt-0.5 text-xs font-semibold text-brand-400">Est. rate {rateOf(r)}</p>}
                    </div>
                    <a href={msg(`Hi Bethel Associates, please share the floor plan and cost sheet for ${r.name} at ${p.name}.`)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-brand-800 transition hover:text-accent-600">Cost sheet <ArrowRight size={15} aria-hidden="true" /></a>
                  </li>
                ))}
              </ul>
              <p className="mt-4 border-l-2 border-accent-500 bg-accent-50/70 px-4 py-3 text-xs leading-relaxed text-brand-600 sm:text-sm">Prices vary by floor, facing and inventory. The starting price applies to the smallest available unit; estimated rates are indicative. Contact our team for the exact all-inclusive cost sheet.</p>
            </Section>
          )}

          {/* amenities */}
          <Section id="amenities" n={num('amenities')} eyebrow="Amenities" title="Lifestyle & recreation" sub={`Facilities at ${p.name}`}>
            {amenities.length > 0 ? (
              <>
                {amenities.length > 1 && (
                  <div className="no-scrollbar mb-6 flex gap-5 overflow-x-auto border-b border-brand-200 sm:flex-wrap sm:overflow-visible">
                    {['All', ...amenities.map((g) => g.group)].map((g) => (
                      <button key={g} type="button" aria-pressed={amenFilter === g} onClick={() => setAmenFilter(g)} className={`relative shrink-0 pb-3 text-xs font-bold uppercase tracking-wider transition ${amenFilter === g ? 'text-brand-900' : 'text-brand-400 hover:text-brand-800'}`}>{g}<span className={`absolute inset-x-0 -bottom-px h-0.5 bg-accent-500 transition-transform duration-300 ${amenFilter === g ? 'scale-x-100' : 'scale-x-0'}`} aria-hidden="true" /></button>
                    ))}
                  </div>
                )}
                <div className="grid gap-8 md:grid-cols-2">
                  {shown.map(({ group, items }) => {
                    const I = GROUP_ICON[group] || Star;
                    return (
                      <div key={group}>
                        <h3 className="est-serif mb-3 flex items-center gap-3 text-lg text-brand-900"><span className="grid h-9 w-9 place-items-center rounded-full bg-brand-900 text-accent-400"><I size={16} aria-hidden="true" /></span>{group}</h3>
                        <ul className="grid gap-2 sm:grid-cols-2">{items.map((it) => <li key={it} className="flex items-center gap-2.5 rounded-lg border border-brand-200 bg-white px-3 py-2.5 text-sm font-medium text-brand-700"><span className="h-1.5 w-1.5 shrink-0 rotate-45 bg-accent-500" aria-hidden="true" />{it}</li>)}</ul>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="flex flex-col items-start gap-4 rounded-2xl border border-dashed border-brand-300 bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-brand-600"><strong className="est-serif block text-lg text-brand-900">Full amenity list on request</strong>Ask our team for the developer's verified list of clubhouse, sports and community facilities.</p>
                <a href={msg(`Hi Bethel Associates, please share the amenities list for ${p.name}.`)} target="_blank" rel="noopener noreferrer" className="est-btn est-btn-gold shrink-0"><MessageCircle size={16} aria-hidden="true" />Ask on WhatsApp</a>
              </div>
            )}
          </Section>

          {/* connectivity */}
          <Section id="connectivity" n={num('connectivity')} eyebrow="Connectivity" title="Location advantages" sub="What makes this address convenient">
            {links.length > 0 ? (
              <ol className="relative ml-3 space-y-5 border-l border-accent-500/50 pl-7">
                {links.map((l) => <li key={l} className="relative text-sm leading-relaxed text-brand-700 sm:text-base"><span className="absolute -left-[2.05rem] top-1 grid h-4 w-4 place-items-center rounded-full bg-accent-500 ring-4 ring-surface" aria-hidden="true" />{l}</li>)}
              </ol>
            ) : (
              <div className="rounded-2xl border border-dashed border-brand-300 bg-white p-6 text-sm text-brand-600">Distances to metro, schools, hospitals and malls are being verified for {p.name}. Ask our team for a verified rundown.</div>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={waMap} target="_blank" rel="noopener noreferrer" className="est-btn est-btn-wa"><MessageCircle size={16} aria-hidden="true" />Ask about nearby places</a>
              <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="est-btn est-btn-line text-brand-800 hover:bg-brand-900 hover:text-accent-400"><ExternalLink size={16} aria-hidden="true" />Open in Google Maps</a>
            </div>
          </Section>

          {/* map */}
          {hasMap && (
            <Section id="map" n={num('map')} eyebrow="Map" title="Map & neighbourhood" sub={p.location}>
              <MapEmbed src={`https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=14&output=embed`} title={`${p.name} location`} className="!rounded-2xl !border-brand-200" />
            </Section>
          )}

          {/* legal & support */}
          <Section id="legal" n={num('legal')} eyebrow="Legal & support" title="Developer & documentation" sub="Know who is building it, and how we help you buy">
            <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
              <div className="relative overflow-hidden rounded-2xl bg-brand-900 p-6 text-white">
                <span className="est-grain pointer-events-none absolute inset-0" aria-hidden="true" />
                <p className="relative text-[0.66rem] font-bold uppercase tracking-[0.24em] text-accent-400">Developer</p>
                <p className="est-serif relative mt-1 text-2xl">{p.developer}</p>
                {p.reraNo ? (<><p className="relative mt-5 text-[0.66rem] font-bold uppercase tracking-[0.24em] text-accent-400">RERA registration</p><p className="relative mt-1 break-all text-sm font-semibold text-white/90">{p.reraNo}</p></>) : <p className="relative mt-5 text-sm text-white/70">Ask our team for the RERA registration and approvals for this project.</p>}
                {p.url && <a href={p.url} target="_blank" rel="noopener noreferrer" className="relative mt-5 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-accent-400 hover:text-white"><ExternalLink size={14} aria-hidden="true" />Developer website</a>}
              </div>
              <ul className="grid gap-x-8 sm:grid-cols-2">
                {[[Search, 'Site visit support', 'We arrange and accompany your visit to the project.'], [FileText, 'Documentation help', 'Guidance on agreements, khata and registration paperwork.'], [Landmark, 'Home loan assistance', 'Help with eligibility and bank loan processing.'], [KeyRound, 'Booking support', 'Assistance from price sheet to booking and handover.']].map(([I, t, d]) => (
                  <li key={t} className="flex gap-3 border-t border-brand-200 py-4"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-accent-500/40 text-accent-600"><I size={17} aria-hidden="true" /></span><div><p className="text-sm font-bold text-brand-900">{t}</p><p className="mt-0.5 text-xs leading-relaxed text-brand-500">{d}</p></div></li>
                ))}
              </ul>
            </div>
          </Section>
        </div>

        {/* sticky enquiry column (desktop) */}
        <aside className="hidden lg:block" aria-label="Enquiry">
          <div className="sticky top-36 space-y-4">
            <div className="relative overflow-hidden rounded-2xl bg-brand-900 text-white shadow-2xl shadow-brand-900/30">
              <span className="est-grain pointer-events-none absolute inset-0" aria-hidden="true" />
              <span className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-accent-500/30 blur-3xl" aria-hidden="true" />
              <div className="relative p-6">
                <p className="inline-flex items-center gap-2 text-[0.66rem] font-bold uppercase tracking-[0.24em] text-accent-400"><ShieldCheck size={14} aria-hidden="true" />Bethel Associates desk</p>
                <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-white/60">{p.price ? p.priceLabel || 'Starting from' : 'Price'}</p>
                <p className="est-serif est-gold-text text-4xl">{p.price ? <>{formatPrice(p.price)}<span className="text-2xl">+</span></> : 'On request'}</p>
                <p className="mt-3 text-sm leading-relaxed text-white/70">Floor plans, master layout and the latest price sheet — shared on request by our team.</p>
                <div className="mt-5 grid gap-2.5">
                  <a href={waBrochure} target="_blank" rel="noopener noreferrer" className="est-btn est-btn-gold"><Download size={16} aria-hidden="true" />Brochure &amp; price list</a>
                  <button type="button" onClick={() => jump('enquire')} className="est-btn est-btn-line border-white/40 text-white hover:bg-white hover:text-brand-900"><CalendarCheck size={16} aria-hidden="true" />Schedule a site visit</button>
                  <a href={`tel:${site.tel}`} className="est-btn est-btn-line border-white/40 text-white hover:bg-white hover:text-brand-900"><Phone size={16} aria-hidden="true" />Call {site.phone}</a>
                </div>
              </div>
              <ul className="relative space-y-2.5 border-t border-white/10 bg-white/5 p-5 text-sm text-white/85">
                {points.map((t) => <li key={t} className="flex items-center gap-2.5"><Check size={15} className="shrink-0 text-accent-400" aria-hidden="true" />{t}</li>)}
              </ul>
            </div>
            {p.reraNo && <p className="flex items-start gap-2 rounded-xl border border-accent-500/40 bg-accent-50 p-4 text-xs font-semibold text-brand-700"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-accent-600" aria-hidden="true" /><span className="min-w-0 break-all">RERA: {p.reraNo}</span></p>}
          </div>
        </aside>
      </div>

      {/* more launches */}
      {related.list?.length > 0 && (
        <section id="more" className="scroll-mt-40 border-t border-brand-200 bg-white py-14 sm:py-20">
          <div className="container-x">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
              <div><p className="text-[0.68rem] font-bold uppercase tracking-[0.26em] text-accent-600">Recommended</p><h2 className="est-serif mt-1 text-2xl text-brand-900 sm:text-4xl">More new launches{related.total ? ` in ${zoneName(p.zone)}` : ''}</h2></div>
              <Link to="/new-launch-properties" className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-brand-800 hover:text-accent-600">View all launches <ArrowRight size={15} aria-hidden="true" /></Link>
            </div>
            <div className="m-scroll grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{related.list.map((r, i) => <NewLaunchCard key={r.id} property={r} index={i} />)}</div>
          </div>
        </section>
      )}

      {/* closing enquiry */}
      <section id="enquire" className="relative isolate scroll-mt-28 overflow-hidden bg-brand-900 py-14 text-white sm:py-20">
        <span className="est-grain pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
        <span className="pointer-events-none absolute -left-20 top-0 -z-10 h-72 w-72 rounded-full bg-accent-500/20 blur-3xl" aria-hidden="true" />
        <div className="container-x grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
          <Reveal>
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.26em] text-accent-400">Enquire</p>
            <h2 className="est-serif mt-2 text-3xl leading-tight sm:text-5xl">Interested in <span className="est-gold-text">{p.name}</span>?</h2>
            <p className="mt-4 max-w-md text-white/75">Talk to our team for price sheets, site visits and booking support.</p>
            <ul className="mt-6 space-y-3">
              {['Site visit assistance', 'Price sheet and availability', 'Booking and home loan guidance'].map((t) => <li key={t} className="flex items-center gap-3 text-sm font-semibold text-white/90"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-accent-400/60 text-accent-400"><Check size={13} aria-hidden="true" /></span>{t}</li>)}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={`tel:${site.tel}`} className="est-btn est-btn-gold"><Phone size={16} aria-hidden="true" />Call {site.phone}</a>
              <a href={wa} target="_blank" rel="noopener noreferrer" className="est-btn est-btn-wa"><MessageCircle size={16} aria-hidden="true" />WhatsApp us</a>
            </div>
          </Reveal>
          <Reveal className="hdr-grad rounded-[1.6rem] p-[2px] shadow-2xl shadow-black/40 [&>form]:h-full [&>form]:rounded-[1.5rem]">
            <ContactForm variant="newlaunch" subject={p.name} source={`New launch: ${p.name}`} />
          </Reveal>
        </div>
      </section>

      {/* sticky action bar */}
      <div className={`fixed inset-x-0 bottom-0 z-40 border-t border-accent-500/30 bg-brand-900/95 text-white shadow-[0_-12px_30px_-12px_rgb(0_0_0/0.5)] backdrop-blur transition duration-300 ${bar ? 'translate-y-0' : 'translate-y-full'}`} aria-hidden={!bar}>
        <div className="container-x flex items-center justify-between gap-3 py-3 pl-[4.5rem] pr-[6.25rem] sm:pl-20 sm:pr-28">
          <div className="hidden min-w-0 md:block"><p className="truncate text-[0.66rem] font-bold uppercase tracking-[0.22em] text-accent-400">{p.developer}</p><p className="est-serif truncate text-base">{p.name}{p.price ? <span className="ml-3 text-accent-400">{formatPrice(p.price)}+</span> : null}</p></div>
          <div className="flex flex-1 items-center justify-end gap-2 sm:gap-3 md:flex-none">
            <a href={wa} target="_blank" rel="noopener noreferrer" tabIndex={bar ? 0 : -1} className="est-btn est-btn-wa !px-4 !py-2.5 !text-[0.7rem] sm:!text-xs"><MessageCircle size={15} aria-hidden="true" /><span className="hidden sm:inline">WhatsApp enquiry</span><span className="sm:hidden">WhatsApp</span></a>
            <button type="button" tabIndex={bar ? 0 : -1} onClick={() => jump('enquire')} className="est-btn est-btn-gold !px-4 !py-2.5 !text-[0.7rem] sm:!text-xs"><CalendarCheck size={15} aria-hidden="true" /><span className="sm:hidden">Visit</span><span className="hidden sm:inline">Book site visit</span></button>
          </div>
        </div>
      </div>
      {bar && <span className="block h-16" aria-hidden="true" />}
    </div>
  );
}
