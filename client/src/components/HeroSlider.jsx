import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Building2, Sparkles } from 'lucide-react';
import { useContent } from '../context/ContentContext.jsx';
import CountUp from './CountUp.jsx';
import ClothScene from './ClothScene.jsx';
import ClothBanner from './ClothBanner.jsx';
import Breeze from './Breeze.jsx';
import { WaveEdge } from './Wave.jsx';

const OFFERS = ['Plots', 'Villas', 'Apartments', 'New Launches', 'Home Loans', 'Construction', 'Interiors'];
// photographs that play behind the whole hero
const SCENES = [
  { src: '/uploads/2023/10/805e692de06d600492bbb078b76cd158-scaled.jpg', label: 'Apartments', to: '/new-launch-properties' },
  { src: '/uploads/2023/10/luxury-real-estate.jpg', label: 'Villas', to: '/property' },
  { src: '/uploads/2023/10/g1-1.jpg', label: 'Projects', to: '/our-projects' },
];
// the company's two banners, shown on the waving cloth
const BANNERS = [
  { src: '/uploads/2023/11/real-estate-banner-1920-x-750-px-1920-x-1080-px.png', alt: 'Bethel Associates, real estate. Book your plot.', dwell: 5500 },
  { src: '/uploads/2023/11/Banner-1920-x-750-px-1920-x-1080-px.png', alt: 'Bethel Associates. The simplest way to manage your real estate assets. Contact us.', dwell: 5500 },
];

// Home hero: the company's banners on a billowing flag, with photographs playing full-bleed behind.
export default function HeroSlider() {
  const { home } = useContent();
  const stats = home?.dream?.stats || [];
  const [i, setI] = useState(0);

  return (
    <section className="relative isolate flex overflow-hidden bg-brand-900 text-white lg:min-h-[max(38rem,calc(100dvh-5.7rem))]" aria-label="Featured banner">
      <ClothScene photos={SCENES} index={i} className="absolute inset-0 -z-20" />
      {/* shade behind the words only, so the photograph stays bright */}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(11_26_61/0.78),rgb(11_26_61/0.56)_60%,rgb(11_26_61/0.74))] lg:bg-[linear-gradient(90deg,rgb(11_26_61/0.94)_0%,rgb(11_26_61/0.82)_34%,rgb(11_26_61/0.25)_60%,transparent_78%),linear-gradient(0deg,rgb(11_26_61/0.6),transparent_38%)]" aria-hidden="true" />
      <Breeze className="absolute inset-0 -z-10" />

      <div className="container-x flex w-full flex-col justify-center pb-24 pt-10 sm:pb-28 sm:pt-14 lg:pb-24 lg:pt-16">
      <div className="flex flex-col gap-10 lg:flex-row lg:items-stretch lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-accent-400 sm:text-[0.8rem]">Real Estate · Since 2005</p>
          <p className="mt-2 font-display text-xl font-bold uppercase tracking-wide text-white sm:text-2xl">Bethel Associates</p>
          <h1 className="hero-title mt-4 leading-[1.04] [filter:drop-shadow(0_10px_22px_rgb(0_0_0/0.5))]">
            <span className="block text-[1.7rem] font-semibold text-white sm:text-[2.6rem] lg:text-[min(3.1rem,3.7vw,6.4vh)]">Open the door to your</span>
            <span className="mt-1 block"><span className="hero-gold text-[3.1rem] leading-[1.1] sm:text-[5rem] lg:text-[min(5.4rem,6.4vw,11vh)]">dream home</span></span>
            <span className="mt-3 flex items-center gap-3 text-[0.8rem] font-extrabold uppercase tracking-[0.2em] text-white/80 sm:text-[0.95rem]">
              <span className="h-[3px] w-10 shrink-0 rounded-full bg-gradient-to-r from-accent-500 to-transparent sm:w-14" aria-hidden="true" />Kammanahalli, Bengaluru
            </span>
          </h1>
          <p className="mt-5 max-w-[36rem] border-l-4 border-accent-500 py-0.5 pl-4 leading-relaxed text-white/90 sm:pl-5 sm:text-[1.05rem] lg:font-medium">
            Plots, houses, apartments and the latest new launches, with <b className="font-bold text-accent-400">home loans, construction and interiors</b> under one roof.
          </p>
          <ul className="mt-5 flex max-w-[36rem] flex-wrap gap-x-3 gap-y-1.5 text-[0.82rem] text-white/85" aria-label="What we offer">
            {OFFERS.map((t) => <li key={t} className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-accent-500" aria-hidden="true" />{t}</li>)}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/new-launch-properties" className="btn-accent hero-shine group"><Sparkles size={16} aria-hidden="true" /> New Launches <ArrowRight size={16} className="transition group-hover:translate-x-1" aria-hidden="true" /></Link>
            <Link to="/property" className="btn-outline"><Building2 size={16} aria-hidden="true" /> Properties</Link>
          </div>
          {stats.length > 0 && (
            <ul className="mt-6 flex max-w-[36rem] items-stretch divide-x divide-white/15 rounded-2xl border border-white/15 bg-white/[0.07] py-3 backdrop-blur-md">
              {stats.map((s) => (
                <li key={s.label} className="min-w-0 flex-1 px-3 sm:px-5">
                  <p className="font-display text-2xl font-extrabold leading-none text-accent-400 sm:text-3xl"><CountUp value={s.value} /></p>
                  <p className="mt-1.5 text-xs font-medium leading-tight text-white/80 sm:text-sm">{s.label}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* the waving banner: each time it changes, the photo behind moves on too */}
        <div className="mx-auto w-full max-w-xl lg:mx-0 lg:-mt-8 lg:w-[47%] lg:max-w-[calc((100dvh-10rem)*1.34)] lg:shrink-0 lg:self-start xl:w-[50%]">
          <Link to="/contact-us" aria-label="Contact Bethel Associates" className="block">
            <ClothBanner images={BANNERS} onImage={() => setI((n) => (n + 1) % SCENES.length)} />
          </Link>
        </div>
      </div>
      </div>
      <WaveEdge color="#ffffff" />
    </section>
  );
}
