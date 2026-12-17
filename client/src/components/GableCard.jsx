import { Link } from 'react-router-dom';
import { Home, ArrowUpRight, Calendar, MapPin, Ruler, Maximize2, Compass, BedDouble, IndianRupee, FileCheck2, Layers, Building2, BadgeCheck, CalendarClock } from 'lucide-react';
import { extractFacts } from '../lib/facts.js';
import Img from './Img.jsx';
import Reveal from './Reveal.jsx';

export const ICONS = { size: Ruler, area: Maximize2, facing: Compass, bhk: BedDouble, price: IndianRupee, khata: FileCheck2, floors: Layers, towers: Building2, status: BadgeCheck, date: CalendarClock };

const RAYS = Array.from({ length: 12 }, (_, i) => i * 30);

// "Sunrise home" card, shared by the Property page, the Projects page and the home page cards.
// The photo is cut into a house roofline, a sun with turning rays rises from behind the roof, and a strip of
// grass runs along the bottom.
export default function GableCard({ to, image, chip, title, date, place, text, facts: given, cta = 'Read More', index = 0 }) {
  const parsed = given ? { facts: given, text: '' } : extractFacts(text);
  const facts = parsed.facts;
  return (
    <Reveal as="article" delay={(index % 3) * 90} className="group h-full">
      <div className="relative flex h-full flex-col pt-10 transition-transform duration-500 group-hover:-translate-y-1.5">
        {/* the sun, behind the roof */}
        <span className="pointer-events-none absolute left-[76%] top-[0.35rem] z-0 h-[5.5rem] w-[5.5rem] -translate-x-1/2 transition-transform duration-700 ease-out group-hover:-translate-y-2.5" aria-hidden="true">
          <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible">
            <g className="sun-rays">
              {RAYS.map((a) => <polygon key={a} points="50,1 45,15 55,15" fill="#f9a03a" transform={`rotate(${a} 50 50)`} />)}
            </g>
            <circle cx="50" cy="50" r="25" fill="#f28c28" />
            <circle cx="43" cy="43" r="14" fill="#ffb257" opacity="0.7" />
          </svg>
        </span>

        <div className="relative z-10 flex flex-1 cursor-pointer flex-col drop-shadow-[0_14px_18px_rgb(11_26_61/0.18)]">
          <Link to={to} className="relative block aspect-[4/3]" tabIndex={-1} aria-hidden="true">
            <span className="gable-cut absolute inset-0 bg-accent-500 transition-colors duration-500 group-hover:bg-brand-600" />
            <span className="gable-cut absolute inset-x-0 bottom-0 top-[4px] overflow-hidden bg-brand-50">
              <Img src={image} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
              <span className="absolute inset-0 bg-gradient-to-t from-brand-900/35 via-transparent to-transparent" />
            </span>
          </Link>

          <div className="relative flex flex-1 flex-col rounded-b-2xl bg-white px-5 pb-7 pt-6">
            {chip && (
              <span className="absolute left-5 top-0 inline-flex max-w-[calc(100%-2.5rem)] -translate-y-1/2 items-center gap-1.5 rounded-lg border border-brand-100 bg-white px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-brand-700 shadow-md">
                <Home size={13} aria-hidden="true" className="shrink-0 text-accent-500" /><span className="truncate">{chip}</span>
              </span>
            )}
            <h3 className="line-clamp-2 font-display text-lg font-bold leading-snug text-brand-800 transition group-hover:text-accent-600"><Link to={to} className="after:absolute after:inset-0 after:z-20 after:content-[''] focus-visible:after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-accent-500">{title}</Link></h3>
            {(date || place || facts.length > 0) && (
              <div className={`mt-2.5 flex max-w-full min-w-0 flex-col gap-2.5 self-start rounded-xl border border-brand-100 border-l-4 border-l-accent-500 bg-brand-50/60 p-3 ${facts.length ? 'w-full self-stretch' : ''}`}>
                {(date || place) && (
                  <p className={`flex min-w-0 items-center gap-1.5 text-[0.7rem] font-bold uppercase tracking-wider text-brand-600 ${facts.length ? 'border-b border-dashed border-brand-200 pb-2' : ''}`}>
                    {place ? <MapPin size={12} className="shrink-0 text-accent-500" aria-hidden="true" /> : <Calendar size={12} className="shrink-0 text-accent-500" aria-hidden="true" />}
                    <span className="min-w-0 flex-1 truncate">{place || date}</span>
                  </p>
                )}
                {facts.length > 0 && (
                  <dl className="grid grid-cols-1 gap-x-3 gap-y-2.5 min-[480px]:grid-cols-2">
                    {facts.map((f) => {
                      const Icon = ICONS[f.icon] || Home;
                      return (
                        <div key={f.label} className="flex min-w-0 items-center gap-2">
                          <span className="hdr-grad grid h-8 w-8 shrink-0 place-items-center rounded-lg text-white shadow-sm"><Icon size={15} aria-hidden="true" /></span>
                          <span className="min-w-0 leading-tight">
                            <dt className="text-[0.62rem] font-bold uppercase tracking-wider text-slate-400">{f.label}</dt>
                            <dd className="break-words text-sm font-bold leading-snug text-brand-800">{f.value}</dd>
                          </span>
                        </div>
                      );
                    })}
                  </dl>
                )}
              </div>
            )}
            <div className="mt-auto flex items-center justify-between pt-3">
              <Link to={to} className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-brand-600 transition hover:text-accent-600">
                <span className="h-0.5 w-6 rounded bg-accent-500 transition-all duration-300 group-hover:w-10" aria-hidden="true" />{cta}
              </Link>
              <Link to={to} aria-label={`${cta}: ${title}`} className="grid h-9 w-9 place-items-center rounded-full bg-brand-50 text-brand-700 transition duration-500 group-hover:rotate-45 group-hover:bg-accent-500 group-hover:text-white"><ArrowUpRight size={17} aria-hidden="true" /></Link>
            </div>
            {/* the lawn */}
            <span className="lawn pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden rounded-b-2xl" aria-hidden="true" />
          </div>
        </div>
      </div>
    </Reveal>
  );
}
