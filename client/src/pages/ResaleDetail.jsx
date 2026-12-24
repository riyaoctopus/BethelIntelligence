import { useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Bath, BedDouble, Building, CalendarCheck, Car, Check, ChevronLeft, ChevronRight, Compass, FileText, Images, KeyRound, Layers, MapPin, Maximize2, MessageCircle, Phone, Share2, Sofa } from 'lucide-react';
import { useApi } from '../lib/api.js';
import { useContent } from '../context/ContentContext.jsx';
import Seo from '../components/Seo.jsx';
import Lightbox from '../components/Lightbox.jsx';
import ContactForm from '../components/ContactForm.jsx';
import ResaleCard from '../components/ResaleCard.jsx';
import NotFound from './NotFound.jsx';
import { bhk, inr, mapFor, perSqft, photoUrl, sqft } from '../lib/resale.js';

const Block = ({ id, title, className = '', children }) => (
  <section id={id} className={`flex min-w-0 scroll-mt-36 flex-col rounded-[1.6rem] bg-white p-5 ring-1 ring-brand-100 sm:p-7 ${className}`}>
    <h2 className="flex items-center gap-3 font-resale text-lg font-bold text-brand-900 sm:text-xl"><span className="h-5 w-1.5 rounded-full bg-accent-500" aria-hidden="true" />{title}</h2>
    <div className="mt-4 flex flex-1 flex-col">{children}</div>
  </section>
);

// Rough monthly instalment with the visitor's own down payment; clearly labelled as an estimate.
function Emi({ price }) {
  const [down, setDown] = useState(20);
  const [yrs, setYrs] = useState(20);
  const rate = 8.5;
  const P = price * (1 - down / 100);
  const r = rate / 1200;
  const n = yrs * 12;
  const emi = (P * r * (1 + r) ** n) / ((1 + r) ** n - 1);
  return (
    <div className="space-y-5">
      <div className="space-y-4">
        {[['Down payment', down, setDown, 10, 60, 5, `${down}% · ${inr((price * down) / 100)}`], ['Loan tenure', yrs, setYrs, 5, 30, 1, `${yrs} years`]].map(([label, v, set, min, max, step, out]) => (
          <label key={label} className="block">
            <span className="flex justify-between gap-3 text-sm font-semibold text-brand-700"><span>{label}</span><span className="font-bold text-brand-900">{out}</span></span>
            <input type="range" min={min} max={max} step={step} value={v} onChange={(e) => set(Number(e.target.value))} className="mt-2 w-full accent-accent-500" />
          </label>
        ))}
      </div>
      <div className="rounded-2xl bg-brand-900 px-7 py-5 text-center text-white">
        <p className="text-[0.65rem] uppercase tracking-[0.16em] text-white/60">Estimated EMI</p>
        <p className="mt-1 font-resale text-3xl font-bold text-accent-400">{inr(emi)}</p>
        <p className="text-xs text-white/60">per month at {rate}%</p>
      </div>
      <p className="text-xs text-slate-500">Indicative only. The rate and loan amount depend on the lender and your profile. <Link to="/home-loans" className="font-bold text-accent-600 underline underline-offset-2">Home loan help</Link></p>
    </div>
  );
}

