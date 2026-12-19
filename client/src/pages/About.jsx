import { Link } from 'react-router-dom';
import { ArrowRight, Quote, Phone, MessageCircle, Sparkles, Star, CheckCircle2 } from 'lucide-react';
import { useContent } from '../context/ContentContext.jsx';
import PageBanner from '../components/PageBanner.jsx';
import Reveal from '../components/Reveal.jsx';
import CountUp from '../components/CountUp.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import Img from '../components/Img.jsx';
import MobileMarquee from '../components/MobileMarquee.jsx';
import Seo from '../components/Seo.jsx';
import { PhotosPolaroid } from '../components/PolaroidPhotos.jsx';

export default function About() {
  const { about: a, site } = useContent();
  const s2 = a.section2;
  // the second paragraph ends with the list of categories the agency serves: show that list as chips as well
  const listText = (a.paras[1].split('categories:')[1] || '').replace(/\.$/, '');
  const categories = listText.split(',').map((t) => t.trim()).filter(Boolean);
  const wa = `${site.whatsapp}?text=${encodeURIComponent('Hi Bethel Associates, I would like to know more about your services.')}`;

  return (
    <>
      <Seo title="About Us" description={a.paras[0]} />
      <PageBanner title="About Us" crumbs={[{ label: 'About Us' }]} slides={a.banner} />

      {/* 1 · who we are */}
      <section className="relative isolate overflow-hidden py-16 sm:py-24">
        <div className="pointer-events-none absolute inset-0 -z-10 opacity-60" style={{ backgroundImage: `url(${a.pattern})` }} aria-hidden="true" />
        <span className="hero-orb pointer-events-none absolute -left-24 top-10 -z-10 h-80 w-80 rounded-full bg-accent-500/10 blur-3xl" aria-hidden="true" />
        <div className="container-x grid items-center gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-16">
          <Reveal variant="left">
            <p className="eyebrow">About</p>
            <h2 className="section-title mt-3 sm:!text-5xl">{a.title}</h2>
            <span className="mt-4 flex gap-1.5" aria-hidden="true"><span className="h-1.5 w-16 rounded-full bg-accent-500" /><span className="h-1.5 w-6 rounded-full bg-brand-600" /></span>
            <p className="mt-7 text-lg leading-relaxed text-slate-700">{a.paras[0]}</p>
            <p className="mt-4 leading-relaxed text-slate-600">{a.paras[1]}</p>
            {categories.length > 1 && (
              <ul className="mt-6 flex flex-wrap gap-2" aria-label="Categories we serve">
                {categories.map((c) => (
                  <li key={c} className="inline-flex items-center gap-1.5 rounded-full border border-brand-100 bg-white px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide text-brand-700 shadow-sm"><CheckCircle2 size={13} className="text-accent-500" aria-hidden="true" />{c}</li>
                ))}
              </ul>
            )}
            <figure className="relative mt-8 overflow-hidden rounded-3xl bg-[linear-gradient(135deg,#0b1a3d,#16307a)] p-6 pl-7 text-white shadow-xl">
              <span className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-accent-500 to-sky-400" aria-hidden="true" />
              <Quote size={28} className="text-accent-400" aria-hidden="true" />
              <blockquote className="mt-2 font-display text-xl font-bold italic leading-snug sm:text-2xl">{a.quote}</blockquote>
            </figure>
            <Link to={a.cta.to} className="btn-accent mt-8">{a.cta.label} <ArrowRight size={16} aria-hidden="true" /></Link>
          </Reveal>

          <Reveal variant="right"><PhotosPolaroid imgs={a.images} /></Reveal>
        </div>
      </section>

      {/* 2 · numbers */}
      <section className="relative isolate overflow-hidden bg-[linear-gradient(160deg,#0b1a3d_0%,#16307a_100%)] py-14 sm:py-16">
        <span className="deco-grid pointer-events-none absolute inset-0 -z-10 opacity-50" aria-hidden="true" />
        <span className="hero-orb pointer-events-none absolute -right-20 -top-16 -z-10 h-72 w-72 rounded-full bg-accent-500/25 blur-3xl" aria-hidden="true" />
        <ul className="container-x grid grid-cols-3 gap-2.5 sm:gap-5">
          {s2.stats.map((st, i) => (
            <Reveal as="li" key={st.label} delay={i * 110} className="group flex flex-col items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-1.5 py-4 text-center text-white shadow-xl backdrop-blur transition duration-500 hover:-translate-y-1.5 hover:bg-white/15 sm:flex-row sm:gap-5 sm:rounded-3xl sm:p-6 sm:text-left">
              <span className="hdr-grad grid h-11 w-11 shrink-0 place-items-center rounded-xl shadow-lg transition group-hover:rotate-6 sm:h-16 sm:w-16 sm:rounded-2xl"><img src={st.icon} alt="" aria-hidden="true" className="h-6 w-6 object-contain brightness-0 invert sm:h-9 sm:w-9" /></span>
              <div className="min-w-0"><p className="font-display text-2xl font-extrabold text-accent-400 sm:text-4xl"><CountUp value={st.value} /></p><p className="mt-0.5 text-[0.62rem] font-medium leading-tight text-white/80 sm:text-sm">{st.label}</p></div>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* 3 · 18 years */}
      <section className="relative isolate overflow-hidden py-16 sm:py-24">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-cover bg-center opacity-40" style={{ backgroundImage: `url(${s2.bg})` }} aria-hidden="true" />
        <div className="container-x grid items-center gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
          <Reveal variant="left" className="relative mx-auto w-full max-w-md">
            <span className="absolute -inset-3 -rotate-2 rounded-[2rem] bg-gradient-to-br from-accent-500 to-brand-600" aria-hidden="true" />
            <div className="sun-frame relative rounded-[1.75rem]"><span className="sun-halo" aria-hidden="true" /><Img src={s2.image} alt="Bethel Associates" className="relative aspect-[43/50] w-full rounded-[1.75rem] object-cover object-top shadow-2xl" /></div>
            <div className="absolute -right-3 bottom-8 z-20 flex items-center gap-2 rounded-2xl border border-white/60 bg-white/95 px-4 py-2.5 shadow-2xl backdrop-blur sm:-right-6">
              <Star size={18} className="fill-accent-500 text-accent-500" aria-hidden="true" /><span className="font-display text-lg font-extrabold text-brand-800">4.5</span><span className="text-xs font-semibold text-slate-500">rating</span>
            </div>
          </Reveal>
          <Reveal variant="right">
            <p className="eyebrow">{s2.title}</p>
            <h2 className="section-title mt-3 sm:!text-4xl">{s2.title}</h2>
            <span className="mt-4 flex gap-1.5" aria-hidden="true"><span className="h-1.5 w-16 rounded-full bg-accent-500" /><span className="h-1.5 w-6 rounded-full bg-brand-600" /></span>
            <h3 className="mt-6 rounded-2xl border-l-4 border-accent-500 bg-white/80 px-5 py-3 font-sans text-sm font-extrabold uppercase leading-relaxed tracking-wide text-brand-700 shadow-sm backdrop-blur sm:text-base">{s2.kicker}</h3>
            <p className="mt-5 leading-relaxed text-slate-600">{s2.text}</p>
            <Link to={s2.cta.to} className="btn-accent mt-8">{s2.cta.label} <ArrowRight size={16} aria-hidden="true" /></Link>
          </Reveal>
        </div>
      </section>

      {/* 4 · aesthetic */}
      <section className="relative isolate overflow-hidden bg-[linear-gradient(135deg,#07102b,#112766)] py-16 text-white sm:py-24">
        <div className="absolute inset-0 -z-20 bg-cover bg-center opacity-[0.12] mix-blend-luminosity" style={{ backgroundImage: `url(${a.aesthetic.bg})` }} aria-hidden="true" />
        <span className="pointer-events-none absolute -left-24 top-10 -z-10 h-80 w-80 rounded-full bg-accent-500/20 blur-3xl" aria-hidden="true" />
        <span className="pointer-events-none absolute -bottom-24 right-0 -z-10 h-96 w-96 rounded-full bg-sky-400/15 blur-3xl" aria-hidden="true" />
        <span className="pointer-events-none absolute -right-32 top-1/2 -z-10 h-[34rem] w-[34rem] -translate-y-1/2 rounded-full border border-white/10" aria-hidden="true" />
        <div className="container-x grid items-center gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
          <div>
            <Reveal>
              <h2 className="font-display text-[2.1rem] font-extrabold leading-[1.08] sm:text-5xl lg:text-6xl">
                {a.aesthetic.title.split(' ').slice(0, -1).join(' ')} <span className="hero-gold">{a.aesthetic.title.split(' ').slice(-1)}</span>
              </h2>
              <span className="mt-6 flex w-fit gap-1.5" aria-hidden="true"><span className="h-1.5 w-20 rounded-full bg-accent-500" /><span className="h-1.5 w-6 rounded-full bg-sky-400" /></span>
            </Reveal>
            <ol className="mt-9 space-y-5">
              {a.aesthetic.paras.map((p, i) => (
                <Reveal as="li" key={p} delay={i * 120} className={`relative flex gap-4 rounded-3xl border border-white/10 p-5 sm:gap-6 sm:p-7 ${i === 0 ? 'bg-white/[0.09] backdrop-blur-sm' : 'bg-white/[0.04]'}`}>
                  <span className="font-display text-4xl font-extrabold leading-none text-accent-500/80 sm:text-5xl" aria-hidden="true">0{i + 1}</span>
                  <p className={`min-w-0 leading-relaxed ${i === 0 ? 'text-base font-medium text-white sm:text-lg' : 'text-sm text-white/80 sm:text-base'}`}>{p}</p>
                </Reveal>
              ))}
            </ol>
          </div>

          <Reveal variant="right" className="relative mx-auto w-full max-w-md lg:max-w-none">
            <span className="absolute -inset-3 rotate-3 rounded-t-[999px] rounded-b-[2rem] bg-gradient-to-br from-accent-500/70 to-sky-400/50 opacity-80 blur-[1px]" aria-hidden="true" />
            <div className="relative overflow-hidden rounded-t-[999px] rounded-b-[2rem] border-[6px] border-white shadow-2xl shadow-black/40">
              <Img src={a.aesthetic.bg} alt="Aesthetic interior by Bethel Associates" className="aspect-[4/5] w-full object-cover transition duration-1000 hover:scale-105" />
              <span className="absolute inset-0 bg-gradient-to-t from-[#07102b]/70 via-transparent to-transparent" aria-hidden="true" />
            </div>
            <div className="intro-float absolute -bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-2xl border border-white/30 bg-white/95 py-2.5 pl-2.5 pr-5 text-brand-800 shadow-2xl shadow-black/30 backdrop-blur-md lg:left-4 lg:translate-x-0">
              <span className="hdr-grad grid h-11 w-11 place-items-center rounded-xl text-white shadow-lg"><Sparkles size={20} aria-hidden="true" /></span>
              <span className="leading-tight"><span className="block font-display text-sm font-bold">Bethel Associates</span><span className="block text-[0.68rem] font-semibold uppercase tracking-wider text-slate-500">Since 2005</span></span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5 · what makes us unique */}
      <section className="bg-surface py-16 sm:py-24">
        <div className="container-x">
          <SectionHeading as="h2" eyebrow="Why Bethel" title={a.unique.title} />
          {(() => {
            const card = (u, i) => (
              <div className="card-lift group relative h-full overflow-hidden rounded-3xl border border-brand-100 bg-white p-7 shadow-lg">
                <span className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-accent-100 transition duration-500 group-hover:scale-[2.4]" aria-hidden="true" />
                <span className="absolute right-5 top-4 font-display text-5xl font-extrabold text-brand-100 transition group-hover:text-white/70" aria-hidden="true">{`0${i + 1}`}</span>
                <span className="hdr-grad relative grid h-16 w-16 place-items-center rounded-2xl shadow-lg transition group-hover:rotate-6"><img src={u.icon} alt="" aria-hidden="true" className="h-9 w-9 object-contain brightness-0 invert" /></span>
                <h3 className="relative mt-5 font-display text-xl font-bold text-brand-800">{u.title}</h3>
                <p className="relative mt-2 text-sm leading-relaxed text-slate-600">{u.text}</p>
                <span className="relative mt-5 block h-1 w-10 rounded-full bg-accent-500 transition-all duration-500 group-hover:w-24" aria-hidden="true" />
              </div>
            );
            return (
              <MobileMarquee className="mt-10 py-3" items={a.unique.items} duration={36} gap="gap-4 pr-4" itemClass="w-[16rem] [&>div]:h-full" renderItem={card}
                desktop={(
                  <ul className="mt-12 flex w-full flex-wrap justify-center gap-6">
                    {a.unique.items.map((u, i) => <Reveal as="li" key={u.title} delay={(i % 3) * 100} className="w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)] [&>div]:h-full">{card(u, i)}</Reveal>)}
                  </ul>
                )} />
            );
          })()}
        </div>
      </section>

      {/* 6 · get in touch */}
      <section className="relative isolate overflow-hidden bg-[linear-gradient(135deg,#f28c28,#e8692c_45%,#2b4c9b)] py-14 text-white">
        <span className="deco-grid pointer-events-none absolute inset-0 -z-10 opacity-40" aria-hidden="true" />
        <Reveal className="container-x flex flex-col items-center justify-between gap-6 text-center lg:flex-row lg:text-left">
          <div>
            <h2 className="font-display text-2xl font-bold sm:text-3xl">{a.title}</h2>
            <p className="mt-2 max-w-xl text-white/90">{a.quote}</p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to={s2.cta.to} className="btn bg-white text-brand-800 hover:bg-brand-50">{s2.cta.label} <ArrowRight size={16} aria-hidden="true" /></Link>
            <a href={`tel:${site.tel}`} className="btn border-2 border-white/80 text-white hover:bg-white/15"><Phone size={16} aria-hidden="true" />{site.phone}</a>
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn bg-[#25d366] text-white hover:bg-[#1ebe5b]"><MessageCircle size={16} aria-hidden="true" />WhatsApp</a>
          </div>
        </Reveal>
      </section>
    </>
  );
}
