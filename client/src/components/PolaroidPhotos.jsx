import { Sparkles } from 'lucide-react';
import Img from './Img.jsx';

const Est = ({ cls = '' }) => (
  <div className={'flex items-center gap-3 rounded-2xl border border-white/60 bg-white/95 px-5 py-3 shadow-2xl backdrop-blur ' + cls}>
    <span className="hdr-grad grid h-10 w-10 place-items-center rounded-xl text-white"><Sparkles size={18} aria-hidden="true" /></span>
    <span className="leading-tight"><span className="block text-[0.65rem] font-bold uppercase tracking-wider text-slate-400">Established</span><span className="block font-display text-lg font-extrabold text-brand-800">2005</span></span>
  </div>
);
const ALT = ['NRI layout plots', 'Find your dream house', 'Bethel Associates project'];

/* About photo collage · Polaroid Stack: three tilted photo prints, overlapped, straighten on hover */
export function PhotosPolaroid({ imgs }) {
  const pos = ['left-0 top-0 -rotate-6 w-[56%]', 'right-0 top-[8%] rotate-5 w-[54%]', 'left-[16%] bottom-0 -rotate-2 w-[58%]'];
  return (
    <div className="relative mx-auto aspect-[1/1.05] w-full max-w-xl">
      <span className="absolute inset-4 -z-10 rounded-[3rem] bg-gradient-to-br from-accent-500/25 to-brand-600/25 blur-2xl" />
      {imgs.map((s, k) => (
        <figure key={k} className={'absolute rounded-xl bg-white p-2 pb-7 shadow-2xl shadow-brand-900/30 transition duration-500 hover:z-30 hover:rotate-0 hover:scale-105 sm:p-3 sm:pb-9 ' + pos[k]}>
          <span className="absolute -top-3 left-1/2 h-5 w-14 -translate-x-1/2 rotate-2 bg-accent-300/70" aria-hidden="true" />
          <Img src={s} alt={ALT[k]} className="aspect-[4/3.6] w-full rounded-md object-cover" />
        </figure>
      ))}
      <Est cls="absolute -bottom-4 right-2 z-30" />
    </div>
  );
}
