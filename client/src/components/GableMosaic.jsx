import { useState } from 'react';
import { Expand, Sun } from 'lucide-react';
import Lightbox from './Lightbox.jsx';

const toList = (images, alt) => images.map((src, k) => ({ src, alt: `${alt} ${k + 1}` }));
const pad = (k) => String(k + 1).padStart(2, '0');

/* ───────────────────────── 1. Gable Mosaic ─────────────────────────
   Every photo is framed like a house front (pitched roof) with an orange outline, laid out as a bento mosaic. */
const GABLE = 'polygon(0 16%, 50% 0, 100% 16%, 100% 100%, 0 100%)';
const SPAN = ['col-span-2 row-span-2', '', '', '', '', 'col-span-2 sm:col-span-4'];

export default function GableMosaic({ images, alt = 'Gallery photo' }) {
  const list = toList(images, alt);
  const [open, setOpen] = useState(null);
  return (
    <>
      <ul className="mx-auto grid max-w-6xl auto-rows-[9.5rem] grid-cols-2 gap-3 sm:auto-rows-[11rem] sm:grid-cols-4 sm:gap-5">
        {list.map((im, k) => (
          <li key={im.src} className={`${SPAN[k] || ''} group relative`}>
            <button type="button" onClick={() => setOpen(k)} aria-label={`Open ${im.alt}`} className="absolute inset-0 transition duration-500 [filter:drop-shadow(0_14px_16px_rgb(11_26_61/0.25))] group-hover:-translate-y-2">
              <span className="absolute inset-0 bg-gradient-to-br from-accent-500 via-amber-400 to-brand-500" style={{ clipPath: GABLE }} aria-hidden="true" />
              <span className="absolute inset-[3px] overflow-hidden bg-brand-900" style={{ clipPath: GABLE }}>
                <img src={im.src} alt={im.alt} loading="lazy" className="h-full w-full object-cover transition duration-[900ms] group-hover:scale-110" />
                <span className="absolute inset-0 bg-gradient-to-t from-brand-900/80 via-transparent to-transparent opacity-70 transition group-hover:opacity-100" aria-hidden="true" />
                <span className="absolute bottom-3 left-4 flex items-center gap-2 text-white">
                  <span className="font-display text-lg font-extrabold text-accent-400">{pad(k)}</span>
                  <span className="h-px w-6 bg-white/60 transition-all duration-500 group-hover:w-12" aria-hidden="true" />
                </span>
                <span className="absolute bottom-3 right-3 grid h-8 w-8 place-items-center rounded-full bg-white/20 text-white opacity-0 backdrop-blur transition group-hover:opacity-100"><Expand size={14} aria-hidden="true" /></span>
              </span>
            </button>
            {k === 0 && <Sun className="pointer-events-none absolute -right-2 -top-4 z-10 text-accent-500 drop-shadow [animation:spin_18s_linear_infinite]" size={44} aria-hidden="true" />}
          </li>
        ))}
      </ul>
      <Lightbox images={list} index={open} onChange={setOpen} />
    </>
  );
}

