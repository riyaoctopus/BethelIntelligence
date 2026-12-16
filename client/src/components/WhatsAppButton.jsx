import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { useContent } from '../context/ContentContext.jsx';

export default function WhatsAppButton() {
  const { site } = useContent();
  const [top, setTop] = useState(false);
  useEffect(() => {
    const on = () => setTop(window.scrollY > 600);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <>
      <a
        href={`${site.whatsapp}?text=${encodeURIComponent('Hi Bethel Associates, I would like to know more about your properties.')}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp us"
        className={`float-btn wa-fab group fixed right-3 z-40 flex flex-row-reverse items-center transition-all duration-300 sm:right-5 ${top ? 'bottom-[5.25rem]' : 'bottom-4'}`}
      >
        <span className="relative grid h-16 w-16 place-items-center">
          <span className="wa-ripple absolute inset-2 rounded-full bg-[#25d366]" aria-hidden="true" />
          <span className="wa-ripple wa-ripple-2 absolute inset-2 rounded-full bg-[#25d366]" aria-hidden="true" />
          <img
            src="/images/whatsapp.png"
            alt=""
            width="64"
            height="64"
            className="wa-icon relative h-16 w-16 object-contain drop-shadow-[0_6px_10px_rgb(0_0_0/0.3)] transition duration-300 group-hover:scale-110 group-active:scale-95"
          />
        </span>
        <span className="pointer-events-none -mr-1 max-w-0 overflow-hidden whitespace-nowrap rounded-full bg-white py-2 text-sm font-bold text-brand-800 opacity-0 shadow-xl transition-all duration-300 group-hover:max-w-[10rem] group-hover:px-4 group-hover:opacity-100 group-focus-visible:max-w-[10rem] group-focus-visible:px-4 group-focus-visible:opacity-100">
          Chat with us
        </span>
        <span className="sr-only">WhatsApp us</span>
      </a>
      <button
        type="button"
        aria-label="Back to top"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className={`float-btn fixed bottom-5 right-4 z-40 grid h-12 w-12 place-items-center rounded-full bg-brand-600 text-white shadow-xl transition duration-300 hover:bg-accent-500 sm:right-6 ${top ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-6 opacity-0'}`}
      >
        <ArrowUp size={22} aria-hidden="true" />
      </button>
    </>
  );
}
