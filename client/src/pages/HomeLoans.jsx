import { Link } from 'react-router-dom';
import { ArrowRight, Phone, Check } from 'lucide-react';
import { useContent } from '../context/ContentContext.jsx';
import PageBanner from '../components/PageBanner.jsx';
import Reveal from '../components/Reveal.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import Img from '../components/Img.jsx';
import Seo from '../components/Seo.jsx';
import ContactForm from '../components/ContactForm.jsx';
import EmiCalculator from '../components/EmiCalculator.jsx';

// /home-loans = home loan & finance service page
export default function HomeLoans() {
  const c = useContent();
  const p = c.servicesPage;
  const { loanHero: lh, buy } = p;
  return (
    <>
      <Seo title="Home Loans" description={lh.text} />
      <PageBanner title="Home Loans" subtitle={buy.subtitle} crumbs={[{ label: 'Services', to: '/clients' }, { label: 'Home Loans' }]} slides={p.slides} waveColor="#f6f8fc" />

      <section className="relative isolate overflow-hidden bg-surface py-16 sm:py-24">
        <span className="pointer-events-none absolute -left-24 top-10 -z-10 h-80 w-80 rounded-full bg-accent-500/10 blur-3xl" aria-hidden="true" />
        <div className="container-x grid items-center gap-12 lg:grid-cols-2">
          <Reveal variant="left" className="relative mx-auto aspect-[630/700] w-full max-w-lg lg:mx-0">
            <Img src={lh.images[0]} alt="Home loan" className="absolute left-[12.7%] top-[4%] h-[91%] w-[74.6%] rounded-[1.75rem] object-cover shadow-2xl ring-4 ring-white" />
            <Img src={lh.images[1]} alt="Home loan approval" className="absolute bottom-0 left-0 h-[44%] w-[47.6%] rounded-2xl border-4 border-white object-cover shadow-2xl" />
          </Reveal>
          <Reveal variant="right">
            <p className="eyebrow">{lh.kicker}</p>
            <h2 className="section-title mt-3">{lh.title}</h2>
            <span className="mt-4 flex gap-1.5" aria-hidden="true"><span className="h-1.5 w-14 rounded-full bg-accent-500" /><span className="h-1.5 w-6 rounded-full bg-brand-600" /></span>
            <p className="mt-5 leading-relaxed text-slate-600">{lh.text}</p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link to={lh.cta.to} className="btn-accent">{lh.cta.label} <ArrowRight size={16} aria-hidden="true" /></Link>
              <a href={`tel:${c.site.tel}`} className="group inline-flex items-center gap-3 font-display text-xl font-bold text-brand-700 hover:text-accent-600">
                <span className="grid h-12 w-12 place-items-center rounded-full hdr-grad text-white transition group-hover:rotate-12"><Phone size={20} aria-hidden="true" /></span>{lh.phone}
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="py-16">
        <div className="container-x">
          <SectionHeading eyebrow="Partner banks &amp; insurance" title={c.loans.title} />
          <div className="m-scroll mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {c.loans.items.map((l, i) => (
              <Reveal key={l.title} delay={(i % 3) * 90} className="card-lift group relative overflow-hidden rounded-3xl border border-brand-100 border-b-4 border-b-accent-500 bg-white p-6 shadow-lg">
                <span className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-accent-100 transition duration-500 group-hover:scale-150" aria-hidden="true" />
                <div className="relative flex items-center justify-between gap-3">
                  <h3 className="font-display text-xl font-bold text-brand-800">{l.title}</h3>
                  {l.logo && <Img src={l.logo} alt={`${l.title} logo`} className="h-10 w-auto max-w-[6rem] object-contain" />}
                </div>
                <p className="relative mt-3 text-sm leading-relaxed text-slate-600">{l.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="relative isolate overflow-hidden bg-[linear-gradient(160deg,#0b1a3d_0%,#16307a_100%)] py-16 text-white sm:py-24">
        <span className="deco-grid pointer-events-none absolute inset-0 -z-10 opacity-40" aria-hidden="true" />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_15%_85%,rgb(242_140_40/0.28),transparent_45%)]" aria-hidden="true" />
        <div className="container-x grid items-center gap-12 lg:grid-cols-2">
          <Reveal variant="left">
            <h2 className="font-display text-3xl font-bold sm:text-4xl">{buy.title}</h2>
            <h3 className="mt-3 font-sans text-lg font-medium text-accent-400">{buy.subtitle}</h3>
            {buy.lines.map((l) => <p key={l} className="mt-3 text-sm font-bold uppercase tracking-wide">{l}</p>)}
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {buy.list.map((t) => <li key={t} className="flex items-center gap-3"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full hdr-grad"><Check size={14} aria-hidden="true" /></span>{t}</li>)}
            </ul>
            <Link to={buy.cta.to} className="btn-accent mt-8">{buy.cta.label} <ArrowRight size={16} aria-hidden="true" /></Link>
          </Reveal>
          <Reveal variant="right" className="relative mx-auto aspect-[550/543] w-full max-w-lg lg:mr-0">
            <div className="absolute right-0 top-0 h-[85%] w-[85%] overflow-hidden rounded-[1.75rem] shadow-2xl ring-1 ring-white/20">
              <Img src={buy.bg} alt="Home loan" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-900/90 via-brand-900/30 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-right sm:p-7">
                <p className="ml-auto max-w-[16rem] font-display text-xl font-bold leading-snug sm:text-2xl">{buy.apply}</p>
                <Link to={buy.cta.to} className="btn-accent mt-4">{buy.cta.label}</Link>
              </div>
            </div>
            <Img src={buy.image} alt="Home loan approval" className="absolute bottom-[8%] left-0 h-[50%] w-[45%] rounded-2xl border-4 border-white object-cover object-left-top shadow-2xl" />
          </Reveal>
        </div>
      </section>

      <section className="relative overflow-hidden bg-[linear-gradient(180deg,#ffffff,#f6f8fc)] py-16 sm:py-20">
        <div className="container-x">
          <SectionHeading eyebrow="EMI calculator" title="Plan your home loan" text="Slide the amount, rate and tenure, or type your own values, to see your monthly EMI." />
          <Reveal className="mt-10"><EmiCalculator /></Reveal>
        </div>
      </section>

      <section className="py-16">
        <div className="container-x mx-auto max-w-3xl"><div className="hdr-grad rounded-[2.25rem] p-[2px] shadow-2xl shadow-brand-900/15 [&>form]:rounded-[2.2rem]"><ContactForm variant="loan" source="Home Loans page" /></div></div>
      </section>
    </>
  );
}
