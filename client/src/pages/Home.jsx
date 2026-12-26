import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Building2, Sparkles, Landmark, Phone, BatteryCharging, Hammer, Sofa, Paintbrush, Zap, Droplets, Ruler, Axe, Quote, Star, ShieldCheck, Home as HomeIcon, Trees, MapPin, Users } from 'lucide-react';
import { useContent } from '../context/ContentContext.jsx';
import { useApi } from '../lib/api.js';
import HeroSlider from '../components/HeroSlider.jsx';
import { FounderTeaser } from '../components/Founder.jsx';
import Reveal from '../components/Reveal.jsx';
import CountUp from '../components/CountUp.jsx';
import LoanBand from '../components/LoanBand.jsx';
import MobileMarquee from '../components/MobileMarquee.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import PolaroidPair from '../components/PolaroidPair.jsx';
import GableMosaic from '../components/GableMosaic.jsx';
import Img from '../components/Img.jsx';
import NewLaunchCard from '../components/NewLaunchCard.jsx';
import GableCard from '../components/GableCard.jsx';
import HomeGuides from '../components/HomeGuides.jsx';
import Seo from '../components/Seo.jsx';
import { WaveEdge, WaveRule } from '../components/Wave.jsx';

export const serviceIcons = { landmark: Landmark, battery: BatteryCharging, hammer: Hammer, sofa: Sofa, paintbrush: Paintbrush, zap: Zap, droplets: Droplets, ruler: Ruler, axe: Axe };

const SECTION = 'py-16 sm:py-20';
const CARD = 'rounded-xl border border-slate-200 bg-white transition duration-300 hover:border-brand-300 hover:shadow-lg hover:shadow-brand-900/5';

// One heading style for the whole page: small label, title, short wave.
function Head({ eyebrow, title, text, light = false, center = false, children }) {
  return (
    <div className={`flex flex-wrap items-end gap-x-10 gap-y-5 ${center ? 'justify-center text-center' : 'justify-between'}`}>
      <Reveal className="max-w-2xl">
        {eyebrow && <p className={`mb-3 text-xs font-bold uppercase tracking-[0.2em] ${light ? 'text-accent-400' : 'text-accent-600'}`}>{eyebrow}</p>}
        <h2 className={`font-display text-[1.65rem] font-bold leading-tight sm:text-[2.1rem] ${light ? 'text-white' : 'text-brand-800'}`}>{title}</h2>
        <WaveRule className={`mt-3 ${center ? 'mx-auto' : ''}`} />
        {text && <p className={`mt-4 leading-relaxed ${light ? 'text-white/80' : 'text-slate-600'}`}>{text}</p>}
      </Reveal>
      {children}
    </div>
  );
}

const More = ({ to, children }) => (
  <Link to={to} className="group inline-flex items-center gap-2 border-b-2 border-accent-500 pb-1 text-sm font-bold text-brand-800 transition hover:text-accent-600">
    {children} <ArrowRight size={16} className="transition group-hover:translate-x-1" aria-hidden="true" />
  </Link>
);

