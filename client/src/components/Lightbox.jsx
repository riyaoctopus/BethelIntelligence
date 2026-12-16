import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { lockScroll } from '../lib/scrollLock.js';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

// Full-screen photo viewer. images: [{src, alt}] ; index: number|null ; onChange(i|null)
export default function Lightbox({ images, index, onChange }) {
  const open = index != null;
  useEffect(() => {
    if (!open) return undefined;
    const key = (e) => {
      if (e.key === 'Escape') onChange(null);
      if (e.key === 'ArrowRight') onChange((index + 1) % images.length);
      if (e.key === 'ArrowLeft') onChange((index - 1 + images.length) % images.length);
    };
    document.addEventListener('keydown', key);
    const unlock = lockScroll();
    return () => {
      document.removeEventListener('keydown', key);
      unlock();
    };
  }, [open, index, images.length, onChange]);
  if (!open) return null;
  const cur = images[index];
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Photo viewer" className="fixed inset-0 z-[100] flex animate-pop items-center justify-center bg-brand-900/95 p-3 sm:p-8" onClick={() => onChange(null)}>
      <button type="button" aria-label="Close" onClick={() => onChange(null)} className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-white hover:bg-accent-500 sm:right-6 sm:top-6"><X size={24} /></button>
      {images.length > 1 && (
        <>
          <button type="button" aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); onChange((index - 1 + images.length) % images.length); }} className="absolute left-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white hover:bg-accent-500 sm:left-6"><ChevronLeft size={24} /></button>
          <button type="button" aria-label="Next photo" onClick={(e) => { e.stopPropagation(); onChange((index + 1) % images.length); }} className="absolute right-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white hover:bg-accent-500 sm:right-6"><ChevronRight size={24} /></button>
        </>
      )}
      <img src={cur.src} alt={cur.alt || ''} onClick={(e) => e.stopPropagation()} className="max-h-full max-w-full rounded-lg object-contain shadow-2xl" />
      <p className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/50 px-3 py-1 text-xs text-white">{index + 1} / {images.length}</p>
    </div>,
    document.body
  );
}
