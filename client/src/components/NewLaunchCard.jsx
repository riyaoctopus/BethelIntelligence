import { Link } from 'react-router-dom';
import { MapPin, Ruler, BedDouble, CalendarClock, ArrowRight, Sparkles } from 'lucide-react';
import Img from './Img.jsx';
import Reveal from './Reveal.jsx';
import { formatPrice } from '../lib/format.js';

export const categoryLabel = { apartment: 'Apartment', villa: 'Villa', plot: 'Plot' };

// "Spotlight" card for new launches: a full-bleed photo with a spinning light border, a shimmering badge and a frosted
// glass panel. The spec grid slides up on hover (always open on touch screens).
export default function NewLaunchCard({ property: p, index = 0 }) {
  const to = `/new-launch-properties/${p.slug}`;
  return (
    <Reveal as="article" delay={(index % 3) * 90} className="group h-full drop-shadow-[0_18px_24px_rgb(11_26_61/0.28)]">
      <div className="relative h-full rounded-[1.7rem] bg-brand-100 p-[2px] transition-transform duration-500 group-hover:-translate-y-2">
        <span className="nl-ring absolute inset-0 rounded-[1.7rem] opacity-30 transition-opacity duration-500 group-hover:opacity-100" aria-hidden="true" />
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[1.6rem] bg-brand-900">
          <Link to={to} className="absolute inset-0 block" aria-label={`${p.name} details`} tabIndex={-1}>
            <Img src={p.image} alt={`${p.name} - ${p.location}`} className="h-full w-full object-cover transition duration-[1400ms] ease-out group-hover:scale-110" />
          </Link>
          <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-900 via-brand-900/35 to-brand-900/25" aria-hidden="true" />
          <span className="nl-flash pointer-events-none absolute inset-0" aria-hidden="true" />

          <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between sm:inset-x-4 sm:top-4">
            <span className="nl-badge relative inline-flex items-center gap-1.5 overflow-hidden rounded-full bg-gradient-to-r from-accent-500 to-amber-400 px-3 py-1 text-[0.62rem] font-extrabold uppercase tracking-[0.14em] text-white shadow-lg sm:px-3.5 sm:py-1.5 sm:text-[0.68rem] sm:tracking-[0.16em]"><Sparkles size={12} aria-hidden="true" />{p.status}</span>
            <span className="rounded-full border border-white/30 bg-white/15 px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-md sm:px-3 sm:py-1.5 sm:text-[0.68rem] sm:tracking-[0.16em]">{categoryLabel[p.category] || p.category}</span>
          </div>

          {/* frosted glass panel */}
          <div className="absolute inset-x-2.5 bottom-2.5 rounded-2xl border border-white/20 bg-brand-900/55 p-3 text-white sm:inset-x-3 sm:bottom-3 sm:p-4 shadow-2xl backdrop-blur-xl">
            {p.developer && <p className="truncate text-[0.66rem] font-semibold uppercase tracking-[0.22em] text-accent-400">by {p.developer}</p>}
            <h3 className="mt-0.5 font-display text-base font-bold leading-snug sm:mt-1 sm:text-xl"><Link to={to} className="after:absolute after:inset-0">{p.name}</Link></h3>
            <p className="mt-0.5 flex items-start gap-1.5 text-xs text-white/80 sm:mt-1 sm:text-sm [&>svg]:size-3 sm:[&>svg]:size-3.5"><MapPin size={14} className="mt-0.5 shrink-0 text-accent-400" aria-hidden="true" />{p.location}</p>

            <div className="nl-more max-sm:!hidden">
              <div className="min-h-0 overflow-hidden">
                <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
                  <div className="min-w-0 rounded-lg bg-white/10 px-1.5 py-2"><dt className="flex items-center justify-center gap-1 text-[0.58rem] uppercase tracking-wider text-white/60"><BedDouble size={11} aria-hidden="true" />Type</dt><dd className="mt-0.5 truncate text-xs font-bold" title={p.bhk}>{p.bhk || '—'}</dd></div>
                  <div className="min-w-0 rounded-lg bg-white/10 px-1.5 py-2"><dt className="flex items-center justify-center gap-1 text-[0.58rem] uppercase tracking-wider text-white/60"><Ruler size={11} aria-hidden="true" />Sq.ft</dt><dd className="mt-0.5 truncate text-xs font-bold" title={p.areaSqft}>{p.areaSqft || '—'}</dd></div>
                  <div className="min-w-0 rounded-lg bg-white/10 px-1.5 py-2"><dt className="flex items-center justify-center gap-1 text-[0.58rem] uppercase tracking-wider text-white/60"><CalendarClock size={11} aria-hidden="true" />Possession</dt><dd className="mt-0.5 truncate text-xs font-bold" title={p.possession}>{p.possession || '—'}</dd></div>
                </dl>
              </div>
            </div>

            <div className="mt-2.5 flex items-center justify-between gap-3 border-t border-white/15 pt-2.5 sm:mt-3 sm:pt-3">
              <div className="min-w-0">
                <p className="text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-white/55">{p.price ? p.priceLabel || 'Starting from' : 'Price'}</p>
                <p className="truncate font-display text-xl font-extrabold text-accent-400 sm:text-2xl">{p.price ? formatPrice(p.price) : 'On request'}</p>
              </div>
              <Link to={to} aria-label={`View ${p.name}`} className="relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br sm:h-11 sm:w-11 from-accent-500 to-accent-600 shadow-lg shadow-accent-600/40 transition duration-500 group-hover:scale-110 group-hover:-rotate-45"><ArrowRight size={18} aria-hidden="true" /></Link>
            </div>
          </div>
        </div>
      </div>
    </Reveal>
  );
}
