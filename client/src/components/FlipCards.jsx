import { useState } from 'react';
import Img from './Img.jsx';

const items = (d) => [
  { img: d.bg, alt: 'Modern interior', title: d.titles[0], text: d.cards[0] },
  { img: d.image, alt: 'Luxury apartments', title: d.titles[1], text: d.cards[1] },
];
const IconBox = ({ d, className = '' }) => <span className={`grid shrink-0 place-items-center rounded-xl bg-white shadow-lg ${className}`}><img src={d.icon} alt="" aria-hidden="true" className="h-3/4 w-3/4 object-contain" /></span>;

/* 3 · Flip Cards: photo on the front; hover (or tap) turns the card to show the description */
export default function FlipCards({ d }) {
  const [flip, setFlip] = useState(-1);
  return (
    <div className="mx-auto grid w-full max-w-xl grid-cols-2 gap-4 sm:gap-6">
      {items(d).map((it, i) => (
        <button key={it.title} type="button" aria-pressed={flip === i} onClick={() => setFlip(flip === i ? -1 : i)} className={`group relative aspect-[3/5.2] w-full sm:aspect-[3/4.4] text-left [perspective:1000px] ${i ? 'mt-8' : ''}`}>
          <span className={`absolute inset-0 transition duration-[800ms] [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)] ${flip === i ? '[transform:rotateY(180deg)]' : ''}`}>
            <span className="absolute inset-0 overflow-hidden rounded-3xl shadow-xl shadow-brand-900/25 [backface-visibility:hidden]">
              <Img src={it.img} alt={it.alt} className="h-full w-full object-cover" />
              <span className="absolute inset-0 bg-gradient-to-t from-brand-900/85 via-transparent to-transparent" aria-hidden="true" />
              <span className="absolute inset-x-4 bottom-4 flex items-center gap-3 text-white">
                <IconBox d={d} className="h-10 w-10" />
                <span className="font-display text-base font-bold leading-tight text-accent-400 sm:text-lg">{it.title}</span>
              </span>
              
            </span>
            <span className="absolute inset-0 flex flex-col justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-brand-900 via-brand-800 to-brand-600 p-4 text-white shadow-xl [backface-visibility:hidden] [transform:rotateY(180deg)] sm:p-6">
              <span className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-accent-500/40 blur-2xl" aria-hidden="true" />
              <IconBox d={d} className="relative h-10 w-10 sm:h-12 sm:w-12" />
              <span className="relative mt-4 font-display text-lg font-bold text-accent-400">{it.title}</span>
              <span className="relative mt-2 h-0.5 w-10 rounded bg-accent-500" aria-hidden="true" />
              <span className="relative mt-3 text-xs leading-relaxed text-white/90 sm:text-sm">{it.text}</span>
            </span>
          </span>
        </button>
      ))}
    </div>
  );
}

