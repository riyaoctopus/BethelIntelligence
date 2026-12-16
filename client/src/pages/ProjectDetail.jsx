import { useLocation } from 'react-router-dom';
import { MapPin, ArrowRight } from 'lucide-react';
import { useApi } from '../lib/api.js';
import PageBanner from '../components/PageBanner.jsx';
import ContactForm from '../components/ContactForm.jsx';
import Gallery from '../components/Gallery.jsx';
import MapEmbed from '../components/MapEmbed.jsx';
import Reveal from '../components/Reveal.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import Img from '../components/Img.jsx';
import Seo from '../components/Seo.jsx';
import NotFound from './NotFound.jsx';

// The five featured projects: /east-lalbagh, /uber-luxury-project, /lodha-mirabelle, /forest-trails, /godrej-ananda-phase-3
export default function ProjectDetail() {
  const slug = useLocation().pathname.replace(/^\//, '').replace(/\/$/, '');
  const { data: p, loading, error } = useApi(`/api/projects/${slug}`);
  if (error?.status === 404) return <NotFound />;
  if (loading) return <div className="container-x py-32"><div className="h-96 animate-pulse rounded-2xl bg-brand-50" /></div>;
  if (error) return <p className="container-x py-32 text-center text-red-600">Could not load this page. Please refresh.</p>;

  const name = p.title.replace(/^Basic Project, /, '');
  return (
    <>
      <Seo title={name} description={p.intro} />
      <PageBanner title={name} subtitle={p.location} crumbs={[{ label: 'Our Projects', to: '/our-projects' }, { label: name }]} slides={p.slides} />

      <section className="py-16">
        <div className="container-x grid items-center gap-10 lg:grid-cols-2">
          <Reveal variant="left">
            <p className="eyebrow">{p.tag}</p>
            <h2 className="section-title mt-3">{name}</h2>
            <p className="mt-2 flex items-center gap-2 font-medium text-slate-600"><MapPin size={18} className="text-accent-500" aria-hidden="true" />{p.location}</p>
            <p className="mt-5 leading-relaxed text-slate-600">{p.intro}</p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {p.highlights.map((h) => <li key={h} className="rounded-full bg-brand-50 px-4 py-1.5 text-sm font-medium text-brand-700 ring-1 ring-brand-100">{h}</li>)}
            </ul>
            <a href="#enquire" className="btn-accent mt-8">Enquire Now <ArrowRight size={16} aria-hidden="true" /></a>
          </Reveal>
          <Reveal variant="right"><Img src={p.heroImgs[0]} alt={name} eager className="aspect-[542/301] w-full rounded-md object-cover shadow-xl" /></Reveal>
        </div>
      </section>

      <section className="bg-surface py-16">
        <div className="container-x grid items-center gap-10 lg:grid-cols-2">
          {p.heroImgs[1] && <Reveal variant="left"><Img src={p.heroImgs[1]} alt={`${name} view`} className="aspect-[550/299] w-full rounded-md object-cover shadow-xl" /></Reveal>}
          <Reveal variant="right" className={p.heroImgs[1] ? '' : 'mx-auto max-w-4xl text-center lg:col-span-2'}>
            <h2 className="section-title">{p.aboutTitle}</h2>
            <span className="mt-4 block h-1 w-16 rounded bg-accent-500" />
            <p className="mt-6 leading-relaxed text-slate-600">{p.aboutText}</p>
          </Reveal>
        </div>
      </section>

      <section className="py-16">
        <div className="container-x">
          <SectionHeading eyebrow="At a glance" title={p.factsTitle} />
          <ul className="m-scroll mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {p.facts.map((f, i) => (
              <Reveal as="li" key={`${f.label}-${i}`} delay={(i % 3) * 90} className="card-lift flex items-center gap-5 rounded-2xl border border-brand-100 bg-white p-5 shadow-md">
                <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-brand-50"><Img src={f.icon} alt="" className="h-10 w-10 object-contain" /></span>
                <div className="min-w-0"><h3 className="font-display text-base font-bold text-brand-800">{f.label}</h3><p className="mt-1 break-words text-sm font-medium text-accent-600">{f.value}</p></div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {p.amenities.length > 0 && (
        <section className="bg-brand-800 py-16 text-white">
          <div className="container-x">
            <SectionHeading light eyebrow="Life here" title="AMENITIES" />
            <ul className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {p.amenities.map((a, i) => {
                const photo = /-320w/.test(a.icon);
                return (
                  <Reveal as="li" key={`${a.label}-${i}`} delay={(i % 5) * 60} variant="zoom" className={photo ? 'group relative aspect-square overflow-hidden rounded-2xl shadow-lg' : 'flex flex-col items-center justify-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-5 text-center backdrop-blur transition hover:-translate-y-1 hover:bg-white/20'}>
                    {photo ? (
                      <>
                        <Img src={a.icon} alt={a.label} className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                        <div className="absolute inset-0 bg-gradient-to-t from-brand-900/90 via-transparent to-transparent" />
                        <span className="absolute inset-x-0 bottom-0 p-3 text-center text-sm font-bold">{a.label}</span>
                      </>
                    ) : (
                      <>
                        <Img src={a.icon} alt="" className="h-12 w-12 object-contain brightness-0 invert" />
                        <span className="text-sm font-bold">{a.label}</span>
                      </>
                    )}
                  </Reveal>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      {p.special?.length > 0 && (
        <section className="py-16">
          <div className="container-x">
            <SectionHeading eyebrow="Highlights" title="Special Features We Have" />
            <div className="mx-auto mt-10 max-w-4xl">{p.special.map((s) => <Reveal key={s} variant="zoom"><Img src={s} alt="Special features" className="w-full rounded-2xl object-cover shadow-xl" /></Reveal>)}</div>
          </div>
        </section>
      )}

      {p.gallery?.length > 0 && (
        <section className="bg-surface py-16">
          <div className="container-x">
            <SectionHeading eyebrow="Take a look" title="Gallery" />
            <div className="mt-10"><Gallery images={p.gallery} alt={`${name} gallery`} /></div>
          </div>
        </section>
      )}

      <section className="py-16">
        <div className="container-x grid gap-10 lg:grid-cols-2" id="enquire">
          <Reveal variant="left">
            <h2 className="section-title">Property Location</h2>
            <span className="mt-3 mb-6 block h-1 w-16 rounded bg-accent-500" />
            <MapEmbed src={p.map} title={`${name} location`} />
          </Reveal>
          <Reveal variant="right"><ContactForm variant="project" subject={name} source={name} /></Reveal>
        </div>
      </section>
    </>
  );
}
