import { Link } from 'react-router-dom';
import { Home, ArrowUpRight, Calendar, MapPin, Ruler, Maximize2, Compass, BedDouble, IndianRupee, FileCheck2, Layers, Building2, BadgeCheck, CalendarClock } from 'lucide-react';
import { extractFacts } from '../lib/facts.js';
import Img from './Img.jsx';
import Reveal from './Reveal.jsx';

export const ICONS = { size: Ruler, area: Maximize2, facing: Compass, bhk: BedDouble, price: IndianRupee, khata: FileCheck2, floors: Layers, towers: Building2, status: BadgeCheck, date: CalendarClock };

const RAYS = Array.from({ length: 11 }, (_, i) => -150 + i * 30);
const ROOF = 'polygon(0 18%, 50% 0, 100% 18%, 100% 100%, 0 100%)';

// The card is drawn from the company logo: an orange sun rising behind a blue solar-panel roof, a white
// four-pane window in the gable, and the smooth green leaf sweep along the ground.
export default function GableCard({ to, image, chip, title, date, place, text, facts: given, cta = 'Read More', index = 0 }) {
  const parsed = given ? { facts: given, text: '' } : extractFacts(text);
  const facts = parsed.facts;
  return (
    <Reveal as="article" delay={(index % 3) * 90} className="group h-full">
      <div className="relative flex h-full flex-col pt-6 transition-transform duration-500 group-hover:-translate-y-1">
        <span className="pointer-events-none absolute left-[78%] top-0 z-0 h-16 w-16 -translate-x-1/2 transition-transform duration-700 ease-out group-hover:-translate-y-1.5" aria-hidden="true">
          <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible">
            <g className="sun-rays">
              {RAYS.map((a) => <polygon key={a} points="50,0 42,17 58,17" fill="#f7941d" transform={`rotate(${a} 50 50)`} />)}
            </g>
            <circle cx="50" cy="50" r="29" fill="#f28c28" />
            <circle cx="44" cy="44" r="17" fill="#ffa640" opacity="0.75" />
          </svg>
        </span>

        <div className="relative z-10 flex flex-1 cursor-pointer flex-col drop-shadow-[0_8px_16px_rgb(11_26_61/0.13)]">
          <Link to={to} className="relative block aspect-[16/11]" tabIndex={-1} aria-hidden="true">
            {/* blue roof with panel lines, over a white gable */}
            <span className="absolute inset-0 bg-[linear-gradient(100deg,#0a6ac4_20%,#27206b)]" style={{ clipPath: ROOF }}>
              <span className="absolute inset-0 bg-[repeating-linear-gradient(72deg,transparent_0_21px,rgb(255_255_255/0.75)_21px_22px),repeating-linear-gradient(-6deg,transparent_0_8px,rgb(255_255_255/0.6)_8px_9px)]" />
            </span>
            <span className="absolute inset-x-0 bottom-0 top-[13px] overflow-hidden bg-white" style={{ clipPath: ROOF }}>
              <span className="absolute inset-x-0 bottom-0 top-[3px] overflow-hidden" style={{ clipPath: ROOF }}>
                <Img src={image} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
              </span>
            </span>
            {/* the logo's window */}
            <span className="absolute left-1/2 top-[22px] grid h-[18px] w-[18px] -translate-x-1/2 grid-cols-2 gap-[2px] rounded-[2px] bg-white p-[2px]">
              {[0, 1, 2, 3].map((k) => <span key={k} className="bg-brand-600" />)}
            </span>
          </Link>

          <div className="relative flex flex-1 flex-col rounded-b-2xl bg-white px-4 pb-10 pt-4">
            {chip && (
              <span className="absolute left-4 top-0 inline-flex max-w-[calc(100%-2rem)] -translate-y-1/2 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.12em] text-brand-700 shadow-sm">
                <Home size={12} aria-hidden="true" className="shrink-0 text-accent-500" /><span className="truncate">{chip}</span>
              </span>
            )}
            <h3 className="line-clamp-2 font-display text-base font-bold leading-snug text-brand-800 transition group-hover:text-accent-600"><Link to={to} className="after:absolute after:inset-0 after:z-20 after:content-[''] focus-visible:after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-accent-500">{title}</Link></h3>
            {(date || place) && (
              <p className="mt-1.5 flex min-w-0 items-center gap-1.5 text-sm text-slate-500">
                {place ? <MapPin size={14} className="shrink-0 text-accent-500" aria-hidden="true" /> : <Calendar size={14} className="shrink-0 text-accent-500" aria-hidden="true" />}
                <span className="min-w-0 flex-1 truncate">{place || date}</span>
              </p>
            )}
            {facts.length > 0 && (
              <dl className="mt-3 grid grid-flow-row-dense grid-cols-2 gap-x-3 gap-y-2 border-t border-slate-100 pt-3">
                {facts.map((f) => {
                  const Icon = ICONS[f.icon] || Home;
                  return (
                    <div key={f.label} className={`flex min-w-0 items-center gap-2 ${String(f.value).length > 12 ? 'col-span-2' : ''}`}>
                      <Icon size={16} strokeWidth={1.7} className="shrink-0 text-brand-500" aria-hidden="true" />
                      <span className="min-w-0 leading-tight">
                        <dt className="sr-only">{f.label}</dt>
                        <dd className="truncate text-[0.8rem] font-bold leading-snug text-brand-800">{f.value}</dd>
                      </span>
                    </div>
                  );
                })}
              </dl>
            )}
            <div className="mt-auto flex items-center justify-between pt-3">
              <span className="text-sm font-bold text-brand-700 transition group-hover:text-accent-600">{cta}</span>
              <span className="grid h-7 w-7 place-items-center rounded-full bg-accent-500 text-white transition duration-300 group-hover:rotate-45 group-hover:bg-brand-600" aria-hidden="true"><ArrowUpRight size={15} /></span>
            </div>
            {/* plain ground: the leaf sweep from the logo */}
            <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-7 w-full rounded-b-2xl" viewBox="0 0 320 28" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 14C60 2 120 4 180 13S280 20 320 4V28H0Z" fill="#397d3f" />
              <path d="M0 22C55 8 115 10 175 19S275 27 320 17V28H0Z" fill="#62bb3b" />
            </svg>
          </div>
        </div>
      </div>
    </Reveal>
  );
}
