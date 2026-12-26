import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, CalendarDays, MapPin, Play, X } from 'lucide-react';
import { useContent } from '../context/ContentContext.jsx';

const DELAY_MS = 4000; // after the page (and the opening animation) is on screen
const SEEN = 'bethel-event-popup';

// The upcoming event, offered once per visit a few seconds after the site opens. It stops appearing after the
// event day. A <dialog> gives Esc to close and keeps keyboard focus inside while it is open.
export default function EventPopup() {
  const event = useContent()?.home?.event;
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const ref = useRef(null);
  const day = event && new Date(`${event.date}T00:00:00+05:30`);
  const over = !event || Date.now() - day >= 86400000;

  useEffect(() => {
    if (over) return undefined;
    try { if (sessionStorage.getItem(SEEN)) return undefined; } catch { /* storage blocked: show it anyway */ }
    let timer;
    const wait = () => {
      // start counting only once the opening animation has left
      if (document.querySelector('.splash')) { timer = setTimeout(wait, 300); return; }
      timer = setTimeout(() => {
        setOpen(true);
        try { sessionStorage.setItem(SEEN, '1'); } catch { /* storage blocked */ }
      }, DELAY_MS);
    };
    wait();
    return () => clearTimeout(timer);
  }, [over]);

  useEffect(() => { if (open && !ref.current?.open) ref.current?.showModal(); }, [open]);

  if (!open) return null;
  const close = () => ref.current?.close();
  const date = day.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });

  return (
    <dialog ref={ref} aria-labelledby="popup-title" onClose={() => { setOpen(false); setPlaying(false); }} onClick={(e) => { if (e.target === ref.current) close(); }}
      className="page-in m-auto max-h-[92dvh] w-[min(94vw,32rem)] overflow-y-auto rounded-3xl bg-transparent p-0 shadow-2xl backdrop:bg-brand-900/70 backdrop:backdrop-blur-sm max-sm:mb-3">
      <div className="relative bg-[linear-gradient(140deg,#0b1a3d,#16307a)] text-white">
        <button type="button" onClick={close} aria-label="Close" autoFocus className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-white text-brand-900 shadow-lg transition hover:bg-accent-500 hover:text-white"><X size={20} aria-hidden="true" /></button>
        <div className="relative aspect-video bg-black">
          {playing ? (
            <iframe src={`https://www.youtube-nocookie.com/embed/${event.video}?autoplay=1&rel=0`} title={event.videoTitle} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" className="absolute inset-0 h-full w-full" />
          ) : (
            <button type="button" onClick={() => setPlaying(true)} aria-label={`Play video: ${event.videoTitle}`} className="group absolute inset-0 h-full w-full">
              <img src={`https://i.ytimg.com/vi/${event.video}/hqdefault.jpg`} alt="" className="h-full w-full object-cover" />
              <span className="absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-accent-500 shadow-2xl ring-8 ring-white/20 transition group-hover:scale-110" aria-hidden="true"><Play size={22} className="ml-1 fill-white" /></span>
            </button>
          )}
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent-400">Upcoming event</p>
          <h2 id="popup-title" className="mt-2 font-display text-xl font-bold leading-tight sm:text-2xl">{event.title}</h2>
          <p className="mt-3 flex items-center gap-2 text-sm font-semibold"><CalendarDays size={16} className="shrink-0 text-accent-400" aria-hidden="true" />{date}</p>
          <p className="mt-1.5 flex items-start gap-2 text-sm text-white/85"><MapPin size={16} className="mt-0.5 shrink-0 text-accent-400" aria-hidden="true" />{event.venue}</p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <a href={event.register} target="_blank" rel="noopener noreferrer" className="btn-accent justify-center">Register <ArrowUpRight size={16} aria-hidden="true" /></a>
            <button type="button" onClick={close} className="btn justify-center border-2 border-white/70 text-white hover:bg-white/10">Not now</button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
