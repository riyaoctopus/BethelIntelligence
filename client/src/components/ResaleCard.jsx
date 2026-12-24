import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bath, BedDouble, ChevronLeft, ChevronRight, Compass, ImageOff, MapPin, Maximize2, MessageCircle, Trees } from 'lucide-react';
import { useContent } from '../context/ContentContext.jsx';
import { inr, perSqft, photoUrl } from '../lib/resale.js';

const MAX = 5; // photos you can flip through on a card

// Resale listing card: swipeable photo, details, then price and actions under a divider. Also works as a row (list view).
export default function ResaleCard({ p, base, view = 'grid' }) {
  const { site } = useContent();
  const track = useRef(null);
  const [n, setN] = useState(0);
  const photos = p.photos.slice(0, MAX);
  const to = `/resale-properties/${p.slug}`;
  const rate = perSqft(p);
  const go = (d) => {
    const el = track.current;
    el?.scrollTo({ left: el.clientWidth * ((n + d + photos.length) % photos.length), behavior: 'smooth' });
  };
  const wa = `${site.whatsapp}?text=${encodeURIComponent(`Hi Bethel Associates, I am interested in the resale home "${p.title}" (${p.priceLabel}).`)}`;
  // always three columns, so cards line up
  const specs = p.kind === 'Plot'
    ? [[Maximize2, p.areaSqft ? Math.round(p.areaSqft).toLocaleString('en-IN') : '–', 'sq ft'], [Trees, 'Plot', 'type'], [Compass, p.facing || '–', 'facing']]
    : [[BedDouble, p.beds || '–', 'Bedrooms'], [Bath, p.baths || '–', 'Bathrooms'], [Maximize2, p.areaSqft ? Math.round(p.areaSqft).toLocaleString('en-IN') : '–', 'sq ft']];

  const list = view === 'list';
  const media = (
    <>
      <div ref={track} onScroll={(e) => setN(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))} className="no-scrollbar absolute inset-0 flex snap-x snap-mandatory overflow-x-auto">
        {photos.length === 0 && <div className="grid h-full w-full shrink-0 place-items-center text-brand-500"><ImageOff size={30} aria-label="No photo yet" /></div>}
        {photos.map((a, i) => (
          <Link key={a} to={to} tabIndex={-1} aria-hidden="true" className="h-full w-full shrink-0 snap-center">
            <img src={photoUrl(base, p.id, a, 828)} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
          </Link>
        ))}
      </div>
      <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[0.68rem] font-bold uppercase tracking-wider text-brand-900 shadow">{p.kind}</span>
      {photos.length > 1 && (
        <>
          <span className="pointer-events-none absolute right-3 top-4 flex gap-1" aria-hidden="true">{photos.map((a, i) => <span key={a} className={`h-1.5 rounded-full shadow transition-all ${i === n ? 'w-4 bg-white' : 'w-1.5 bg-white/60'}`} />)}</span>
          {[[-1, ChevronLeft, 'Previous photo', 'left-2'], [1, ChevronRight, 'Next photo', 'right-2']].map(([step, Icon, label, side]) => (
            <button key={label} type="button" onClick={() => go(step)} aria-label={`${label} of ${p.title}`} className={`absolute top-1/2 ${side} grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-brand-900 shadow transition hover:bg-accent-500 hover:text-white focus-visible:opacity-100 [@media(hover:hover)]:opacity-0 group-hover:!opacity-100`}><Icon size={18} aria-hidden="true" /></button>
          ))}
        </>
      )}
    </>
  );
  const name = (
    <>
      <h3 className="truncate font-resale text-base font-semibold text-brand-900"><Link to={to} className="transition hover:text-accent-600">{p.title}</Link></h3>
      <p className="mt-0.5 flex items-center gap-1.5 text-[0.8rem] text-slate-500"><MapPin size={13} className="shrink-0 text-accent-500" aria-hidden="true" /><span className="truncate">{p.locality}{p.furnishing ? ` · ${p.furnishing}` : ''}</span></p>
    </>
  );
  const strip = (
    <ul className="flex flex-wrap gap-1.5">
      {specs.map(([Icon, value, label]) => (
        <li key={label} className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1.5 text-xs text-brand-700"><Icon size={13} className="shrink-0 text-accent-500" aria-hidden="true" /><span className="font-bold text-brand-900">{value}</span>{label === 'Bedrooms' ? 'Bed' : label === 'Bathrooms' ? 'Bath' : label === 'sq ft' ? 'sq ft' : ''}</li>
      ))}
    </ul>
  );
  const stub = (
    <div className="flex items-center justify-between gap-3">
      <p className="min-w-0"><span className="block truncate font-resale text-2xl font-bold leading-tight text-accent-600">{p.priceLabel}</span>{rate > 0 && <span className="block text-xs text-slate-500">{inr(rate)} / sq ft</span>}</p>
      <div className="flex shrink-0 items-center gap-2">
        <a href={wa} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp about ${p.title}`} className="grid h-11 w-11 place-items-center rounded-full border-2 border-[#25d366] text-[#128c4a] transition hover:bg-[#25d366] hover:text-white"><MessageCircle size={17} aria-hidden="true" /></a>
        <Link to={to} aria-label={`View details of ${p.title}`} className="grid h-11 w-11 place-items-center rounded-full bg-brand-900 text-white transition duration-300 hover:bg-accent-600 group-hover:rotate-[-45deg]"><ArrowRight size={18} aria-hidden="true" /></Link>
      </div>
    </div>
  );

  return (
    <article className={`group flex h-full min-w-0 flex-col rounded-[1.75rem] bg-white shadow-[0_18px_40px_-28px_rgb(46_22_36/0.55)] ring-1 ring-brand-100 transition duration-500 hover:-translate-y-1 hover:shadow-[0_30px_55px_-28px_rgb(46_22_36/0.6)] ${list ? 'sm:flex-row' : ''}`}>
      <div className={`relative m-2 shrink-0 overflow-hidden rounded-[1.35rem] bg-brand-100 ${list ? 'aspect-[4/3] sm:aspect-auto sm:min-h-[15rem] sm:w-[18rem]' : 'aspect-[4/3]'}`}>{media}</div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="space-y-3 px-5 pt-3">
          <div>{name}</div>
          {strip}
        </div>
        <div className="mt-auto px-5 pb-4 pt-4"><div className="border-t border-brand-100 pt-3">{stub}</div></div>
      </div>
    </article>
  );
}
