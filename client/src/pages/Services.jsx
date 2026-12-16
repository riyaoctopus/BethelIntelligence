import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check, Phone, MessageCircle } from 'lucide-react';
import { useContent } from '../context/ContentContext.jsx';
import PageBanner from '../components/PageBanner.jsx';
import Reveal from '../components/Reveal.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import Img from '../components/Img.jsx';
import Seo from '../components/Seo.jsx';
import ContactForm from '../components/ContactForm.jsx';
import { serviceIcons } from './Home.jsx';

// /clients = the "Services" overview: every service with a short description and image.
// The main services have their own pages; the rest are summarised here.
export default function Services() {
  const c = useContent();
  const p = c.servicesPage;
  const main = c.mainServices || [];
  const mainTitles = main.map((m) => m.title);
  const more = p.details.filter((d) => !mainTitles.includes(d.title));
  const wa = `${c.site.whatsapp}?text=${encodeURIComponent('Hi Bethel Associates, I would like to know more about your services.')}`;

  return (
    <>
      <Seo title="Our Services" description={p.loanHero.text} />
      <PageBanner title={p.bannerTitle} crumbs={[{ label: 'Services' }]} slides={p.slides} waveColor="#f6f8fc" />

      {/* main services */}
      <section className="relative isolate overflow-hidden bg-surface pb-16 pt-8 sm:pb-24">
        <span className="pointer-events-none absolute -right-24 top-10 -z-10 h-80 w-80 rounded-full bg-accent-500/10 blur-3xl" aria-hidden="true" />
        <span className="pointer-events-none absolute -left-24 bottom-10 -z-10 h-96 w-96 rounded-full bg-brand-500/10 blur-3xl" aria-hidden="true" />
        <div className="container-x">
          <SectionHeading eyebrow="What we do" title="Our Main Services" text="Explore our core services in detail." />
          <div className="mt-14 grid gap-x-7 gap-y-12 md:grid-cols-2">
            {main.map((m, i) => {
              const Icon = serviceIcons[m.icon] || serviceIcons.hammer;
              return (
                <Reveal key={m.slug} delay={(i % 2) * 100} className="h-full">
                  <Link to={m.to} className="group relative flex h-full flex-col overflow-hidden rounded-[2rem] border border-brand-100 bg-white shadow-xl shadow-brand-900/5 transition duration-500 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-brand-900/15">
                    <span className="relative block aspect-[16/9] overflow-hidden">
                      <Img src={m.image} alt={m.title} className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                      <span className="absolute inset-0 bg-gradient-to-t from-brand-900/70 via-brand-900/10 to-transparent" aria-hidden="true" />
                      <span className="absolute right-5 top-3 font-display text-6xl font-extrabold text-white/30" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                    </span>
                    <span className="relative flex flex-1 flex-col px-6 pb-6 pt-9">
                      <span className="hdr-grad absolute -top-7 left-6 grid h-14 w-14 place-items-center rounded-2xl text-white shadow-xl ring-4 ring-white transition duration-500 group-hover:rotate-6"><Icon size={24} aria-hidden="true" /></span>
                      <span className="font-display text-2xl font-bold text-brand-800 transition group-hover:text-accent-600">{m.title}</span>
                      <span className="mt-2 flex gap-1.5" aria-hidden="true"><span className="h-1 w-10 rounded-full bg-accent-500 transition-all duration-500 group-hover:w-20" /><span className="h-1 w-4 rounded-full bg-brand-600" /></span>
                      <span className="mt-4 line-clamp-4 text-sm leading-relaxed text-slate-600">{m.text}</span>
                      <span className="mt-auto flex items-center justify-between pt-6">
                        <span className="text-sm font-bold uppercase tracking-wide text-brand-600 transition group-hover:text-accent-600">View details</span>
                        <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-50 text-brand-700 transition duration-500 group-hover:rotate-45 group-hover:bg-accent-500 group-hover:text-white"><ArrowUpRight size={18} aria-hidden="true" /></span>
                      </span>
                    </span>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* more services */}
      <section className="relative isolate overflow-hidden bg-[linear-gradient(160deg,#0b1a3d_0%,#16307a_100%)] py-16 sm:py-24">
        <span className="deco-grid pointer-events-none absolute inset-0 -z-10 opacity-50" aria-hidden="true" />
        <span className="hero-orb pointer-events-none absolute -left-24 top-10 -z-10 h-80 w-80 rounded-full bg-accent-500/25 blur-3xl" aria-hidden="true" />
        <div className="container-x">
          <SectionHeading light eyebrow="Also available" title="More Services" />
          <div className="m-scroll mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {more.map((d, i) => {
              const Icon = serviceIcons[c.services.find((s) => s.title === d.title)?.icon] || serviceIcons.hammer;
              return (
                <Reveal key={d.title} delay={(i % 3) * 90} className="group flex h-full flex-col overflow-hidden rounded-[1.75rem] bg-white shadow-2xl shadow-black/20 transition duration-500 hover:-translate-y-1.5">
                  <div className="relative aspect-[16/10] overflow-hidden bg-brand-50">
                    {d.images[0] && <Img src={d.images[0]} alt={d.title} className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />}
                    <span className="absolute inset-0 bg-gradient-to-t from-brand-900/70 to-transparent" aria-hidden="true" />
                    <span className="hdr-grad absolute bottom-3 left-4 grid h-12 w-12 place-items-center rounded-2xl text-white shadow-lg"><Icon size={22} aria-hidden="true" /></span>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-display text-xl font-bold text-brand-800">{d.title}</h3>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">{d.text}</p>
                    <div className="mt-4 rounded-2xl border border-brand-100 border-l-4 border-l-accent-500 bg-brand-50/60 p-4">
                      <p className="text-xs font-extrabold uppercase tracking-wider text-brand-700">{d.box.title}</p>
                      <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                        {d.box.lines.slice(0, 4).map((l) => <li key={l} className="flex gap-2"><Check size={15} className="mt-0.5 shrink-0 text-accent-500" aria-hidden="true" />{l}</li>)}
                      </ul>
                    </div>
                    <Link to="/contact-us" className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-bold uppercase tracking-wide text-brand-600 transition hover:text-accent-600">
                      Enquire now <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="relative isolate overflow-hidden bg-surface py-16 sm:py-24">
        <span className="pointer-events-none absolute -right-24 top-10 -z-10 h-80 w-80 rounded-full bg-accent-500/10 blur-3xl" aria-hidden="true" />
        <div className="container-x grid items-center gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-14">
          <Reveal variant="left">
            <p className="eyebrow">Get in touch</p>
            <h2 className="section-title mt-3">Need help with any service?</h2>
            <span className="mt-4 flex gap-1.5" aria-hidden="true"><span className="h-1.5 w-16 rounded-full bg-accent-500" /><span className="h-1.5 w-6 rounded-full bg-brand-600" /></span>
            <p className="mt-5 leading-relaxed text-slate-600">{p.loanHero.text}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={`tel:${c.site.tel}`} className="btn-accent"><Phone size={16} aria-hidden="true" />{c.site.phone}</a>
              <a href={wa} target="_blank" rel="noopener noreferrer" className="btn bg-[#25d366] text-white hover:bg-[#1ebe5b]"><MessageCircle size={16} aria-hidden="true" />WhatsApp</a>
            </div>
          </Reveal>
          <Reveal variant="right"><div className="hdr-grad rounded-[2.25rem] p-[2px] shadow-2xl shadow-brand-900/15 [&>form]:rounded-[2.2rem]"><ContactForm variant="service" source="Services page" /></div></Reveal>
        </div>
      </section>
    </>
  );
}
