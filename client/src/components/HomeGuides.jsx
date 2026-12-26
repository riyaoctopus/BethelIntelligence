import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Plus } from 'lucide-react';
import { useApi } from '../lib/api.js';
import Img from './Img.jsx';
import { WaveRule } from './Wave.jsx';

// A short glimpse of the Insights and FAQ pages for the home page.
export default function HomeGuides() {
  const { data: ins } = useApi('/api/insights');
  const { data: faq } = useApi('/api/faq');
  const [open, setOpen] = useState(0);
  const articles = (ins || []).slice(0, 3);
  const questions = (faq || []).flatMap((g) => g.items).filter((it) => /documents should I check|A khata and B khata|What is RERA|home loans\?|visit a property/i.test(it.q)).slice(0, 5);
  if (!articles.length && !questions.length) return null;

  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="container-x grid gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent-600">Learn before you buy</p>
          <h2 className="mt-3 font-display text-[1.65rem] font-bold leading-tight text-brand-800 sm:text-[2.1rem]">Insights &amp; FAQ</h2>
          <WaveRule className="mt-3" />
          <p className="mt-4 leading-relaxed text-slate-600">Plain-language guides and quick answers on khata, RERA, documents, home loans and more.</p>
          <ul className="mt-6 border-b border-slate-200">
            {articles.map((a) => (
              <li key={a.slug} className="border-t border-slate-200">
                <Link to={`/insights/${a.slug}`} className="group flex items-center gap-4 py-4">
                  <Img src={a.image} alt="" className="h-16 w-20 shrink-0 rounded-lg object-cover sm:h-20 sm:w-28" />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-3 text-xs text-slate-500"><b className="uppercase tracking-wide text-accent-600">{a.category}</b><span className="inline-flex items-center gap-1"><Clock size={12} aria-hidden="true" />{a.readMins} min read</span></span>
                    <span className="mt-1.5 block font-display text-base font-bold leading-snug text-brand-800 group-hover:text-accent-600">{a.title}</span>
                  </span>
                  <ArrowRight size={18} className="shrink-0 text-brand-300 transition group-hover:translate-x-1 group-hover:text-accent-500" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
          <Link to="/insights" className="mt-6 inline-flex items-center gap-2 border-b-2 border-accent-500 pb-1 text-sm font-bold text-brand-800 hover:text-accent-600">All guides <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>

        <div className="rounded-xl bg-surface p-5 sm:p-8">
          <h3 className="font-display text-xl font-bold text-brand-800">Quick answers</h3>
          <div className="mt-4 divide-y divide-slate-200">
            {questions.map((it, i) => (
              <div key={it.q}>
                <h4><button type="button" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} className="flex w-full items-center gap-3 py-4 text-left">
                  <span className="flex-1 text-sm font-bold text-brand-800 sm:text-base">{it.q}</span>
                  <Plus size={18} className={`shrink-0 text-accent-500 transition-transform duration-300 ${open === i ? 'rotate-45' : ''}`} aria-hidden="true" />
                </button></h4>
                <div className={`grid transition-[grid-template-rows] duration-300 ${open === i ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}><div className="overflow-hidden"><p className="pb-4 text-sm leading-relaxed text-slate-600">{it.a.length > 230 ? it.a.slice(0, it.a.lastIndexOf(' ', 230)) + '…' : it.a}</p></div></div>
              </div>
            ))}
          </div>
          <Link to="/faq" className="btn-accent mt-6">See all questions <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
      </div>
    </section>
  );
}
