import { Link } from 'react-router-dom';
import { ArrowRight, Building, Handshake, Mail, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import Reveal from './Reveal.jsx';

const ICONS = [Building, Handshake, ShieldCheck];

// About page: who you will be dealing with
export function Founder({ founder: f, site }) {
  const wa = `${site.whatsapp}?text=${encodeURIComponent(`Hi ${f.name}, I would like to discuss a property.`)}`;
  return (
    <section id="founder" className="scroll-mt-28 bg-surface py-14 sm:py-24" aria-labelledby="founder-name">
      <div className="container-x grid items-start gap-10 lg:grid-cols-[20rem_minmax(0,1fr)] lg:gap-16">
        <Reveal variant="left" className="mx-auto w-full max-w-xs">
          <div className="relative isolate">
            <span className="absolute -bottom-3 -left-3 h-2/3 w-2/3 rounded-3xl bg-accent-500" aria-hidden="true" />
            <span className="absolute -right-3 -top-3 h-2/3 w-2/3 rounded-3xl bg-brand-600" aria-hidden="true" />
            <img src={f.photo} alt={`${f.name}, ${f.role}`} width="298" height="398" loading="lazy" className="relative aspect-[3/4] w-full rounded-2xl border-4 border-white object-cover shadow-2xl" />
          </div>
        </Reveal>

        <div className="min-w-0">
          <Reveal>
            <p className="eyebrow">Meet the founder</p>
            <h2 id="founder-name" className="section-title mt-3 sm:!text-5xl">{f.name}</h2>
            <p className="mt-2 text-sm font-bold uppercase tracking-[0.16em] text-accent-600">{f.role}</p>
            <p className="mt-5 max-w-2xl leading-relaxed text-slate-700">{f.intro}</p>
          </Reveal>

          <dl className="mt-8 grid gap-5 sm:grid-cols-3">
            {f.stats.map((s) => (
              <div key={s.label} className="border-t-4 border-brand-900 pt-3">
                <dt className="text-xs font-bold uppercase tracking-[0.18em] text-brand-900">{s.label}</dt>
                <dd className="mt-1">
                  <span className="block font-display text-3xl font-extrabold text-brand-600">{s.value}</span>
                  <span className="mt-1 block text-xs leading-relaxed text-slate-500">{s.text}</span>
                </dd>
              </div>
            ))}
          </dl>

          <ul className="mt-8 grid gap-4 sm:grid-cols-3">
            {f.strengths.map((s, i) => {
              const Icon = ICONS[i % ICONS.length];
              return (
                <Reveal as="li" key={s.title} delay={i * 90} className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm">
                  <Icon size={22} className="text-accent-500" aria-hidden="true" />
                  <h3 className="mt-3 font-display font-bold leading-snug text-brand-800">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.text}</p>
                </Reveal>
              );
            })}
          </ul>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a href={`tel:${site.tel}`} className="btn-accent justify-center"><Phone size={16} aria-hidden="true" />{site.phone}</a>
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn justify-center bg-[#25d366] text-white hover:bg-[#1ebe5b]"><MessageCircle size={16} aria-hidden="true" />WhatsApp</a>
            <a href={`mailto:${site.email}`} className="btn justify-center border-2 border-brand-600 !normal-case text-brand-700 hover:bg-brand-50"><Mail size={16} aria-hidden="true" />{site.email}</a>
          </div>
        </div>
      </div>
    </section>
  );
}

// Home page: a short introduction that links to the full profile
export function FounderTeaser({ founder: f }) {
  return (
    <section className="py-12 sm:py-16">
      <div className="container-x">
        <Reveal className="flex flex-col items-center gap-6 rounded-3xl bg-[linear-gradient(135deg,#0b1a3d,#16307a)] p-6 text-center text-white shadow-2xl sm:p-8 md:flex-row md:text-left">
          <img src={f.photo} alt={f.name} width="144" height="144" loading="lazy" className="h-32 w-32 shrink-0 rounded-full border-4 border-accent-500 object-cover object-top sm:h-36 sm:w-36" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-accent-400">Your property advisor</p>
            <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">{f.name}</h2>
            <p className="mt-1 text-sm font-semibold text-white/75">{f.role}</p>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/85">{f.intro}</p>
          </div>
          <Link to="/about-us#founder" className="btn-accent shrink-0">Meet the founder <ArrowRight size={16} aria-hidden="true" /></Link>
        </Reveal>
      </div>
    </section>
  );
}
