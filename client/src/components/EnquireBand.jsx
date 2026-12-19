import { Phone, MessageCircle, Sparkles, Check } from 'lucide-react';
import Reveal from './Reveal.jsx';

// Closing "talk to us" band for detail pages: a dark contact card next to the enquiry form.
export default function EnquireBand({ title, text, tel, phone, wa, extra, points = [], children }) {
  return (
    <Reveal as="section" id="enquire" className="grid min-w-0 scroll-mt-28 grid-cols-[minmax(0,1fr)] items-stretch gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-8">
      <div className="relative isolate flex min-w-0 flex-col overflow-hidden rounded-[1.75rem] bg-[linear-gradient(160deg,#0b1a3d,#16307a)] p-6 text-white shadow-2xl shadow-brand-900/25 sm:p-8">
        <span className="deco-grid pointer-events-none absolute inset-0 -z-10 opacity-30" aria-hidden="true" />
        <span className="pointer-events-none absolute -right-12 -top-12 -z-10 h-48 w-48 rounded-full bg-accent-500/35 blur-3xl" aria-hidden="true" />
        <span className="hdr-grad grid h-12 w-12 place-items-center rounded-2xl text-white shadow-lg"><Sparkles size={22} aria-hidden="true" /></span>
        <h3 className="mt-5 font-display text-2xl font-bold leading-tight sm:text-3xl">{title}</h3>
        <p className="mt-3 text-white/80">{text}</p>
        {points.length > 0 && (
          <ul className="mt-6 space-y-3">
            {points.map((p) => <li key={p} className="flex items-center gap-3 text-sm font-semibold text-white/90"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/15 text-accent-400"><Check size={14} aria-hidden="true" /></span>{p}</li>)}
          </ul>
        )}
        <div className="mt-auto grid gap-3 pt-8 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <a href={`tel:${tel}`} className="btn-accent"><Phone size={16} aria-hidden="true" />Call {phone}</a>
          <a href={wa} target="_blank" rel="noopener noreferrer" className="btn bg-[#25d366] text-white hover:bg-[#1ebe5b]"><MessageCircle size={16} aria-hidden="true" />WhatsApp us</a>
          {extra}
        </div>
      </div>
      <div className="hdr-grad min-w-0 rounded-[2.25rem] p-[2px] shadow-2xl shadow-brand-900/15 [&>form]:h-full [&>form]:rounded-[2.2rem]">{children}</div>
    </Reveal>
  );
}
