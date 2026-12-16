import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Clock, Plus, HelpCircle, BookOpen } from 'lucide-react';
import { useApi } from '../lib/api.js';
import Reveal from './Reveal.jsx';
import SectionHeading from './SectionHeading.jsx';
import Img from './Img.jsx';

// A short glimpse of the Insights and FAQ pages for the home page.
export default function HomeGuides() {
  const { data: ins } = useApi('/api/insights');
  const { data: faq } = useApi('/api/faq');
  const [open, setOpen] = useState(0);
  const articles = (ins || []).slice(0, 3);
  const questions = (faq || []).flatMap((g) => g.items).filter((it) => /documents should I check|A khata and B khata|What is RERA|home loans\?|visit a property/i.test(it.q)).slice(0, 5);
  if (!articles.length && !questions.length) return null;

  return (
    <section className="relative isolate overflow-hidden bg-white py-20 sm:py-24">
      <span className="pointer-events-none absolute -left-24 top-10 -z-10 h-80 w-80 rounded-full bg-accent-500/10 blur-3xl" aria-hidden="true" />
      <span className="pointer-events-none absolute -right-24 bottom-0 -z-10 h-96 w-96 rounded-full bg-brand-500/10 blur-3xl" aria-hidden="true" />
      <div className="container-x">
        <SectionHeading eyebrow="Learn before you buy" title="Insights & FAQ" text="Plain-language guides and quick answers on khata, RERA, documents, home loans and more." />
        <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <div>
            <div className="mb-5 flex items-center justify-between gap-3">
              <h3 className="inline-flex items-center gap-3 font-display text-xl font-bold text-brand-800"><span className="hdr-grad grid h-10 w-10 place-items-center rounded-2xl text-white shadow-md"><BookOpen size={18} aria-hidden="true" /></span>Latest guides</h3>
              <Link to="/insights" className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-600 hover:text-accent-600">All guides <ArrowRight size={15} aria-hidden="true" /></Link>
            </div>
            <ul className="space-y-4">
              {articles.map((a, i) => (
                <Reveal as="li" key={a.slug} delay={i * 80}>
                  <article className="group relative flex gap-4 rounded-[1.5rem] border border-brand-100 bg-white p-3 shadow-lg shadow-brand-900/5 transition duration-300 hover:-translate-y-1 hover:shadow-xl sm:gap-5 sm:p-4">
                    <div className="relative aspect-[4/3] w-28 shrink-0 overflow-hidden rounded-2xl bg-brand-50 sm:w-40"><Img src={a.image} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" /></div>
                    <div className="flex min-w-0 flex-1 flex-col justify-center">
                      <span className="flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-wide text-accent-600">{a.category}<span className="inline-flex items-center gap-1 font-semibold normal-case tracking-normal text-slate-500"><Clock size={12} aria-hidden="true" />{a.readMins} min</span></span>
                      <h4 className="mt-1.5 font-display text-base font-bold leading-snug text-brand-800 sm:text-lg"><Link to={`/insights/${a.slug}`} className="after:absolute after:inset-0">{a.title}</Link></h4>
                      <span className="mt-2 hidden items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-brand-600 transition group-hover:text-accent-600 sm:inline-flex">Read guide <ArrowUpRight size={14} aria-hidden="true" /></span>
                    </div>
                  </article>
                </Reveal>
              ))}
            </ul>
          </div>

          <Reveal className="relative isolate overflow-hidden rounded-[2rem] bg-[linear-gradient(160deg,#0b1a3d_0%,#16307a_100%)] p-5 text-white shadow-2xl shadow-brand-900/25 sm:p-8">
            <span className="deco-grid pointer-events-none absolute inset-0 -z-10 opacity-40" aria-hidden="true" />
            <span className="pointer-events-none absolute -right-12 -top-12 -z-10 h-48 w-48 rounded-full bg-accent-500/30 blur-3xl" aria-hidden="true" />
            <h3 className="inline-flex items-center gap-3 font-display text-xl font-bold"><span className="hdr-grad grid h-10 w-10 place-items-center rounded-2xl text-white shadow-md"><HelpCircle size={18} aria-hidden="true" /></span>Quick answers</h3>
            <div className="mt-5 space-y-3">
              {questions.map((it, i) => (
                <div key={it.q} className={`overflow-hidden rounded-2xl border transition ${open === i ? 'border-accent-400/60 bg-white/15' : 'border-white/15 bg-white/5 hover:bg-white/10'}`}>
                  <h4><button type="button" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} className="flex w-full items-center gap-3 p-4 text-left">
                    <span className="flex-1 text-sm font-bold sm:text-base">{it.q}</span>
                    <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full transition duration-300 ${open === i ? 'rotate-45 bg-accent-500' : 'bg-white/15'}`}><Plus size={15} aria-hidden="true" /></span>
                  </button></h4>
                  <div className={`grid transition-[grid-template-rows] duration-300 ${open === i ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}><div className="overflow-hidden"><p className="px-4 pb-4 text-sm leading-relaxed text-white/80">{it.a.length > 230 ? it.a.slice(0, it.a.lastIndexOf(' ', 230)) + '…' : it.a}</p></div></div>
                </div>
              ))}
            </div>
            <Link to="/faq" className="btn-accent mt-6">See all questions <ArrowRight size={16} aria-hidden="true" /></Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