// Large photo with arrows and a thumbnail rail; swipes on touch screens.
function Gallery({ p, onOpen }) {
  const [n, setN] = useState(0);
  const track = useRef(null);
  const rail = useRef(null);
  const total = p.photos.length;
  const go = (i) => track.current?.scrollTo({ left: ((i + total) % total) * track.current.clientWidth, behavior: 'smooth' });
  const onScroll = (e) => {
    const i = Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth);
    if (i === n) return;
    setN(i);
    const thumb = rail.current?.children[i];
    if (thumb) rail.current.scrollTo({ left: thumb.offsetLeft - rail.current.clientWidth / 2 + thumb.clientWidth / 2, behavior: 'smooth' });
  };
  const arrow = 'absolute top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-brand-900 shadow-lg transition hover:bg-accent-500 hover:text-white';

  if (!total) return <div className="grid aspect-[4/3] place-items-center rounded-[1.6rem] bg-brand-100 text-sm font-semibold text-brand-600">Photos on request</div>;
  return (
    <div className="flex min-w-0 flex-col">
      <div className="relative overflow-hidden rounded-[1.6rem] bg-brand-900 lg:min-h-[26rem] lg:flex-1">
        <div ref={track} onScroll={onScroll} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto lg:absolute lg:inset-0">
          {p.photos.map((a, i) => (
            <button key={a} type="button" onClick={() => onOpen(i)} aria-label={`Enlarge photo ${i + 1}`} className="aspect-[4/3] w-full shrink-0 snap-center lg:aspect-auto lg:h-full">
              <img src={photoUrl(p.imageBase, p.id, a, 828)} alt={`${p.title} photo ${i + 1}`} loading={i ? 'lazy' : 'eager'} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
        {total > 1 && (
          <>
            <button type="button" onClick={() => go(n - 1)} aria-label="Previous photo" className={`${arrow} left-3`}><ChevronLeft size={20} aria-hidden="true" /></button>
            <button type="button" onClick={() => go(n + 1)} aria-label="Next photo" className={`${arrow} right-3`}><ChevronRight size={20} aria-hidden="true" /></button>
          </>
        )}
        <button type="button" onClick={() => onOpen(n)} className="absolute bottom-3 right-3 inline-flex items-center gap-2 rounded-full bg-black/65 px-4 py-2 text-xs font-bold text-white backdrop-blur transition hover:bg-accent-500"><Images size={14} aria-hidden="true" />{n + 1} / {total}</button>
      </div>
      {total > 1 && (
        <div ref={rail} className="no-scrollbar relative mt-3 flex gap-2 overflow-x-auto p-1">
          {p.photos.map((a, i) => (
            <button key={a} type="button" onClick={() => go(i)} aria-label={`Show photo ${i + 1}`} aria-current={i === n} className={`h-16 w-[5.5rem] shrink-0 overflow-hidden rounded-xl bg-brand-100 transition ${i === n ? 'ring-2 ring-accent-500' : 'opacity-60 hover:opacity-100'}`}>
              <img src={photoUrl(p.imageBase, p.id, a, 384)} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ResaleDetail() {
  const { slug } = useParams();
  const { data: p, error, loading } = useApi(`/api/resale/${slug}`);
  const { site } = useContent();
  const [light, setLight] = useState(null);
  const [copied, setCopied] = useState(false);

  if (error?.status === 404) return <NotFound />;
  if (loading || !p) return <div className="theme-resale grid min-h-[60vh] place-items-center bg-surface text-brand-600">{error ? 'We could not load this home. Please refresh the page.' : 'Loading…'}</div>;

  const rate = perSqft(p);
  const wa = `${site.whatsapp}?text=${encodeURIComponent(`Hi Bethel Associates, I would like to visit the resale home "${p.title}" (${p.priceLabel}).`)}`;
  const big = p.photos.map((a) => ({ src: photoUrl(p.imageBase, p.id, a), alt: p.title }));
  const specs = [
    [BedDouble, 'Configuration', p.beds ? bhk(p) : ''],
    [Bath, 'Bathrooms', p.baths || ''],
    [Maximize2, 'Area', p.areaSqft ? sqft(p.areaSqft) : ''],
    [Building, 'Type', p.propertyType || p.kind],
    [Layers, 'Floor', p.floor],
    [Compass, 'Facing', p.facing],
    [Sofa, 'Furnishing', p.furnishing],
    [Car, 'Parking', p.parking],
    [KeyRound, 'Possession', p.availability],
    [BadgeCheck, 'RERA number', p.rera],
    [FileText, 'Khata certificate', p.kind === 'Plot' ? 'Ask our team' : ''],
  ].filter(([, , v]) => v);
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: p.title, url: window.location.href });
      else { await navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 1800); }
    } catch { /* share sheet closed */ }
  };
  const place = mapFor(p);
  // the four facts buyers check first, shown beside the photos
  const highlights = [
    [BedDouble, 'Bedrooms', p.beds || '–'],
    [Bath, 'Bathrooms', p.baths || '–'],
    [Maximize2, 'Sq ft', p.areaSqft ? Math.round(p.areaSqft).toLocaleString('en-IN') : '–'],
    [Compass, 'Facing', p.facing || '–'],
  ];
  const emi = p.price > 0 && !p.sold;
  const extras = Boolean(p.description) || p.amenities.length > 0;
  const tabs = [['overview', 'Overview'], p.description && ['about', 'About'], p.amenities.length > 0 && ['amenities', 'Amenities'], emi && ['emi', 'EMI'], ['location', 'Location'], ['enquire', 'Enquire']].filter(Boolean);

  return (
    <div className="theme-resale bg-surface pb-24 lg:pb-16">
      <Seo title={p.title} description={`${p.title} for sale in ${p.locality}, ${p.priceLabel}.`} />

      <div className="container-x pt-6">
        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-xs text-slate-500"><Link to="/" className="shrink-0 hover:text-brand-900">Home</Link><ChevronRight size={12} className="shrink-0" aria-hidden="true" /><Link to="/resale-properties" className="shrink-0 hover:text-brand-900">Resale Properties</Link><ChevronRight size={12} className="shrink-0" aria-hidden="true" /><span className="truncate text-accent-600">{p.title}</span></nav>

        <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
          <Gallery key={p.id} p={p} onOpen={setLight} />

          <header className="min-w-0 rounded-[1.6rem] bg-white p-5 shadow-[0_30px_60px_-36px_rgb(46_22_36/0.7)] ring-1 ring-brand-100 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 flex-wrap gap-1.5 text-[0.6rem] font-bold uppercase tracking-[0.08em] sm:gap-2 sm:text-[0.65rem] sm:tracking-[0.12em]">
                <span className={`rounded-full px-3 py-1 text-white ${p.sold ? 'bg-red-600' : 'bg-emerald-600'}`}>{p.sold ? 'Sold' : 'For resale'}</span>
                <span className="rounded-full bg-brand-900 px-3 py-1 text-white">{p.kind}</span>
                {p.furnishing && <span className="rounded-full bg-brand-100 px-3 py-1 text-brand-800">{p.furnishing}</span>}
              </div>
              <button type="button" onClick={share} aria-label={copied ? 'Link copied' : 'Share this home'} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-800 transition hover:bg-accent-500 hover:text-white">{copied ? <Check size={17} aria-hidden="true" /> : <Share2 size={17} aria-hidden="true" />}</button>
            </div>
            <h1 className="mt-3 font-resale text-2xl font-bold leading-tight tracking-tight text-brand-900 sm:text-[1.9rem]">{p.title}</h1>
            <p className="mt-2 flex items-start gap-1.5 text-sm text-slate-600"><MapPin size={16} className="mt-0.5 shrink-0 text-accent-500" aria-hidden="true" />{p.address}</p>

            <div className="resale-lines mt-4 flex flex-wrap items-end justify-between gap-2 rounded-2xl bg-brand-900 px-5 py-4 text-white">
              <div>
                <p className="text-[0.65rem] uppercase tracking-[0.16em] text-white/60">{p.sold ? 'Listed price' : 'Asking price'}</p>
                <p className="font-resale text-4xl font-bold text-accent-400">{p.priceLabel}</p>
              </div>
              {rate > 0 && <p className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold">{inr(rate)} / sq ft</p>}
            </div>

            <dl className="mt-4 grid grid-cols-4 divide-x divide-brand-100 rounded-2xl border border-brand-100 py-3 text-center">
              {highlights.map(([Icon, label, value]) => (
                <div key={label} className="min-w-0 px-1">
                  <Icon size={18} className="mx-auto text-accent-500" aria-hidden="true" />
                  <dd className="mt-1.5 truncate font-resale text-sm font-bold text-brand-900">{value}</dd>
                  <dt className="truncate text-[0.65rem] text-slate-500">{label}</dt>
                </div>
              ))}
            </dl>

            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              <a href="#enquire" className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-500 px-4 py-3 text-sm font-bold text-white transition hover:bg-accent-600 sm:col-span-2"><CalendarCheck size={17} aria-hidden="true" />Book a site visit</a>
              <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#25d366] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#1ebe5b]"><MessageCircle size={17} aria-hidden="true" />WhatsApp</a>
              <a href={`tel:${site.tel}`} className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-brand-900 px-3 py-2.5 text-sm font-bold text-brand-900 transition hover:bg-brand-900 hover:text-white"><Phone size={16} aria-hidden="true" />Call us</a>
            </div>
            {p.updatedAt && <p className="mt-3 text-center text-xs text-slate-500">Listing updated {new Date(p.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>}
          </header>
        </div>
      </div>

      {/* section tabs stay under the site header */}
      <nav aria-label="On this page" className="sticky top-[4.25rem] z-30 mt-6 border-y border-brand-100 bg-white/90 backdrop-blur-md">
        <ul className="container-x no-scrollbar flex justify-between gap-0.5 overflow-x-auto py-2 sm:justify-start sm:gap-1">
          {tabs.map(([id, label]) => <li key={id}><a href={`#${id}`} className="block whitespace-nowrap rounded-full px-1.5 py-2 text-xs font-bold sm:px-4 sm:text-sm text-brand-700 transition hover:bg-brand-900 hover:text-white">{label}</a></li>)}
        </ul>
      </nav>

      <div className="container-x">
        {/* two rows of paired blocks, so tops and bottoms line up across the columns */}
        <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
          <Block id="overview" title="The home at a glance" className={emi ? '' : 'lg:col-span-2'}>
            <dl className="grid flex-1 auto-rows-fr gap-x-8 sm:grid-cols-2">
              {specs.map(([Icon, label, value]) => (
                <div key={label} className="flex items-center gap-3 border-b border-dashed border-brand-100 py-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-accent-50 text-accent-600"><Icon size={16} aria-hidden="true" /></span>
                  <dt className="text-sm text-slate-500">{label}</dt>
                  <dd className="ml-auto text-right text-sm font-bold text-brand-900">{value}</dd>
                </div>
              ))}
            </dl>
          </Block>

          {extras && (
            <div className={`flex min-w-0 flex-col gap-6 [&>section:last-child]:flex-1 ${emi ? 'lg:col-start-1 lg:row-start-2' : ''}`}>
              {p.description && (
                <Block id="about" title="About this home">
                  <ul className="space-y-2 text-sm leading-relaxed text-slate-700">
                    {p.description.split('\n').map((line, i) => <li key={i}>{line}</li>)}
                  </ul>
                </Block>
              )}
              {p.amenities.length > 0 && (
                <Block id="amenities" title="Amenities">
                  <ul className="grid grid-cols-2 gap-2 sm:grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))]">
                    {p.amenities.map((a) => <li key={a} className="flex items-center gap-2 rounded-xl bg-brand-50 px-2.5 py-2.5 text-xs sm:px-3 sm:text-[0.82rem] font-semibold text-brand-800 ring-1 ring-brand-100"><Check size={14} className="shrink-0 text-accent-500" aria-hidden="true" />{a}</li>)}
                  </ul>
                </Block>
              )}
            </div>
          )}

          {emi && <Block id="emi" title="What could the EMI be?" className="lg:col-start-2 lg:row-start-1"><Emi key={p.id} price={p.price} /></Block>}

          <Block id="location" title="Where it is" className={extras ? (emi ? 'lg:col-start-2 lg:row-start-2' : '') : 'lg:col-span-2'}>
            <div className="relative min-h-72 flex-1 overflow-hidden rounded-2xl ring-1 ring-brand-100">
              <iframe title={`Map of ${place.name}`} src={place.embed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className={`absolute inset-0 h-full w-full ${place.pinOnly ? 'pointer-events-none' : ''}`} />
              {place.pinOnly && (
                <div className="pointer-events-none absolute bottom-1/2 left-1/2 flex w-max max-w-[85%] -translate-x-1/2 flex-col items-center">
                  <span className="rounded-full bg-brand-900 px-3 py-1.5 text-center text-xs font-bold text-white shadow-lg">{place.name}</span>
                  <MapPin size={34} className="-mb-1 fill-accent-500 text-brand-900" aria-hidden="true" />
                </div>
              )}
            </div>
            <p className="mt-3 text-sm font-bold text-brand-900">{place.name}</p>
            <p className="text-xs leading-relaxed text-slate-500">{p.address}</p>
            <a href={place.open} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-2 self-start text-sm font-bold text-accent-600">Open in Google Maps <ArrowRight size={15} aria-hidden="true" /></a>
          </Block>
        </div>

        <div id="enquire" className="mt-8 scroll-mt-32">
          <ContactForm variant="property" subject={p.title} source={`Resale: ${p.title}`} />
        </div>

        {p.related.length > 0 && (
          <section className="mt-12">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="font-resale text-2xl font-bold text-brand-900">Homes in a similar budget</h2>
              <Link to="/resale-properties" className="inline-flex items-center gap-1.5 text-sm font-bold text-accent-600">See all <ArrowRight size={15} aria-hidden="true" /></Link>
            </div>
            <ul className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {p.related.map((r) => <li key={r.id} className="min-w-0"><ResaleCard p={r} base={p.imageBase} /></li>)}
            </ul>
          </section>
        )}
      </div>

      {/* phone action bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-brand-100 bg-white/95 py-2.5 pl-20 pr-20 shadow-[0_-12px_30px_-18px_rgb(46_22_36/0.6)] backdrop-blur lg:hidden">
        <p className="min-w-0 flex-1 font-resale text-lg font-bold leading-none text-brand-900"><span className="block truncate">{p.priceLabel}</span><span className="text-[0.65rem] font-medium text-slate-500">{p.locality}</span></p>
        <a href="#enquire" className="rounded-xl bg-accent-500 px-4 py-3 text-sm font-bold text-white">Book visit</a>
      </div>

      <Lightbox images={big} index={light} onChange={setLight} />
    </div>
  );
}
