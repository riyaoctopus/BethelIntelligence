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
          <Reveal variant="zoom" className="grid overflow-hidden rounded-[2rem] bg-white shadow-2xl shadow-brand-900/20 ring-1 ring-brand-100 sm:rounded-[2.5rem] lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)]">
            {/* left: photo, message and contact lines on navy */}
            <div className="relative isolate flex flex-col overflow-hidden bg-[linear-gradient(165deg,#08122e,#12296b)] text-white">
              <span className="pointer-events-none absolute -right-24 -top-24 -z-10 h-72 w-72 rounded-full border border-white/10" aria-hidden="true" />
              <span className="pointer-events-none absolute -right-10 -top-10 -z-10 h-44 w-44 rounded-full border border-accent-500/30" aria-hidden="true" />
              <span className="pointer-events-none absolute -bottom-20 -left-16 -z-10 h-64 w-64 rounded-full bg-accent-500/25 blur-3xl" aria-hidden="true" />
              <div className="relative h-52 shrink-0 sm:h-64 lg:h-60">
                <Img src={c.image} alt="Contact Bethel Associates" className="h-full w-full object-cover" />
                <span className="absolute inset-0 bg-gradient-to-b from-transparent via-[#08122e]/40 to-[#0a1a4a]" aria-hidden="true" />
              </div>
              <div className="relative flex flex-1 flex-col p-6 pt-2 sm:p-8 sm:pt-2">
                <h2 className="font-display text-3xl font-bold text-accent-400 sm:text-4xl">{c.infoTitle}</h2>
                <span className="mt-3 flex gap-1.5" aria-hidden="true"><span className="h-1.5 w-14 rounded-full bg-accent-500" /><span className="h-1.5 w-5 rounded-full bg-sky-400" /></span>
                <p className="mt-4 text-sm leading-relaxed text-white/85 sm:text-base">{c.text}</p>

                <ul className="mt-6 divide-y divide-white/10 border-y border-white/10">
                  {tiles.map((t) => (
                    <li key={t.label}>
                      <a href={t.href} {...(t.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="group flex items-center gap-4 py-4 transition">
                        <span className="hdr-grad grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white shadow-lg transition duration-300 group-hover:-rotate-6 group-hover:scale-105"><t.icon size={21} aria-hidden="true" /></span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-white/50">{t.label}</span>
                          <span className="mt-0.5 block break-words font-display text-[0.95rem] font-bold leading-snug text-white sm:text-base">{t.value}</span>
                        </span>
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/20 text-white/70 transition duration-300 group-hover:border-accent-500 group-hover:bg-accent-500 group-hover:text-white" aria-label={t.action}><ArrowUpRight size={16} aria-hidden="true" /></span>
                      </a>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 flex flex-wrap items-center gap-4">
                  <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="btn bg-[#25d366] text-white hover:bg-[#1ebe5b]"><MessageCircle size={16} aria-hidden="true" />WhatsApp</a>
                  <SocialLinks />
                </div>
              </div>
            </div>

            {/* right: the enquiry form on white, flush with the card */}
            <div className="relative bg-white p-2 sm:p-4 lg:p-5 [&>form]:h-full [&>form]:rounded-[1.5rem] [&>form]:border-0 [&>form]:shadow-none sm:[&>form]:rounded-[2rem]">
              <ContactForm variant="general" source="Contact page" />
            </div>
          </Reveal>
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
