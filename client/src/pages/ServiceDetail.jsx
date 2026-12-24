import { Link, Navigate } from 'react-router-dom';
import { ArrowRight, Check, Phone } from 'lucide-react';
import { useContent } from '../context/ContentContext.jsx';
import PageBanner from '../components/PageBanner.jsx';
import Reveal from '../components/Reveal.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import Img from '../components/Img.jsx';
import Seo from '../components/Seo.jsx';
import ContactForm from '../components/ContactForm.jsx';
import ConstructionGuide from '../components/ConstructionGuide.jsx';
import RccStructure from '../components/RccStructure.jsx';
import { serviceIcons } from './Home.jsx';

// One page per main service (Constructions, Interior Designing). Content comes from servicesPage.details.
export default function ServiceDetail({ title }) {
  const c = useContent();
  const d = c.servicesPage.details.find((x) => x.title === title);
  if (!d) return <Navigate to="/clients" replace />;
  const Icon = serviceIcons[c.services.find((s) => s.title === title)?.icon] || serviceIcons.hammer;
  const others = (c.mainServices || []).filter((m) => m.title !== title);

  return (
    <>
      <Seo title={d.title} description={d.text} />
      <PageBanner title={d.title} subtitle={d.subtitle} crumbs={[{ label: 'Services', to: '/clients' }, { label: d.title }]} slides={d.images} />

      <section className="relative isolate overflow-hidden py-16 sm:py-24">
        <span className="pointer-events-none absolute -right-24 top-10 -z-10 h-80 w-80 rounded-full bg-accent-500/10 blur-3xl" aria-hidden="true" />
        <span className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-brand-50" aria-hidden="true" />
        <div className="container-x relative grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal variant="left" className="relative mx-auto w-full max-w-xl lg:mx-0">
            <span className="absolute -inset-3 -rotate-2 rounded-[2rem] bg-gradient-to-br from-accent-500 to-brand-600" aria-hidden="true" />
            <div className="sun-frame relative rounded-[1.75rem]"><span className="sun-halo" aria-hidden="true" /><Img src={d.images[0]} alt={d.title} className="relative aspect-[5/4] w-full rounded-[1.75rem] object-cover shadow-2xl shadow-brand-900/25" /></div>
            <span className="absolute -left-3 top-6 grid h-16 w-16 place-items-center rounded-2xl hdr-grad text-white shadow-xl ring-4 ring-white"><Icon size={30} aria-hidden="true" /></span>
          </Reveal>
          <Reveal variant="right">
            <p className="eyebrow">Our Service</p>
            <h2 className="section-title mt-3">{d.title}</h2>
            <span className="mt-4 flex gap-1.5" aria-hidden="true"><span className="h-1.5 w-14 rounded-full bg-accent-500" /><span className="h-1.5 w-6 rounded-full bg-brand-600" /></span>
            <p className="mt-5 rounded-r-xl border-l-4 border-accent-500 bg-surface py-2 pl-4 pr-3 text-sm font-bold uppercase tracking-wide text-brand-700">{d.subtitle}</p>
            <p className="mt-5 leading-relaxed text-slate-600">{d.text}</p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link to="/contact-us" className="btn-accent">Enquire Now <ArrowRight size={16} aria-hidden="true" /></Link>
              <a href={`tel:${c.site.tel}`} className="group inline-flex items-center gap-3 font-display text-lg font-bold text-brand-700 hover:text-accent-600">
                <span className="grid h-11 w-11 place-items-center rounded-full hdr-grad text-white transition group-hover:rotate-12"><Phone size={18} aria-hidden="true" /></span>{c.servicesPage.loanHero.phone}
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {title === 'Constructions' ? <RccStructure title={d.box.title} name={d.box.lines[0]} /> : (
      <section className="relative isolate overflow-hidden bg-[linear-gradient(160deg,#f6f8fc,#e8eefb)] py-16 sm:py-24">
        <div className="container-x">
          <SectionHeading eyebrow="Specifications" title={d.box.title} />
          <ul className={`mx-auto mt-10 grid gap-4 ${d.box.lines.length > 1 ? "max-w-5xl sm:grid-cols-2" : "max-w-xl"}`}>
            {d.box.lines.map((l, i) => (
              <Reveal as="li" key={l} delay={(i % 2) * 90} className="card-lift flex items-start gap-4 rounded-2xl border border-brand-100 border-l-4 border-l-accent-500 bg-white p-5 shadow-md">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full hdr-grad text-white shadow"><Check size={16} aria-hidden="true" /></span>
                <span className="pt-1 font-semibold leading-snug text-brand-800">{l}</span>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>
      )}

      {title === 'Constructions' && <ConstructionGuide />}

      <section className="py-16 sm:py-20">
        <div className="container-x">
          <SectionHeading eyebrow="More from Bethel Associates" title="Our Main Services" />
          <div className="m-scroll mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((m, i) => {
              const MIcon = serviceIcons[m.icon] || Icon;
              return (
                <Reveal key={m.slug} delay={i * 90}>
                  <Link to={m.to} className="card-lift group relative block h-full overflow-hidden rounded-2xl shadow-lg">
                    <Img src={m.image} alt={m.title} className="aspect-[4/3] w-full object-cover transition duration-700 group-hover:scale-110" />
                    <span className="absolute inset-0 bg-gradient-to-t from-brand-900/90 via-brand-900/30 to-transparent" aria-hidden="true" />
                    <span className="absolute inset-x-0 bottom-0 flex items-center gap-3 p-5 text-white">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl hdr-grad shadow-lg"><MIcon size={20} aria-hidden="true" /></span>
                      <span className="flex-1 font-display text-lg font-bold">{m.title}</span>
                      <ArrowRight size={18} className="transition group-hover:translate-x-1.5" aria-hidden="true" />
                    </span>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-surface py-16">
        <div className="container-x mx-auto max-w-3xl"><div className="hdr-grad rounded-[2.25rem] p-[2px] shadow-2xl shadow-brand-900/15 [&>form]:rounded-[2.2rem]"><ContactForm variant="service" subject={d.title} source={`${d.title} page`} /></div></div>
      </section>
    </>
  );
}
