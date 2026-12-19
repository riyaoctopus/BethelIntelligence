import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Clock, BookOpen } from 'lucide-react';
import { useApi } from '../lib/api.js';
import PageBanner from '../components/PageBanner.jsx';
import Reveal from '../components/Reveal.jsx';
import Img from '../components/Img.jsx';
import Seo from '../components/Seo.jsx';
import SearchBox from '../components/SearchBox.jsx';

export function ArticleCard({ a, index = 0 }) {
  return (
    <Reveal delay={index * 70} as="article" className="group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-brand-100 bg-white shadow-xl shadow-brand-900/5 transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl">
      <div className="relative aspect-[16/10] overflow-hidden bg-brand-50">
        <Img src={a.image} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
        <span className="absolute inset-0 bg-gradient-to-t from-brand-900/50 to-transparent" aria-hidden="true" />
        <span className="hdr-grad absolute left-4 top-4 rounded-full px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide text-white shadow-lg">{a.category}</span>
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500"><Clock size={13} aria-hidden="true" />{a.readMins} min read</span>
        <h3 className="mt-2 font-display text-lg font-bold leading-snug text-brand-800 sm:text-xl"><Link to={`/insights/${a.slug}`} className="after:absolute after:inset-0 after:z-10">{a.title}</Link></h3>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">{a.excerpt}</p>
        <span className="mt-5 inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide text-brand-700 transition group-hover:text-accent-600">Read guide <span className="hdr-grad grid h-8 w-8 place-items-center rounded-full text-white"><ArrowUpRight size={15} aria-hidden="true" /></span></span>
      </div>
    </Reveal>
  );
}

export default function Insights() {
  const { data, loading, error } = useApi('/api/insights');
  const [cat, setCat] = useState('All');
  const [q, setQ] = useState('');
  const all = data || [];
  const cats = useMemo(() => ['All', ...new Set(all.map((a) => a.category))], [all]);
  const term = q.trim().toLowerCase();
  const list = all.filter((a) => (cat === 'All' || a.category === cat) && (!term || `${a.title} ${a.excerpt} ${a.category}`.toLowerCase().includes(term)));
  const [lead, ...rest] = cat === 'All' && !term ? list : [null, ...list];
  const suggest = useMemo(() => all.flatMap((a) => [{ label: a.title, kind: 'guide' }, { label: a.category, kind: 'topic' }]), [all]);

  return (
    <div>
      <Seo title="Insights" description="Practical guides on khata, RERA, documents to verify, home loans, plots versus apartments, new launches and power backup from Bethel Associates." />
      <PageBanner title="Insights" subtitle="Plain-language guides for property buyers in Bangalore." crumbs={[{ label: 'Insights' }]} slides={['/uploads/2023/10/805e692de06d600492bbb078b76cd158-scaled.jpg', '/uploads/2023/10/g1-1.jpg']} waveColor="#f6f8fc" />

      <section className="relative isolate overflow-clip bg-[linear-gradient(180deg,#f6f8fc,#ffffff_70%)] pb-16 pt-6 sm:pb-24">
        <span className="pointer-events-none absolute -left-24 top-24 -z-10 h-80 w-80 rounded-full bg-accent-500/10 blur-3xl" aria-hidden="true" />
        <span className="pointer-events-none absolute -right-24 top-[40rem] -z-10 h-96 w-96 rounded-full bg-brand-500/10 blur-3xl" aria-hidden="true" />
        <div className="container-x">
          <div className="relative z-30 mb-6 rounded-3xl bg-[linear-gradient(160deg,#0b1a3d,#16307a)] p-4 shadow-2xl shadow-brand-900/20 sm:p-6">
            <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl" aria-hidden="true">
              <span className="deco-grid absolute inset-0 opacity-30" />
              <span className="absolute -right-12 -top-16 h-48 w-48 rounded-full bg-accent-500/30 blur-3xl" />
            </div>
            <div className="relative grid items-center gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-accent-400">Search the guides</p>
                <SearchBox variant="glass" id="insight-search" label="Search guides" value={q} onChange={setQ} placeholder="e.g. khata, home loan, payment plan" options={suggest} popular={['Khata', 'RERA', 'Home loan', 'Payment plan', 'UPS']} className="relative mt-3 max-w-none" />
              </div>
              <div className="lg:border-l lg:border-white/15 lg:pl-10">
                <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-white/55">Popular searches</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {['Khata', 'RERA', 'Home loan', 'Payment plan', 'UPS'].map((t) => (
                    <button key={t} type="button" onClick={() => setQ(t)} className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-sm font-semibold text-white transition hover:border-accent-400 hover:bg-accent-500">{t}</button>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div role="tablist" aria-label="Topics" className="no-scrollbar -mx-4 mb-8 flex snap-x gap-2.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:mb-10 sm:flex-wrap sm:overflow-visible sm:px-0">
            {cats.map((c) => (
              <button key={c} type="button" role="tab" aria-selected={cat === c} onClick={() => setCat(c)} className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-bold transition ${cat === c ? 'hdr-grad text-white shadow-lg shadow-brand-600/25' : 'border border-brand-100 bg-white text-brand-700 hover:-translate-y-0.5 hover:border-accent-400 hover:shadow-md'}`}>{c}</button>
            ))}
          </div>

          {loading && <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 3 }, (_, i) => <div key={i} className="h-96 animate-pulse rounded-3xl bg-brand-50" />)}</div>}
          {error && <p className="rounded-xl bg-red-50 p-6 text-center text-red-600">Could not load the guides. Please refresh the page.</p>}

          {lead && (
            <Reveal as="article" className="group relative mb-8 grid overflow-hidden rounded-[2rem] bg-[linear-gradient(160deg,#0b1a3d,#16307a)] text-white shadow-2xl shadow-brand-900/25 lg:grid-cols-2">
              <div className="relative aspect-[16/10] overflow-hidden lg:aspect-auto lg:min-h-[22rem]">
                <Img src={lead.image} alt="" eager className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
              </div>
              <div className="relative isolate flex flex-col justify-center p-6 sm:p-10">
                <span className="pointer-events-none absolute -right-10 -top-10 -z-10 h-44 w-44 rounded-full bg-accent-500/30 blur-3xl" aria-hidden="true" />
                <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide ring-1 ring-white/25"><BookOpen size={13} aria-hidden="true" />Featured · {lead.category}</span>
                <h2 className="mt-4 font-display text-2xl font-bold leading-tight sm:text-3xl"><Link to={`/insights/${lead.slug}`} className="after:absolute after:inset-0 after:z-10">{lead.title}</Link></h2>
                <p className="mt-3 leading-relaxed text-white/80">{lead.excerpt}</p>
                <span className="mt-6 inline-flex items-center gap-3 text-sm font-bold text-white/80"><Clock size={15} aria-hidden="true" />{lead.readMins} min read<span className="hdr-grad ml-2 inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-extrabold uppercase tracking-wide text-white">Read guide <ArrowUpRight size={15} aria-hidden="true" /></span></span>
              </div>
            </Reveal>
          )}
          {!loading && !error && list.length === 0 && <p className="rounded-2xl bg-brand-50 p-10 text-center font-display text-xl font-bold text-brand-800">No guides match your search.</p>}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{rest.map((a, i) => a && <ArticleCard key={a.slug} a={a} index={i} />)}</div>
        </div>
      </section>
    </div>
  );
}
