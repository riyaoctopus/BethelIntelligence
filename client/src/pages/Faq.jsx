import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Home, Map as MapIcon, Sparkles, Landmark, Wrench, Plus, Phone, MessageCircle, SearchX, HelpCircle, SlidersHorizontal, FileText, ShieldCheck } from 'lucide-react';
import { useApi } from '../lib/api.js';
import { useContent } from '../context/ContentContext.jsx';
import PageBanner from '../components/PageBanner.jsx';
import Reveal from '../components/Reveal.jsx';
import Seo from '../components/Seo.jsx';
import SearchBox from '../components/SearchBox.jsx';
import FilterSheet from '../components/FilterSheet.jsx';
import { ChevronDown, Check } from 'lucide-react';

const ICONS = { building: Building2, home: Home, map: MapIcon, sparkles: Sparkles, landmark: Landmark, wrench: Wrench, help: HelpCircle };

function Item({ q, a, open, onToggle, id }) {
  return (
    <div className={`overflow-hidden rounded-2xl border bg-white transition ${open ? 'border-accent-500/50 shadow-xl shadow-brand-900/10' : 'border-brand-100 shadow-sm hover:border-brand-300'}`}>
      <h3>
        <button type="button" onClick={onToggle} aria-expanded={open} aria-controls={id} className="flex w-full items-center gap-4 p-4 text-left sm:p-5">
          <span className="flex-1 font-display text-base font-bold text-brand-800 sm:text-lg">{q}</span>
          <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition duration-300 ${open ? 'hdr-grad rotate-45 text-white' : 'bg-brand-50 text-brand-700'}`}><Plus size={18} aria-hidden="true" /></span>
        </button>
      </h3>
      <div id={id} role="region" className={`grid transition-[grid-template-rows] duration-300 ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden"><p className="border-t border-brand-100 px-4 pb-5 pt-4 leading-relaxed text-slate-600 sm:px-5">{a}</p></div>
      </div>
    </div>
  );
}

