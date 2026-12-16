import { useState } from 'react';
import { ZoomIn } from 'lucide-react';
import Lightbox from './Lightbox.jsx';
import Reveal from './Reveal.jsx';
import Img from './Img.jsx';

// Responsive photo grid; clicking a photo opens the lightbox.
export default function Gallery({ images, alt = 'Gallery photo' }) {
  const [open, setOpen] = useState(null);
  const list = images.map((src, k) => ({ src, alt: `${alt} ${k + 1}` }));
  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        {list.map((im, k) => (
          <Reveal as="li" key={im.src} delay={(k % 3) * 80} variant="zoom">
            <button type="button" onClick={() => setOpen(k)} aria-label={`Open ${im.alt}`} className="group relative block aspect-[4/3] w-full overflow-hidden rounded-xl bg-brand-50 shadow-md">
              <Img src={im.src} alt={im.alt} className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
              <span className="absolute inset-0 grid place-items-center bg-brand-900/0 text-white opacity-0 transition duration-300 group-hover:bg-brand-900/45 group-hover:opacity-100"><ZoomIn size={30} aria-hidden="true" /></span>
            </button>
          </Reveal>
        ))}
      </ul>
      <Lightbox images={list} index={open} onChange={setOpen} />
    </>
  );
}
