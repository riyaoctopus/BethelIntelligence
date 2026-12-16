import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useContent } from '../context/ContentContext.jsx';
import PageBanner from '../components/PageBanner.jsx';
import Reveal from '../components/Reveal.jsx';
import Img from '../components/Img.jsx';
import Seo from '../components/Seo.jsx';

// /ups-batteries = "Service Details" in the original menu
export default function UpsBatteries() {
  const { ups: u, upsPreview } = useContent();
  return (
    <>
      <Seo title="UPS Batteries – Service Details" description={u.subtitle} />
      <PageBanner title={u.title} subtitle={u.subtitle} crumbs={[{ label: 'Services', to: '/clients' }, { label: u.heading }]} slides={['/uploads/2023/11/b3-1400w.webp']} waveColor="#f6f8fc" />
      <section className="relative isolate overflow-hidden bg-surface py-16 sm:py-20">
        <span className="pointer-events-none absolute -right-24 top-10 -z-10 h-80 w-80 rounded-full bg-accent-500/10 blur-3xl" aria-hidden="true" />
        <div className="container-x space-y-10">
          {u.brands.map((b, i) => (
            <Reveal key={b.name} variant={i % 2 ? 'right' : 'left'} className="grid items-center gap-8 overflow-hidden relative rounded-[2rem] border border-brand-100 bg-white p-5 shadow-xl shadow-brand-900/5 sm:p-8 md:grid-cols-[1fr_1.3fr]">
              <div className={`grid aspect-[4/3] place-items-center overflow-hidden rounded-3xl bg-gradient-to-br from-brand-50 to-accent-50/60 p-4 ring-1 ring-brand-100 ${i % 2 ? 'md:order-2' : ''}`}>
                <Img src={b.image} alt={b.name} className="max-h-full max-w-full object-contain transition duration-700 hover:scale-110" />
              </div>
              <div>
                <p className="eyebrow">Brand</p>
                <h2 className="mt-2 font-display text-3xl font-bold text-brand-800">{b.name}</h2>
                <span className="mt-4 flex gap-1.5" aria-hidden="true"><span className="h-1.5 w-14 rounded-full bg-accent-500" /><span className="h-1.5 w-6 rounded-full bg-brand-600" /></span>
                <p className="mt-4 leading-relaxed text-slate-600">{b.text}</p>
                <Link to="/contact-us" className="btn-accent mt-6">Contact Us <ArrowRight size={16} aria-hidden="true" /></Link>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
      <section className="overflow-hidden bg-white py-12">
        <ul className="flex w-max animate-marquee gap-6 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)] hover:[animation-play-state:paused]">
          {[...upsPreview.images, ...upsPreview.images].map((src, i) => (
            <li key={`${src}-${i}`} aria-hidden={i >= upsPreview.images.length} className="grid h-32 w-48 shrink-0 place-items-center rounded-2xl border border-brand-100 bg-white p-3 shadow-md"><Img src={src} alt="" className="max-h-full max-w-full object-contain" /></li>
          ))}
        </ul>
      </section>
    </>
  );
}
