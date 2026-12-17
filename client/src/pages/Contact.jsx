import { MapPin, Mail, Phone, MessageCircle, ArrowUpRight, Navigation } from 'lucide-react';
import { useContent } from '../context/ContentContext.jsx';
import PageBanner from '../components/PageBanner.jsx';
import ContactForm from '../components/ContactForm.jsx';
import MapEmbed from '../components/MapEmbed.jsx';
import Reveal from '../components/Reveal.jsx';
import Img from '../components/Img.jsx';
import Seo from '../components/Seo.jsx';
import { SocialLinks } from '../components/Footer.jsx';

export default function Contact() {
  const { contact: c, site } = useContent();
  const directions = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.address)}`;
  const tiles = [
    { icon: MapPin, label: 'Visit us', value: site.address, href: directions, external: true, action: 'Get directions' },
    { icon: Phone, label: 'Call us', value: site.phone, href: `tel:${site.tel}`, action: 'Call now' },
    { icon: Mail, label: 'Email us', value: site.email, href: `mailto:${site.email}`, action: 'Send email' },
  ];
  return (
    <>
      <Seo title="Contact Us" description={c.text} />
      <PageBanner title={c.title} subtitle={c.text} crumbs={[{ label: 'Contact Us' }]} slides={c.banner} waveColor="#f6f8fc" />

      <section className="relative isolate overflow-hidden bg-surface pb-16 pt-6 sm:pb-24">
        <span className="pointer-events-none absolute -left-24 top-40 -z-10 h-80 w-80 rounded-full bg-accent-500/10 blur-3xl" aria-hidden="true" />
        <span className="pointer-events-none absolute -right-24 bottom-10 -z-10 h-96 w-96 rounded-full bg-brand-500/10 blur-3xl" aria-hidden="true" />
        <div className="container-x">
          {/* quick contact tiles */}
          <ul className="grid gap-5 md:grid-cols-3">
            {tiles.map((t, i) => (
              <Reveal as="li" key={t.label} delay={i * 100}>
                <a href={t.href} {...(t.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-brand-100 bg-white p-6 shadow-xl shadow-brand-900/5 transition duration-500 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-brand-900/15">
                  <span className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-accent-100 transition duration-500 group-hover:scale-[2.6]" aria-hidden="true" />
                  <span className="hdr-grad relative grid h-14 w-14 place-items-center rounded-2xl text-white shadow-lg transition group-hover:rotate-6"><t.icon size={24} aria-hidden="true" /></span>
                  <p className="relative mt-5 text-xs font-extrabold uppercase tracking-[0.18em] text-slate-400">{t.label}</p>
                  <p className="relative mt-1 break-words font-display text-lg font-bold leading-snug text-brand-800">{t.value}</p>
                  <span className="relative mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-bold uppercase tracking-wide text-accent-600">{t.action}<ArrowUpRight size={16} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" /></span>
                </a>
              </Reveal>
            ))}
          </ul>

          <div className="mt-12 grid items-stretch gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-10">
            <Reveal variant="left" className="relative flex flex-col">
              <div className="relative flex flex-1 flex-col"><div className="sun-frame relative rounded-[2rem] lg:flex-1">
                <span className="sun-halo" aria-hidden="true" />
                <Img src={c.image} alt="Contact Bethel Associates" className="relative h-72 w-full rounded-[2rem] object-cover shadow-2xl sm:h-96 lg:h-full lg:min-h-[30rem]" />
                <span className="pointer-events-none absolute inset-0 hidden rounded-[2rem] bg-gradient-to-t from-brand-900/85 via-brand-900/25 to-transparent lg:block" aria-hidden="true" />
                </div>
                <div className="relative z-10 mx-3 -mt-10 rounded-3xl lg:absolute lg:inset-x-5 lg:bottom-5 lg:mx-0 lg:mt-0 lg:rounded-3xl border border-white/20 bg-brand-900/90 p-5 text-white shadow-2xl backdrop-blur-md sm:p-6 lg:bg-brand-900/60">
                  <h2 className="font-display text-2xl font-bold text-accent-400">{c.infoTitle}</h2>
                  <span className="mt-2 flex gap-1.5" aria-hidden="true"><span className="h-1.5 w-12 rounded-full bg-accent-500" /><span className="h-1.5 w-5 rounded-full bg-sky-400" /></span>
                  <p className="mt-3 text-sm leading-relaxed text-white/90">{c.text}</p>
                  <div className="mt-4 flex flex-wrap items-center gap-4">
                    <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="btn bg-[#25d366] text-white hover:bg-[#1ebe5b]"><MessageCircle size={16} aria-hidden="true" />WhatsApp</a>
                    <SocialLinks />
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal variant="right">
              <div className="hdr-grad h-full rounded-[2.25rem] p-[2px] shadow-2xl shadow-brand-900/15 [&>form]:h-full [&>form]:rounded-[2.2rem]">
                <ContactForm variant="general" source="Contact page" />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="relative bg-white pb-16 pt-4 sm:pb-24">
        <div className="container-x">
          <Reveal className="relative overflow-hidden rounded-[2rem] border-4 border-white shadow-2xl shadow-brand-900/20 ring-1 ring-brand-100">
            <MapEmbed src={site.map} title="Bethel Associates office location" className="[&_iframe]:h-[26rem] sm:[&_iframe]:h-[32rem]" />
            <div className="pointer-events-none absolute inset-x-3 bottom-3 sm:inset-x-auto sm:bottom-5 sm:left-5 sm:max-w-sm">
              <div className="pointer-events-auto rounded-2xl border border-white/60 bg-white/95 p-4 shadow-2xl backdrop-blur">
                <p className="flex items-center gap-2 font-display text-base font-bold text-brand-800"><span className="hdr-grad grid h-8 w-8 place-items-center rounded-lg text-white"><MapPin size={16} aria-hidden="true" /></span>{site.name}</p>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{site.address}</p>
                <a href={directions} target="_blank" rel="noopener noreferrer" className="btn-accent mt-3 !px-4 !py-2 text-sm"><Navigation size={15} aria-hidden="true" />Get directions</a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