function QuickLinks() {
  const items = [
    { icon: Building2, title: 'Property', text: 'Plots, houses & apartments', to: '/property' },
    { icon: Sparkles, title: 'New Launch Properties', text: 'Latest launches across Bengaluru', to: '/new-launch-properties' },
    { icon: Landmark, title: 'Our Projects', text: 'Lodha, Godrej, Arvind & more', to: '/our-projects' },
    { icon: Phone, title: 'Contact Us', text: 'Get a free quote today', to: '/contact-us' },
  ];
  return (
    <nav className="container-x relative z-20 -mt-10" aria-label="Quick links">
      <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 shadow-xl shadow-brand-900/10 lg:grid-cols-4">
        {items.map(({ icon: Icon, title, text, to }) => (
          <li key={to}>
            <Link to={to} className="group flex h-full items-center gap-3 bg-white p-3.5 transition hover:bg-surface sm:p-5">
              <Icon size={24} strokeWidth={1.6} className="shrink-0 text-accent-500" aria-hidden="true" />
              <span className="min-w-0">
                <span className="block font-display text-[0.82rem] font-bold leading-tight text-brand-800 sm:text-base">{title}</span>
                <span className="mt-0.5 hidden text-xs text-slate-500 sm:block">{text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

// drawing-to-reality: the line drawing is built into the real view from the ground up, on a loop
function IntroArt({ src }) {
  const { site } = useContent();

  return (
    <Reveal variant="right" className="relative mx-auto w-full max-w-xl lg:ml-auto lg:mr-0 lg:self-stretch">
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <filter id="intro-drawing" colorInterpolationFilters="sRGB">
          <feColorMatrix type="saturate" values="0" />
          <feConvolveMatrix order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true" />
          <feColorMatrix values="1.7 0 0 0 0.07  1.8 0 0 0 0.14  1.9 0 0 0 0.34  0 0 0 0 1" />
        </filter>
      </svg>
      <div className="rounded-[1.25rem] bg-white p-2 shadow-2xl shadow-brand-900/30 sm:p-3 lg:flex lg:h-full lg:flex-col">
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-brand-900 lg:aspect-auto lg:min-h-72 lg:flex-1">
          <Img src={src} alt="Bethel Associates project" className="absolute inset-0 h-full w-full object-cover" />
          {/* the drawing lies over the photo until the build line passes */}
          <div className="build-drawing absolute inset-0" aria-hidden="true">
            <Img src={src} alt="" className="h-full w-full object-cover [filter:url(#intro-drawing)]" />
            <span className="absolute inset-0 bg-[linear-gradient(rgb(255_255_255/0.12)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.12)_1px,transparent_1px)] [background-size:28px_28px]" />
          </div>
          <span className="build-line pointer-events-none absolute inset-x-0 h-0.5 bg-accent-500 opacity-0 shadow-[0_0_18px_4px_rgb(242_140_40/0.75)]" aria-hidden="true" />
        </div>
        {/* title block, as on a drawing sheet */}
        <div className="mt-2 grid grid-cols-[auto_1fr_auto] items-stretch overflow-hidden rounded-xl border-2 border-brand-900/80 sm:mt-3">
          <span className="grid w-12 place-items-center bg-brand-900 text-accent-400"><Building2 size={21} aria-hidden="true" /></span>
          <span className="min-w-0 px-3 py-2 leading-tight"><span className="block font-display text-sm font-bold text-brand-800">{site.name}</span><span className="block text-[0.65rem] font-semibold uppercase tracking-wider text-slate-500">Estate agents since 2005</span></span>
          <span className="flex flex-col justify-center border-l-2 border-brand-900/80 px-3 text-right leading-tight"><span className="text-[0.6rem] font-semibold uppercase tracking-wider text-slate-500">From plan</span><span className="font-display text-xs font-bold text-accent-600">To home</span></span>
        </div>
      </div>
    </Reveal>
  );
}

function Intro({ d }) {
  // the agency's own points from the About page (the rating one is left to that page)
  const { about } = useContent();
  const points = about.unique.items.slice(1, 5);
  const icons = [MapPin, Users, ShieldCheck, Ruler];
  return (
    <section className={`relative isolate bg-white ${SECTION}`}>
      <div className="pointer-events-none absolute inset-0 -z-10 bg-cover bg-center opacity-60" style={{ backgroundImage: `url(${d.bg})` }} aria-hidden="true" />
      <div className="container-x grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <Head eyebrow={d.kicker} title={d.title} text={d.text} />
          <ul className="mt-6 grid gap-x-8 sm:grid-cols-2">
            {points.map((u, i) => {
              const Icon = icons[i];
              return (
                <Reveal as="li" key={u.title} delay={i * 80} className="border-t border-slate-200 py-4">
                  <h3 className="flex items-center gap-2.5 font-display text-base font-bold text-brand-800"><Icon size={19} strokeWidth={1.7} className="shrink-0 text-accent-500" aria-hidden="true" />{u.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{u.text}</p>
                </Reveal>
              );
            })}
          </ul>
          <Reveal className="mt-6 flex flex-wrap items-center gap-8">
            <Link to={d.cta.to} className="btn-accent">{d.cta.label} <ArrowRight size={16} aria-hidden="true" /></Link>
            <p className="flex items-center gap-3">
              <span className="font-display text-4xl font-bold text-brand-700"><CountUp value="18+" /></span>
              <span className="max-w-[6rem] text-sm leading-tight text-slate-600">{d.badge}</span>
            </p>
          </Reveal>
        </div>
        <IntroArt src={d.images[0]} />
      </div>
    </section>
  );
}

function Who({ d }) {
  return (
    <section className={`bg-surface ${SECTION}`}>
      <div className="container-x grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <Reveal variant="left" className="relative mx-auto aspect-square w-full max-w-lg [container-type:inline-size] max-lg:order-last lg:mx-0">
          <svg width="0" height="0" className="absolute" aria-hidden="true">
            <clipPath id="who-notch" clipPathUnits="objectBoundingBox">
              <path transform="scale(0.0015625 0.001)" d="M48 0H592Q640 0 640 48V488Q640 536 592 536H404Q356 536 356 584V952Q356 1000 308 1000H48Q0 1000 0 952V48Q0 0 48 0Z" />
            </clipPath>
          </svg>
          {/* tall photo with a corner cut out */}
          <div className="group absolute left-0 top-0 h-full w-[64%] overflow-hidden [clip-path:url(#who-notch)]">
            <Img src={d.images[0]} alt="Bethel Associates tower" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
          </div>
          {/* second photo sits in the cut-out */}
          <div className="group absolute bottom-0 right-0 h-[44%] w-[62%] overflow-hidden rounded-[4.8cqw] shadow-2xl shadow-brand-900/25">
            <Img src={d.images[1]} alt="Bethel Associates building" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
          </div>
          <div className="absolute right-0 top-[12%] flex h-[41.6%] w-[33.6%] flex-col justify-end rounded-[4.8cqw] bg-gradient-to-br from-brand-900 to-brand-600 p-[4cqw] text-white shadow-xl shadow-brand-900/30">
            <span className="font-display text-[11cqw] font-extrabold leading-none text-accent-400"><CountUp value={d.badge.value} /></span>
            <span className="mt-[2cqw] text-[max(0.75rem,3.6cqw)] font-semibold leading-tight">{d.badge.label}</span>
          </div>
          <span className="absolute right-0 top-0 h-[9%] w-[33.6%] bg-[radial-gradient(#2b4c9b_1.6px,transparent_1.6px)] [background-size:12px_12px] opacity-40" aria-hidden="true" />
        </Reveal>
        <div>
          <Head eyebrow={d.kicker} title={d.title} text={d.text} />
          <ul className="mt-6 grid grid-cols-2 gap-x-6">
            {d.list.map((t) => (
              <li key={t} className="flex items-center gap-2.5 border-b border-slate-200 py-3 text-sm font-semibold text-brand-800 sm:text-base">
                <Check size={16} className="shrink-0 text-accent-500" aria-hidden="true" />{t}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap items-center gap-8">
            <Link to={d.cta.to} className="btn-brand">{d.cta.label} <ArrowRight size={16} aria-hidden="true" /></Link>
            <p className="text-sm text-slate-600"><b className="mr-2 font-display text-2xl text-brand-700"><CountUp value={d.badge.value} /></b>{d.badge.label}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Dream({ d }) {
  return (
    <>
      <section className={`bg-white ${SECTION}`}>
        <div className="container-x grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <div>
            <Head eyebrow="Bethel Associates" title={d.title} />
            <Reveal>
              <p className="mt-5 text-sm font-bold uppercase leading-relaxed tracking-wide text-brand-700">{d.subtitle}</p>
              {d.paras.map((p) => <p key={p} className="mt-4 leading-relaxed text-slate-600">{p}</p>)}
              <div className="mt-8"><More to={d.cta.to}>{d.cta.label}</More></div>
            </Reveal>
          </div>
          <div className="self-center py-4">
            <PolaroidPair d={d} />
          </div>
        </div>
      </section>
      <section className="relative bg-brand-900 py-14 text-white sm:py-20" aria-label="Our numbers">
        <WaveEdge side="top" color="#ffffff" />
        <ul className="container-x grid grid-cols-3 divide-x divide-white/15 text-center">
          {d.stats.map((s) => (
            <li key={s.label} className="px-2">
              <span className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-lg bg-white sm:h-14 sm:w-14"><img src={s.icon} alt="" aria-hidden="true" className="h-8 w-8 object-contain sm:h-9 sm:w-9" /></span>
              <p className="font-display text-3xl font-bold sm:text-5xl"><CountUp value={s.value} /></p>
              <p className="mt-2 text-[0.65rem] font-semibold uppercase leading-tight tracking-wider text-accent-400 sm:text-xs">{s.label}</p>
            </li>
          ))}
        </ul>
        <WaveEdge color="#f6f8fc" />
      </section>
    </>
  );
}

function AboutBethel({ a }) {
  // the second paragraph ends with the list of categories the agency serves: show that as its own list
  const listText = (a.paras[1].split('categories:')[1] || '').replace(/\.$/, '');
  const categories = listText.split(',').map((t) => t.trim()).filter(Boolean);
  const story = a.paras[1].split('categories:')[0].replace(/\s*It is known to provide top service in the following\s*$/i, '').trim();
  return (
    <section className={`bg-surface ${SECTION}`}>
      <div className="container-x grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <div>
          <Head eyebrow="Our story" title={a.title} />
          <Reveal>
            <p className="mt-5 leading-relaxed text-slate-700">{a.paras[0]}</p>
            <p className="mt-4 leading-relaxed text-slate-600">{story}</p>
            <div className="mt-8"><More to="/about-us">Know more about us</More></div>
          </Reveal>
        </div>
        <Reveal className="self-center">
          <div className="mb-8 grid grid-cols-2 gap-3 sm:gap-4">
            <Img src={a.images[0]} alt="NRI layout plots" className="aspect-[4/3] w-full rounded-xl object-cover" />
            <Img src={a.images[1]} alt="Find your dream house" className="aspect-[4/3] w-full rounded-xl object-cover" />
          </div>
          <blockquote className="border-l-4 border-accent-500 pl-6 font-display text-xl leading-snug text-brand-800 sm:text-2xl">{a.quote}</blockquote>
          {categories.length > 1 && (
            <>
              <p className="mt-10 text-xs font-bold uppercase tracking-[0.2em] text-accent-600">Categories we serve</p>
              <ul className="mt-3 grid grid-cols-2 gap-x-6">
                {categories.map((t) => <li key={t} className="border-b border-slate-200 py-2.5 text-sm font-semibold text-brand-800">{t}</li>)}
              </ul>
            </>
          )}
        </Reveal>
      </div>
    </section>
  );
}

function BestPlace({ d }) {
  return (
    <section className={`bg-white ${SECTION}`}>
      <div className="container-x">
        <Head eyebrow="Properties" title={d.title}><More to={d.cta.to}>{d.cta.label}</More></Head>
        <div className="m-scroll mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {d.cards.map((c, i) => <GableCard key={c.title} index={i} to={c.to} image={c.image} title={c.title} text={c.text} cta="Read more" />)}
        </div>
      </div>
    </section>
  );
}

function NewLaunches() {
  const { data } = useApi('/api/new-launches');
  const all = data || [];
  const list = all.filter((p) => p.featured).slice(0, 3);
  if (!list.length) return null;
  const types = [['apartment', 'Apartments', Building2], ['villa', 'Villas', HomeIcon], ['plot', 'Plots', Trees]].map(([v, l, I]) => ({ v, l, I, n: all.filter((p) => p.category === v).length })).filter((t) => t.n);
  return (
    <section className={`bg-surface ${SECTION}`}>
      <div className="container-x">
        <Head eyebrow="Just launched" title="New Launch Properties" text="Explore the latest apartments, villas and plots launching across Bengaluru.">
          <div className="no-scrollbar flex max-w-full gap-2 overflow-x-auto">
            {types.map(({ v, l, I, n }) => (
              <Link key={v} to={`/new-launch-properties?category=${v}`} className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-brand-800 transition hover:border-accent-400 hover:text-accent-600">
                <I size={15} className="text-accent-500" aria-hidden="true" />{l}<span className="text-xs text-slate-500">{n}</span>
              </Link>
            ))}
          </div>
        </Head>
        <div className="m-scroll mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p, i) => <NewLaunchCard key={p.id} property={p} index={i} />)}
        </div>
        <div className="mt-10 text-center"><More to="/new-launch-properties">Browse all {all.length} new launches</More></div>
      </div>
    </section>
  );
}

function RealService({ d }) {
  return (
    <section className={`bg-white ${SECTION}`}>
      <div className="container-x">
        <Head eyebrow="Our projects" title={d.title}><More to={d.cta.to}>{d.cta.label}</More></Head>
        <div className="m-scroll mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {d.cards.map((c, i) => <GableCard key={c.slug} index={i} to={`/${c.slug}`} image={c.image} title={c.title} place={c.text.replace(/\.$/, '')} cta="Read more" />)}
        </div>
      </div>
    </section>
  );
}

function UnderOneRoof({ d }) {
  const stage = useRef(null);
  useEffect(() => {
    const el = stage.current;
    if (!el) return undefined;
    if (!('IntersectionObserver' in window)) { el.classList.add('is-open'); return undefined; }
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { el.classList.add('is-open'); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <section className="overflow-hidden py-16 sm:py-20">
      <div ref={stage} className="door-stage container-x grid grid-cols-2 items-center gap-x-4 gap-y-8 lg:grid-cols-[1fr_1.35fr_1fr] lg:gap-8">
        {/* left door */}
        <div className="door-leaf door-l sun-frame relative z-10 rounded-2xl"><span className="sun-halo" aria-hidden="true" />
          <Img src={d.imageLeft} alt="Interior design" className="relative aspect-[3/4] w-full rounded-2xl object-cover shadow-xl shadow-brand-900/25" />
          <span className="door-handle absolute right-2.5 top-1/2 h-14 w-1.5 -translate-y-1/2 rounded-full bg-accent-400 shadow" aria-hidden="true" />
        </div>

        {/* content, revealed as the doors part */}
        <div className="door-content col-span-2 order-first text-center lg:order-none lg:col-span-1">
          <p className="eyebrow justify-center">Professional Service</p>
          <h2 className="section-title mt-3">{d.title}</h2>
          <h3 className="mt-5 font-display text-2xl font-bold text-brand-800">{d.subtitle}</h3>
          <p className="mt-4 leading-relaxed text-slate-600">{d.text}</p>
          <Link to="/clients" className="btn-accent mt-8">{d.cta.label} <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>

        {/* right door */}
        <div className="door-leaf door-r sun-frame relative z-10 rounded-2xl"><span className="sun-halo" aria-hidden="true" />
          <Img src={d.image} alt="Interior design" className="relative aspect-[3/4] w-full rounded-2xl object-cover shadow-xl shadow-brand-900/25" />
          <span className="door-handle absolute left-2.5 top-1/2 h-14 w-1.5 -translate-y-1/2 rounded-full bg-accent-400 shadow" aria-hidden="true" />
          <span className="absolute left-0 top-0 h-12 w-12 rounded-tl-2xl bg-brand-600 [clip-path:polygon(0_0,100%_0,0_100%)] max-sm:hidden" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}

function Services({ main, loans, services, details = [], title, loanLine }) {
  const mainTitles = main.map((m) => m.title);
  const more = services.filter((s) => !mainTitles.includes(s.title));
  return (
    <section className="relative overflow-hidden bg-surface py-20 sm:py-24">
      <span className="pointer-events-none absolute -left-24 top-24 h-72 w-72 rounded-full bg-brand-100/60 blur-3xl" aria-hidden="true" />
      <span className="pointer-events-none absolute -right-24 bottom-24 h-72 w-72 rounded-full bg-accent-500/10 blur-3xl" aria-hidden="true" />
      <div className="container-x relative">
        <SectionHeading eyebrow="What we do" title={title} text="Our main services, each with its own page. Pick one to see the details." />

        {/* main services: side-by-side panels, the hovered one widens */}
        {(() => {
          const card = (m, i) => {
            const Icon = serviceIcons[m.icon] || Building2;
            return (
              <Link to={m.to} className="group relative block min-h-[12rem] overflow-hidden rounded-3xl shadow-xl shadow-brand-900/20 max-md:h-full lg:h-full lg:min-h-0">
                <Img src={m.image} alt={m.title} className="absolute inset-0 h-full w-full object-cover transition duration-1000 group-hover:scale-105" />
                <span className="absolute inset-0 bg-gradient-to-r from-brand-900/95 via-brand-900/80 to-brand-900/55 lg:bg-gradient-to-t lg:from-brand-900/95 lg:via-brand-900/45 lg:to-brand-900/5" aria-hidden="true" />
                <span className="absolute inset-x-0 bottom-0 h-1.5 origin-left scale-x-50 bg-accent-500 transition duration-500 group-hover:scale-x-100 max-lg:inset-y-0 max-lg:left-0 max-lg:h-auto max-lg:w-1.5" aria-hidden="true" />
                <span className="relative flex h-full flex-col p-5 text-white sm:px-8 sm:py-6 lg:justify-end lg:p-6">
                  <span className="flex items-center gap-4 lg:flex-col lg:items-start lg:gap-3">
                    <span className="font-display text-3xl font-extrabold text-white/30 transition group-hover:text-accent-400 lg:absolute lg:left-6 lg:top-5">{String(i + 1).padStart(2, '0')}</span>
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white text-brand-700 shadow-lg transition duration-500 group-hover:rotate-6 group-hover:bg-accent-500 group-hover:text-white"><Icon size={22} aria-hidden="true" /></span>
                    <span className="flex-1 font-display text-xl font-bold sm:text-2xl lg:flex-none lg:text-xl">{m.title}</span>
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/40 transition duration-500 group-hover:rotate-[-45deg] group-hover:border-accent-500 group-hover:bg-accent-500 lg:absolute lg:right-5 lg:top-5"><ArrowRight size={18} aria-hidden="true" /></span>
                  </span>
                  <span className="svc-detail mt-5 block max-w-xl lg:mt-3">
                    <span className="line-clamp-3 block text-sm leading-relaxed text-white/90 sm:text-base lg:text-sm">{m.text}</span>
                    <span className="mt-4 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-accent-400">View details <ArrowRight size={14} className="transition group-hover:translate-x-1.5" aria-hidden="true" /></span>
                  </span>
                </span>
              </Link>
            );
          };
          return (
            <MobileMarquee manual className="mt-10" items={main} duration={34} gap="gap-4 pr-4" itemClass="w-[17.5rem]" renderItem={card}
              desktop={(
                <ul className="svc-row mt-12 w-full space-y-4 lg:space-y-0">
                  {main.map((m, i) => <Reveal as="li" key={m.slug} delay={i * 90}>{card(m, i)}</Reveal>)}
                </ul>
              )} />
          );
        })()}

        {/* home loans & partners */}
        <Reveal className="mt-8"><LoanBand loans={loans} loanLine={loanLine} /></Reveal>

        {/* more services */}
        <Reveal className="mt-16 text-center">
          <p className="eyebrow justify-center after:h-0.5 after:w-8 after:bg-accent-500">More services</p>
          <h3 className="mt-3 font-display text-2xl font-bold text-brand-800 sm:text-3xl">Everything else we offer</h3>
        </Reveal>
        {(() => {
          const card = (s) => {
            const Icon = serviceIcons[s.icon] || Building2;
            const img = details.find((d) => d.title === s.title)?.images?.[0];
            return (
              <Link to="/clients" className="card-lift group relative flex h-full flex-col overflow-hidden rounded-3xl border border-brand-100 bg-white shadow-lg">
                <span className="relative block aspect-[16/9] overflow-hidden bg-brand-50">
                  {img && <Img src={img} alt={s.title} className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />}
                  <span className="absolute inset-0 bg-gradient-to-t from-brand-900/70 via-brand-900/10 to-transparent" aria-hidden="true" />
                  <span className="absolute bottom-3 left-4 grid h-12 w-12 place-items-center rounded-2xl bg-accent-500 text-white shadow-lg transition duration-500 group-hover:rotate-6"><Icon size={22} aria-hidden="true" /></span>
                </span>
                <span className="flex flex-1 flex-col p-6">
                  <span className="font-display text-xl font-bold text-brand-800 transition group-hover:text-accent-600">{s.title}</span>
                  <span className="mt-2 block h-0.5 w-10 rounded bg-accent-500 transition-all duration-500 group-hover:w-20" aria-hidden="true" />
                  <span className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600">{s.text}</span>
                  <span className="mt-auto inline-flex items-center gap-2 pt-4 text-sm font-bold uppercase tracking-wide text-brand-600 transition group-hover:text-accent-600">Know more <ArrowRight size={15} className="transition group-hover:translate-x-1.5" aria-hidden="true" /></span>
                </span>
              </Link>
            );
          };
          return (
            <MobileMarquee manual className="mt-8 py-3" items={more} duration={40} gap="gap-4 pr-4" itemClass="w-[16.5rem]" renderItem={card}
              desktop={(
                <ul className="mt-10 flex w-full flex-wrap justify-center gap-5">
                  {more.map((s, i) => <Reveal as="li" key={s.title} delay={(i % 3) * 90} className="w-full sm:w-[calc(50%-0.625rem)] lg:w-[calc(33.333%-0.84rem)]">{card(s)}</Reveal>)}
                </ul>
              )} />
          );
        })()}
        <Reveal className="mt-10 text-center"><Link to="/clients" className="btn-outline-dark">View all services <ArrowRight size={16} aria-hidden="true" /></Link></Reveal>
      </div>
    </section>
  );
}

export function UpsMarquee({ d, bare = false }) {
  const row = [...d.images, ...d.images];
  return (
    <section className={`overflow-hidden bg-surface ${bare ? "py-8" : "py-16"}`}>
      {!bare && <div className="container-x flex flex-wrap items-end justify-between gap-4">
        <SectionHeading center={false} title={d.title} />
        <Reveal><Link to={d.cta.to} className="btn-outline-dark">{d.cta.label} <ArrowRight size={16} aria-hidden="true" /></Link></Reveal>
      </div>}
      <div className={`${bare ? "" : "mt-10 "}[mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]`}>
        <ul className="flex w-max animate-marquee gap-6 hover:[animation-play-state:paused]">
          {row.map((src, i) => (
            <li key={`${src}-${i}`} aria-hidden={i >= d.images.length} className="grid h-40 w-56 shrink-0 place-items-center overflow-hidden rounded-2xl border border-brand-100 bg-white p-3 shadow-md">
              <Img src={src} alt="" className="max-h-full max-w-full object-contain" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Testimonials({ d, say }) {
  const items = say.items;
  const reviews = d.google;
  const row = [...reviews, ...reviews];
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || items.length < 2) return undefined;
    const t = setInterval(() => setI((n) => (n + 1) % items.length), 7000);
    return () => clearInterval(t);
  }, [paused, items.length]);

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700 py-20 text-white sm:py-24">
      <span className="pointer-events-none absolute -left-20 top-10 h-72 w-72 rounded-full bg-accent-500/15 blur-3xl" aria-hidden="true" />
      <span className="pointer-events-none absolute -right-24 bottom-24 h-80 w-80 rounded-full border-[36px] border-white/5" aria-hidden="true" />
      <span className="pointer-events-none absolute right-10 top-16 hidden h-28 w-28 bg-[radial-gradient(#fff_1.6px,transparent_1.6px)] [background-size:14px_14px] opacity-20 lg:block" aria-hidden="true" />

      <div className="container-x relative">
        <Reveal className="text-center">
          <p className="inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-accent-400"><span className="h-0.5 w-8 bg-accent-500" />{d.subtitle}<span className="h-0.5 w-8 bg-accent-500" /></p>
          <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">{say.title}</h2>
          <span className="mx-auto mt-4 block h-1 w-16 rounded bg-accent-500" aria-hidden="true" />
        </Reveal>

        <div className="mt-14 grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <Reveal variant="left" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
            <div className="relative rounded-3xl border border-white/15 bg-white/10 p-6 shadow-2xl backdrop-blur-md sm:p-10">
              <span className="absolute -top-6 left-8 grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-accent-500 to-accent-600 shadow-lg shadow-accent-500/40"><Quote size={22} aria-hidden="true" /></span>
              <div className="grid pt-3">
                {items.map((t, k) => (
                  <figure key={t.name} aria-hidden={k !== i} className={`[grid-area:1/1] transition duration-700 ${k === i ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-5 opacity-0'}`}>
                    <blockquote className="text-base leading-relaxed text-white/90 sm:text-lg">{t.text}</blockquote>
                    <figcaption className="mt-6 flex items-center gap-4">
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gradient-to-br from-accent-400 to-accent-600 font-display text-lg font-bold shadow-lg">{t.name.trim().charAt(0)}</span>
                      <span>
                        <span className="block font-display text-lg font-bold">{t.name}</span>
                        <span className="mt-1 flex text-accent-400" aria-label="5 out of 5">{[0, 1, 2, 3, 4].map((s) => <Star key={s} size={15} fill="currentColor" aria-hidden="true" />)}</span>
                      </span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
            <div className="mt-6 flex items-center gap-3 pl-2">
              {items.map((t, k) => (
                <button key={t.name} type="button" onClick={() => setI(k)} aria-label={`Show review by ${t.name}`} aria-current={k === i} className={`h-2.5 rounded-full transition-all duration-500 ${k === i ? 'w-10 bg-accent-500' : 'w-2.5 bg-white/30 hover:bg-white/60'}`} />
              ))}
              <span className="ml-2 font-display text-sm font-bold text-white/60">{String(i + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}</span>
            </div>
          </Reveal>

          <Reveal variant="right" className="relative mx-auto w-full max-w-sm lg:mr-0">
            <span className="absolute -bottom-4 -right-4 h-full w-full rounded-3xl border-2 border-accent-500/70" aria-hidden="true" />
            <Img src={say.image} alt="Bethel Associates apartments" className="relative aspect-[4/5] w-full rounded-3xl object-cover shadow-2xl shadow-black/40" />
            <div className="absolute -left-4 bottom-8 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-brand-800 shadow-xl sm:-left-8">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent-500 text-white"><Star size={20} fill="currentColor" aria-hidden="true" /></span>
              <span><span className="flex text-accent-500">{[0, 1, 2, 3, 4].map((s) => <Star key={s} size={13} fill="currentColor" aria-hidden="true" />)}</span><span className="block text-xs font-bold">5-star client reviews</span></span>
            </div>
          </Reveal>
        </div>
      </div>

      {/* Google reviews */}
      <div className="relative mt-16 [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]">
        <ul className="flex w-max animate-marquee items-stretch gap-5 [animation-duration:70s] hover:[animation-play-state:paused]">
          {row.map((r, k) => (
            <li key={`${r.name}-${k}`} aria-hidden={k >= reviews.length} className="relative flex w-72 shrink-0 flex-col rounded-2xl bg-white p-5 text-slate-700 shadow-xl sm:w-80">
              <Quote size={34} className="absolute right-4 top-4 text-brand-100" aria-hidden="true" />
              <div className="flex items-center gap-3">
                <Img src={r.avatar} alt="" className="h-11 w-11 rounded-full object-cover ring-2 ring-accent-500/60" />
                <div className="min-w-0"><p className="truncate text-sm font-bold text-brand-800">{r.name}</p><p className="text-xs text-slate-500">{r.date}</p></div>
              </div>
              <span className="mt-3 flex text-accent-500">{[0, 1, 2, 3, 4].map((s) => <Star key={s} size={14} fill="currentColor" aria-hidden="true" />)}</span>
              <p className={`mt-3 text-sm leading-relaxed ${r.text ? "line-clamp-5" : "italic text-slate-400"}`}>{r.text || "Rated 5 stars on Google"}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function ClientsSay({ d }) {
  return (
    <div className="container-x mt-4">
      <Reveal><h3 className="text-center font-display text-2xl font-bold text-brand-800">{d.title}</h3></Reveal>
      <ul className="m-scroll mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {d.items.map((t, i) => (
          <Reveal as="li" key={t.name} delay={i * 90} className="card-lift relative rounded-2xl bg-brand-600 p-6 text-white shadow-xl">
            <Quote size={36} className="text-accent-400/80" aria-hidden="true" />
            <span className="mt-1 flex text-accent-400" aria-label="5 out of 5">{[0, 1, 2, 3, 4].map((k) => <Star key={k} size={14} fill="currentColor" aria-hidden="true" />)}</span>
            <p className="mt-3 text-xs font-bold uppercase tracking-widest text-accent-400">{t.label}</p>
            {t.text && <p className="mt-3 text-sm leading-relaxed text-white/90">{t.text}</p>}
            <p className="mt-4 font-display text-lg font-bold">{t.name}</p>
            <p className="text-xs text-white/70">{t.role}</p>
          </Reveal>
        ))}
      </ul>
    </div>
  );
}

export default function Home() {
  const c = useContent();
  const h = c.home;
  return (
    <>
      <Seo />
      <HeroSlider />
      <QuickLinks />
      <Intro d={h.intro} />
      <Who d={h.who} />
      <Dream d={h.dream} />
      <AboutBethel a={c.about} />
      {c.about.founder && <FounderTeaser founder={c.about.founder} />}
      <BestPlace d={h.bestPlace} />
      <NewLaunches />
      <RealService d={h.realService} />
      <UnderOneRoof d={h.underOneRoof} />
      <Services main={c.mainServices || []} loans={c.loans} services={c.services} details={c.servicesPage.details} title={h.servicesTitle} loanLine={c.servicesPage.buy.lines[0]} />
      <UpsMarquee d={c.upsPreview} />
      <section className="py-20">
        <div className="container-x">
          <SectionHeading eyebrow="Our work" title="Gallery" />
          <div className="mt-10"><GableMosaic images={h.gallery} alt="Bethel Associates gallery" /></div>
        </div>
      </section>
      <HomeGuides />
      <Testimonials d={c.testimonials} say={h.clientsSay} />
    </>
  );
}