export default function Faq() {
  const { data, loading, error } = useApi('/api/faq');
  const { site } = useContent();
  const [cat, setCat] = useState('all');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState('');
  const [sheet, setSheet] = useState(false);
  const groups = data || [];
  const term = q.trim().toLowerCase();

  const shown = useMemo(() => groups
    .filter((g) => cat === 'all' || g.id === cat)
    .map((g) => ({ ...g, items: g.items.map((it, i) => ({ ...it, key: `${g.id}-${i}` })).filter((it) => !term || `${it.q} ${it.a}`.toLowerCase().includes(term)) }))
    .filter((g) => g.items.length), [groups, cat, term]);
  const suggest = useMemo(() => groups.flatMap((g) => [{ label: g.title, kind: 'topic' }, ...g.items.map((it) => ({ label: it.q, kind: 'question' }))]), [groups]);
  const total = shown.reduce((n, g) => n + g.items.length, 0);
  const wa = `${site.whatsapp}?text=${encodeURIComponent('Hi Bethel Associates, I have a question about a property.')}`;

  return (
    <div className="theme-faq">
      <Seo title="FAQ" description="Answers to common questions about buying plots, apartments and villas in Bangalore, khata, RERA, home loans, new launches and our services." />
      <PageBanner title="Frequently Asked Questions" subtitle="Straight answers on buying property, home loans and our services." crumbs={[{ label: 'FAQ' }]} slides={['/uploads/2023/10/g3-1.jpg', '/uploads/2023/10/g2-1.jpg']} waveColor="#f6f8fc" />

      <section className="relative isolate overflow-clip bg-[linear-gradient(180deg,#f6f8fc,#ffffff_75%)] pb-16 pt-6 sm:pb-24">
        <span className="pointer-events-none absolute -left-24 top-24 -z-10 h-80 w-80 rounded-full bg-accent-500/10 blur-3xl" aria-hidden="true" />
        <span className="pointer-events-none absolute -right-24 top-[34rem] -z-10 h-96 w-96 rounded-full bg-brand-500/10 blur-3xl" aria-hidden="true" />
        <div className="container-x">
          <div className="relative mb-10 rounded-[1.75rem] border border-brand-100 bg-white p-3 shadow-2xl shadow-brand-900/10 sm:rounded-[2rem] sm:p-7">
            <div className="relative z-30 rounded-3xl bg-[linear-gradient(150deg,var(--color-brand-900)_15%,var(--color-brand-700))] px-4 py-8 sm:px-10 sm:py-12">
              <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl" aria-hidden="true">
                <span className="deco-grid absolute inset-0 opacity-30 [mask-image:radial-gradient(70%_90%_at_50%_0%,#000,transparent)]" />
                {[22, 34, 46].map((r) => <span key={r} className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10" style={{ width: `${r}rem`, height: `${r}rem` }} />)}
                <span className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-accent-500/30 blur-3xl" />
                <span className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-brand-400/40 blur-3xl" />
                <HelpCircle className="absolute -left-8 top-1/2 hidden h-52 w-52 -translate-y-1/2 -rotate-12 text-white/[0.06] md:block" strokeWidth={1.25} />
                <MessageCircle className="absolute -right-8 top-1/2 hidden h-52 w-52 -translate-y-1/2 rotate-12 text-white/[0.06] md:block" strokeWidth={1.25} />
              </div>
              <div className="relative mx-auto max-w-2xl text-center">
                <p className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-accent-400 backdrop-blur-sm"><HelpCircle size={15} aria-hidden="true" />Ask us anything</p>
                <h2 className="mx-auto mt-4 max-w-[16rem] font-display text-[1.6rem] font-bold leading-tight text-white sm:max-w-none sm:text-[2.5rem]">How can we <span className="whitespace-nowrap bg-gradient-to-r from-accent-400 to-amber-200 bg-clip-text text-transparent">help you</span> today?</h2>
                <div className="relative z-30 mt-6 rounded-full bg-gradient-to-r from-accent-500 via-brand-300 to-accent-500 p-[3px] shadow-[0_18px_50px_-12px_rgb(0_0_0/0.55)]">
                  <SearchBox id="faq-search" label="Search the FAQ" value={q} onChange={setQ} placeholder="e.g. khata, RERA, home loan" options={suggest} popular={['Khata', 'RERA', 'Home loan', 'Encumbrance certificate', 'New launch']} className="text-left max-[399px]:[&_input]:text-[0.8rem] sm:[&>div:first-of-type]:p-1.5 sm:[&>div:first-of-type]:pl-2" />
                </div>
                <p className="mt-6 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.18em] text-white/60"><span className="h-px flex-1 bg-gradient-to-r from-transparent to-white/25" aria-hidden="true" />Try<span className="h-px flex-1 bg-gradient-to-l from-transparent to-white/25" aria-hidden="true" /></p>
                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {[['Khata', FileText], ['RERA', ShieldCheck], ['Home loan', Landmark], ['New launch', Sparkles]].map(([t, Icon]) => {
                    const on = q.toLowerCase() === t.toLowerCase();
                    return (
                      <button key={t} type="button" aria-pressed={on} onClick={() => setQ(t)} className={`group flex min-w-0 flex-col items-center justify-center gap-1.5 rounded-2xl border px-1 py-2.5 text-center text-xs font-bold leading-tight sm:flex-row sm:justify-start sm:gap-2.5 sm:p-2 sm:text-left sm:text-sm text-white backdrop-blur-sm transition hover:-translate-y-0.5 ${on ? 'border-accent-400 bg-white/20' : 'border-white/15 bg-white/10 hover:border-accent-400 hover:bg-white/15'}`}>
                        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl transition ${on ? 'bg-accent-500 text-white' : 'bg-white/10 text-accent-400 group-hover:bg-accent-500 group-hover:text-white'}`}><Icon size={17} aria-hidden="true" /></span>
                        <span className="min-w-0">{t}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
            <div className="relative mt-3 sm:hidden">
              <button type="button" onClick={() => setSheet(true)} aria-haspopup="dialog" aria-expanded={sheet} className="flex w-full items-center gap-2.5 rounded-full border border-brand-200 bg-brand-50 px-4 py-2.5 text-sm font-bold text-brand-800">
                <SlidersHorizontal size={16} className="text-accent-500" aria-hidden="true" />
                <span className="text-brand-500">Topic:</span>
                <span className="min-w-0 flex-1 truncate text-left">{cat === 'all' ? 'All topics' : (groups.find((g) => g.id === cat) || {}).title}</span>
                <ChevronDown size={16} aria-hidden="true" />
              </button>
              <FilterSheet open={sheet} onClose={() => setSheet(false)} title="Choose a topic" resultsText="Show questions" hasActive={cat !== 'all'} onClear={() => setCat('all')}>
                <div className="grid gap-2">
                  {[{ id: 'all', title: 'All topics', icon: 'help' }, ...groups].map((g) => {
                    const Icon = ICONS[g.icon] || HelpCircle;
                    const on = cat === g.id;
                    return (
                      <button key={g.id} type="button" onClick={() => { setCat(g.id); setSheet(false); }} className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-left text-[0.95rem] font-bold transition ${on ? 'border-accent-400 bg-accent-500/20 text-white' : 'border-white/10 bg-white/5 text-white/85'}`}>
                        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${on ? 'hdr-grad text-white' : 'bg-white/10 text-accent-400'}`}><Icon size={17} aria-hidden="true" /></span>
                        <span className="flex-1">{g.title}</span>
                        {on && <Check size={18} className="text-accent-400" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              </FilterSheet>
            </div>
            <div role="tablist" aria-label="Question topics" className="relative mt-4 hidden flex-wrap justify-center gap-2.5 sm:flex sm:flex-wrap sm:justify-center sm:gap-2.5">
              {[{ id: 'all', title: 'All topics', icon: 'help' }, ...groups].map((g) => {
                const Icon = ICONS[g.icon] || HelpCircle;
                const on = cat === g.id;
                return (
                  <button key={g.id} type="button" role="tab" aria-selected={on} onClick={() => setCat(g.id)} className={`inline-flex min-w-0 items-center justify-center gap-1.5 rounded-full px-2.5 py-2 text-[0.78rem] font-bold leading-tight transition sm:shrink-0 sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm ${on ? 'hdr-grad text-white shadow-lg shadow-brand-600/25' : 'border border-brand-100 bg-brand-50/60 text-brand-700 hover:-translate-y-0.5 hover:border-accent-400 hover:bg-white hover:shadow-md'}`}><Icon size={16} aria-hidden="true" />{g.title}</button>
                );
              })}
            </div>
          </div>

          <div className="mx-auto max-w-4xl">
            {loading && <div className="space-y-3">{Array.from({ length: 5 }, (_, i) => <div key={i} className="h-16 animate-pulse rounded-2xl bg-brand-50" />)}</div>}
            {error && <p className="rounded-xl bg-red-50 p-6 text-center text-red-600">Could not load the questions. Please refresh the page.</p>}
            {!loading && !error && total === 0 && (
              <div className="rounded-2xl bg-brand-50 p-10 text-center"><SearchX size={40} className="mx-auto text-brand-300" aria-hidden="true" /><p className="mt-3 font-display text-xl font-bold text-brand-800">No question matches your search</p><p className="mt-1 text-slate-600">Ask us directly and we will answer.</p><button type="button" onClick={() => { setQ(''); setCat('all'); }} className="btn-brand mt-5">Clear search</button></div>
            )}
            {shown.map((g) => {
              const Icon = ICONS[g.icon] || HelpCircle;
              return (
                <Reveal key={g.id} as="section" className="mb-10" aria-label={g.title}>
                  <div className="mb-4 flex items-center gap-3">
                    <span className="hdr-grad grid h-11 w-11 place-items-center rounded-2xl text-white shadow-md"><Icon size={20} aria-hidden="true" /></span>
                    <h2 className="font-display text-xl font-bold text-brand-800 sm:text-2xl">{g.title}</h2>
                    <span className="h-px flex-1 bg-gradient-to-r from-brand-100 to-transparent" aria-hidden="true" />
                  </div>
                  <div className="space-y-3">
                    {g.items.map((it) => <Item key={it.key} id={`faq-${it.key}`} q={it.q} a={it.a} open={!!term || open === it.key} onToggle={() => setOpen(open === it.key ? '' : it.key)} />)}
                  </div>
                </Reveal>
              );
            })}
            <p className="text-center text-xs text-slate-500">This page gives general information to help you ask the right questions. It is not legal, tax or financial advice. Rules and rates change, so please confirm with the relevant authority or a qualified professional.</p>
          </div>
        </div>
      </section>

      <Reveal as="section" className="relative isolate overflow-hidden bg-[linear-gradient(135deg,#f28c28,#e8692c_45%,#2b4c9b)] py-14 text-center text-white sm:py-16">
        <span className="deco-grid pointer-events-none absolute inset-0 -z-10 opacity-40" aria-hidden="true" />
        <div className="container-x">
          <h2 className="font-display text-2xl font-bold sm:text-3xl">Still have a question?</h2>
          <p className="mx-auto mt-3 max-w-xl text-white/90">Our team in Kammanahalli will be glad to help. Call, WhatsApp or send us an enquiry.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a href={`tel:${site.tel}`} className="btn bg-white text-brand-800 hover:bg-brand-50"><Phone size={16} aria-hidden="true" />Call {site.phone}</a>
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn bg-[#25d366] text-white hover:bg-[#1ebe5b]"><MessageCircle size={16} aria-hidden="true" />WhatsApp us</a>
            <Link to="/contact-us" className="btn border-2 border-white/80 text-white hover:bg-white/15">Contact Us</Link>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
