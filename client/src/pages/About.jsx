import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Quote, Phone, MessageCircle, Star, CheckCircle2, MapPin } from 'lucide-react';
import { useContent } from '../context/ContentContext.jsx';
import PageBanner from '../components/PageBanner.jsx';
import Reveal from '../components/Reveal.jsx';
import CountUp from '../components/CountUp.jsx';
import Img from '../components/Img.jsx';
import MobileMarquee from '../components/MobileMarquee.jsx';
import Seo from '../components/Seo.jsx';
import { Founder } from '../components/Founder.jsx';
import Credentials from '../components/Credentials.jsx';

const NAVY = 'bg-[linear-gradient(150deg,#0b1a3d,#16307a)]';

export default function About() {
  const { about: a, site } = useContent();
  const s2 = a.section2;
  // the second paragraph ends with the list of categories the agency serves: show that list as chips
  const [lead, listText = ''] = a.paras[1].split('categories:');
  const categories = listText.replace(/\.$/, '').split(',').map((t) => t.trim()).filter(Boolean);
  const wa = `${site.whatsapp}?text=${encodeURIComponent('Hi Bethel Associates, I would like to know more about your services.')}`;
  const [main, ...others] = a.images;
  const words = a.aesthetic.title.split(' ');

  return (
    <>
      <Seo title="About Us" description={a.paras[0]} />
      <PageBanner title="About Us" crumbs={[{ label: 'About Us' }]} slides={a.banner} />

      {/* 1 · who we are: story beside a photo mosaic, then quote and numbers */}
      <section className="relative isolate overflow-hidden py-14 sm:py-24">
        <div className="pointer-events-none absolute inset-0 -z-10 opacity-50" style={{ backgroundImage: `url(${a.pattern})` }} aria-hidden="true" />
        <span className="pointer-events-none absolute -left-24 top-10 -z-10 h-80 w-80 rounded-full bg-accent-500/10 blur-3xl" aria-hidden="true" />
        <div className="container-x">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
            <Reveal variant="left" className="min-w-0">
              <p className="eyebrow">About</p>
              <h2 className="section-title mt-3 sm:!text-5xl">{a.title}</h2>
              <span className="mt-4 flex gap-1.5" aria-hidden="true"><span className="h-1.5 w-16 rounded-full bg-accent-500" /><span className="h-1.5 w-6 rounded-full bg-brand-600" /></span>
              <p className="mt-6 border-l-4 border-accent-500 pl-4 text-base font-medium leading-relaxed text-slate-700 sm:pl-5 sm:text-lg">{a.paras[0]}</p>
              <p className="mt-5 leading-relaxed text-slate-600">{categories.length > 1 ? `${lead}categories:` : a.paras[1]}</p>
              {categories.length > 1 && (
                <ul className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap" aria-label="Categories we serve">
                  {categories.map((c) => (
                    <li key={c} className="inline-flex items-center gap-1.5 rounded-xl border border-brand-100 bg-white px-2.5 py-2 text-xs font-bold leading-tight text-brand-700 shadow-sm sm:rounded-full sm:px-3 sm:py-1.5"><CheckCircle2 size={13} className="shrink-0 text-accent-500" aria-hidden="true" />{c}</li>
                  ))}
                </ul>
              )}
              <Link to={a.cta.to} className="btn-accent mt-8">{a.cta.label} <ArrowRight size={16} aria-hidden="true" /></Link>
            </Reveal>

            <Reveal variant="right" className="relative min-w-0">
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div className="col-span-2 overflow-hidden rounded-[1.75rem] rounded-tr-[5rem] bg-brand-100 shadow-xl"><Img src={main} alt="" className="aspect-[16/10] w-full object-cover transition duration-700 hover:scale-105" /></div>
                {others.map((src, i) => (
                  <div key={src} className={`overflow-hidden rounded-[1.5rem] bg-brand-100 shadow-lg ${i === 0 ? 'rounded-bl-[4rem]' : 'rounded-br-[4rem]'}`}><Img src={src} alt="" className="aspect-[4/3] w-full object-cover transition duration-700 hover:scale-105" /></div>
                ))}
              </div>
              <div className="absolute -left-1 top-5 flex items-center gap-3 rounded-2xl bg-white/95 py-2 pl-2 pr-4 shadow-2xl sm:-left-5">
                <span className="hdr-grad grid h-10 w-10 place-items-center rounded-xl text-white"><MapPin size={18} aria-hidden="true" /></span>
                <span className="leading-tight"><span className="block font-display text-sm font-bold text-brand-800">Kammanahalli</span><span className="block text-[0.66rem] font-bold uppercase tracking-wider text-slate-500">Since 2005</span></span>
              </div>
            </Reveal>
          </div>

          <div className="mt-12 grid grid-cols-3 gap-2.5 sm:gap-4 lg:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))]">
            <Reveal as="figure" className={`relative col-span-3 flex flex-col justify-center overflow-hidden rounded-3xl p-6 text-white shadow-xl sm:p-7 lg:col-span-1 ${NAVY}`}>
              <Quote className="absolute -right-3 -top-3 h-28 w-28 text-white/10" aria-hidden="true" />
              <blockquote className="relative font-display text-xl font-bold italic leading-snug sm:text-2xl">{a.quote}</blockquote>
            </Reveal>
            {s2.stats.map((st, i) => (
              <Reveal key={st.label} delay={i * 100} className={`group flex min-w-0 flex-col items-center justify-start rounded-3xl border px-1 py-5 text-center lg:justify-center shadow-lg transition hover:-translate-y-1 sm:py-7 ${i === 1 ? 'border-transparent bg-[linear-gradient(150deg,#f28c28,#e8692c)] text-white' : 'border-brand-100 bg-white text-brand-900'}`}>
                <span className={`grid h-12 w-12 place-items-center rounded-2xl transition group-hover:rotate-6 sm:h-16 sm:w-16 ${i === 1 ? 'bg-white shadow-md' : 'bg-brand-50'}`}><img src={st.icon} alt="" aria-hidden="true" className="h-8 w-8 object-contain sm:h-10 sm:w-10" /></span>
                <p className="mt-3 font-display text-2xl font-extrabold sm:text-4xl"><CountUp value={st.value} /></p>
                <p className={`mt-1.5 min-h-[2lh] text-[0.65rem] font-semibold leading-tight sm:min-h-0 sm:text-sm ${i === 1 ? 'text-white/90' : 'text-slate-500'}`}>{st.label}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {a.founder && <Founder founder={a.founder} site={site} />}

      {a.compliance && <Credentials data={a.compliance} site={site} />}

      {/* 2 · 18 years: photo and story in one card */}
      <section className="relative isolate overflow-hidden py-14 sm:py-20">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-cover bg-center opacity-50" style={{ backgroundImage: `url(${s2.bg})` }} aria-hidden="true" />
        <div className="container-x">
          <Reveal className="grid overflow-hidden rounded-[2rem] border border-brand-100 bg-white shadow-2xl shadow-brand-900/10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <div className="relative min-h-[20rem] bg-brand-900 sm:min-h-[26rem]">
              <Img src={s2.image} alt={s2.title} className="absolute inset-0 h-full w-full object-cover" />
              <span className="absolute inset-0 bg-gradient-to-t from-brand-900/70 to-transparent to-50%" aria-hidden="true" />
              <div className="absolute bottom-5 left-5 flex items-center gap-3 rounded-2xl bg-white/95 px-4 py-2.5 shadow-2xl">
                <span className="font-display text-3xl font-extrabold text-brand-800">4.5</span>
                <span className="leading-tight">
                  <span className="flex gap-0.5" aria-hidden="true">{[0, 1, 2, 3, 4].map((n) => <Star key={n} size={13} className={n < 4 ? 'fill-accent-500 text-accent-500' : 'fill-accent-500/40 text-accent-500'} />)}</span>
                  <span className="mt-1 block text-xs font-semibold text-slate-500">rating</span>
                </span>
              </div>
            </div>
            <div className="min-w-0 p-6 sm:p-10 lg:p-12">
              <p className="eyebrow">{s2.title}</p>
              <h2 className="mt-3 font-display text-xl font-bold leading-snug text-brand-800 sm:text-[1.7rem]">{s2.kicker}</h2>
              <span className="mt-5 block h-1.5 w-20 rounded-full bg-gradient-to-r from-brand-700 to-accent-500" aria-hidden="true" />
              <p className="mt-5 leading-relaxed text-slate-600">{s2.text}</p>
              <Link to={s2.cta.to} className="btn-accent mt-8">{s2.cta.label} <ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3 · aesthetic: large interior with the words laid over it */}
      <section className="container-x py-6 sm:py-10">
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-[#07102b] text-white shadow-2xl sm:rounded-[2.5rem]">
          <div className="relative h-56 sm:h-72 md:absolute md:inset-0 md:-z-10 md:h-auto">
            <Img src={a.aesthetic.bg} alt="" className="h-full w-full object-cover" />
            <span className="absolute inset-0 bg-gradient-to-t from-[#07102b] to-transparent to-60% md:bg-[linear-gradient(180deg,rgb(7_16_43/0.75)_0%,rgb(7_16_43/0.25)_35%,rgb(7_16_43/0.92)_75%)]" aria-hidden="true" />
          </div>
          <div className="relative -mt-12 px-5 pb-7 sm:px-10 sm:pb-10 md:mt-0 md:pt-10 lg:p-12">
            <Reveal>
              <h2 className="max-w-xl font-display text-[2rem] font-extrabold leading-[1.1] sm:text-5xl">{words.slice(0, -1).join(' ')} <span className="hero-gold">{words.at(-1)}</span></h2>
            </Reveal>
            <ol className="mt-6 grid gap-6 md:mt-44 md:grid-cols-2 md:gap-4">
              {a.aesthetic.paras.map((p, i) => (
                <Reveal as="li" key={p} delay={i * 120} className="border-t border-white/15 pt-5 md:rounded-3xl md:border md:border-white/20 md:bg-white/10 md:p-7 md:backdrop-blur-md">
                  <span className="font-display text-3xl font-extrabold leading-none text-accent-400" aria-hidden="true">0{i + 1}</span>
                  <p className="mt-3 text-sm leading-relaxed text-white/90 sm:text-base">{p}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 4 · what makes us unique: one large tile and four small ones */}
      <section className="py-14 sm:py-24">
        <div className="container-x">
          <Reveal className="flex flex-col items-center text-center">
            <p className="eyebrow">Why Bethel</p>
            <h2 className="section-title mt-3">{a.unique.title}</h2>
            <span className="mt-4 h-1.5 w-20 rounded-full bg-gradient-to-r from-brand-700 to-accent-500" aria-hidden="true" />
          </Reveal>
          {(() => {
            const card = (u, i) => (
              <div className={`group relative flex h-full flex-col overflow-hidden rounded-3xl border p-6 shadow-lg transition hover:-translate-y-1 hover:shadow-xl ${i === 0 ? `border-transparent text-white md:justify-end md:p-9 ${NAVY}` : 'border-brand-100 bg-white text-brand-900'}`}>
                {i === 0 && <><span className="deco-grid pointer-events-none absolute inset-0 opacity-30" aria-hidden="true" /><span className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-accent-500/35 blur-3xl" aria-hidden="true" /></>}
                <span className={`absolute right-5 top-3 font-display text-5xl font-extrabold ${i === 0 ? 'text-white/10' : 'text-brand-100'}`} aria-hidden="true">{`0${i + 1}`}</span>
                <span className="hdr-grad relative grid h-14 w-14 place-items-center rounded-2xl shadow-lg transition group-hover:rotate-6"><img src={u.icon} alt="" aria-hidden="true" className="h-8 w-8 object-contain brightness-0 invert" /></span>
                {i === 0 && <span className="relative mt-6 flex gap-1" aria-hidden="true">{[0, 1, 2, 3, 4].map((n) => <Star key={n} size={20} className="fill-accent-400 text-accent-400" />)}</span>}
                <h3 className={`relative mt-5 font-display font-bold ${i === 0 ? 'text-2xl sm:text-3xl' : 'text-lg'}`}>{u.title}</h3>
                <p className={`relative mt-2 leading-relaxed ${i === 0 ? 'text-base text-white/85 sm:text-lg' : 'text-sm text-slate-600'}`}>{u.text}</p>
              </div>
            );
            return (
              <MobileMarquee className="mt-9 py-3" items={a.unique.items} duration={36} gap="gap-4 pr-4" itemClass="w-[16rem] [&>div]:h-full" renderItem={card}
                desktop={(
                  <ul className="mt-12 grid w-full grid-cols-2 gap-5 lg:grid-cols-4">
                    {a.unique.items.map((u, i) => <Reveal as="li" key={u.title} delay={i * 80} className={`min-w-0 [&>div]:h-full ${i === 0 ? 'col-span-2 lg:row-span-2' : ''}`}>{card(u, i)}</Reveal>)}
                  </ul>
                )} />
            );
          })()}
        </div>
      </section>

      {/* 5 · get in touch */}
      <section className="container-x pb-16 sm:pb-24">
        <Reveal className="relative isolate overflow-hidden rounded-[2rem] px-6 py-10 text-center text-white shadow-2xl sm:px-10 sm:py-14">
          <Img src={a.banner[2]} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
          <span className="absolute inset-0 -z-10 bg-[linear-gradient(120deg,rgb(11_26_61/0.94),rgb(22_48_122/0.85)_55%,rgb(232_105_44/0.8))]" aria-hidden="true" />
          <h2 className="font-display text-2xl font-bold sm:text-4xl">{a.title}</h2>
          <p className="mx-auto mt-3 max-w-xl text-white/90">{a.quote}</p>
          <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <Link to={s2.cta.to} className="btn justify-center bg-white text-brand-800 hover:bg-brand-50">{s2.cta.label} <ArrowUpRight size={16} aria-hidden="true" /></Link>
            <a href={`tel:${site.tel}`} className="btn justify-center border-2 border-white/80 text-white hover:bg-white/15"><Phone size={16} aria-hidden="true" />{site.phone}</a>
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn justify-center bg-[#25d366] text-white hover:bg-[#1ebe5b]"><MessageCircle size={16} aria-hidden="true" />WhatsApp</a>
          </div>
        </Reveal>
      </section>
    </>
  );
}
