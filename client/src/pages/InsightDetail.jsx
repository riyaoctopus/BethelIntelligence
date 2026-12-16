import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Clock, Lightbulb, Phone, MessageCircle } from 'lucide-react';
import { useApi } from '../lib/api.js';
import { useContent } from '../context/ContentContext.jsx';
import PageBanner from '../components/PageBanner.jsx';
import Reveal from '../components/Reveal.jsx';
import Seo from '../components/Seo.jsx';
import NotFound from './NotFound.jsx';
import { ArticleCard } from './Insights.jsx';

export default function InsightDetail() {
  const { slug } = useParams();
  const { site } = useContent();
  const { data: a, loading, error } = useApi(`/api/insights/${slug}`);
  const { data: all } = useApi('/api/insights');

  if (error?.status === 404) return <NotFound />;
  if (loading) return <div className="container-x py-32"><div className="h-96 animate-pulse rounded-2xl bg-brand-50" /></div>;
  if (error) return <p className="container-x py-32 text-center text-red-600">Could not load this guide. Please refresh.</p>;

  const more = (all || []).filter((x) => x.slug !== a.slug).sort((x, y) => Number(y.category === a.category) - Number(x.category === a.category)).slice(0, 3);
  const wa = `${site.whatsapp}?text=${encodeURIComponent(`Hi Bethel Associates, I read "${a.title}" and have a question.`)}`;

  return (
    <>
      <Seo title={a.title} description={a.excerpt} />
      <PageBanner title={a.title} subtitle={`${a.category} · ${a.readMins} min read`} crumbs={[{ label: 'Insights', to: '/insights' }, { label: a.category }]} slides={[a.image]} waveColor="#f6f8fc" />

      <section className="relative isolate overflow-hidden bg-surface py-12 sm:py-16">
        <span className="pointer-events-none absolute -left-24 top-20 -z-10 h-80 w-80 rounded-full bg-accent-500/10 blur-3xl" aria-hidden="true" />
        <div className="container-x grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10">
          <article className="min-w-0 space-y-6">
            <Reveal className="rounded-[1.75rem] border border-brand-100 bg-white p-5 shadow-xl shadow-brand-900/5 sm:p-8">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-50 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide text-accent-700 ring-1 ring-accent-500/30"><Clock size={12} aria-hidden="true" />{a.category} · {a.readMins} min read</span>
              <p className="mt-4 text-lg leading-relaxed text-slate-700">{a.intro}</p>
            </Reveal>

            {a.sections.map((s, i) => (
              <Reveal key={s.h} className="rounded-[1.75rem] border border-brand-100 bg-white p-5 shadow-xl shadow-brand-900/5 sm:p-8">
                <div className="mb-4 flex items-center gap-3">
                  <span className="hdr-grad grid h-10 w-10 shrink-0 place-items-center rounded-2xl font-display text-base font-extrabold text-white shadow-md">{i + 1}</span>
                  <h2 className="font-display text-xl font-bold text-brand-800 sm:text-2xl">{s.h}</h2>
                </div>
                {s.p?.map((t) => <p key={t} className="leading-relaxed text-slate-600">{t}</p>)}
                {s.list && (
                  <ul className="mt-1 space-y-3">
                    {s.list.map((li) => <li key={li} className="flex gap-3 leading-relaxed text-slate-600"><span className="hdr-grad mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full text-white"><Check size={12} aria-hidden="true" /></span><span>{li}</span></li>)}
                  </ul>
                )}
              </Reveal>
            ))}

            <Reveal className="relative isolate overflow-hidden rounded-[1.75rem] bg-[linear-gradient(160deg,#0b1a3d,#16307a)] p-6 text-white shadow-2xl shadow-brand-900/25 sm:p-8">
              <span className="pointer-events-none absolute -right-10 -top-10 -z-10 h-40 w-40 rounded-full bg-accent-500/30 blur-3xl" aria-hidden="true" />
              <div className="flex items-start gap-4">
                <span className="hdr-grad grid h-11 w-11 shrink-0 place-items-center rounded-2xl shadow-lg"><Lightbulb size={20} aria-hidden="true" /></span>
                <div><h2 className="font-display text-xl font-bold">Key takeaway</h2><p className="mt-2 leading-relaxed text-white/85">{a.takeaway}</p></div>
              </div>
              {a.links?.length > 0 && <div className="mt-5 flex flex-wrap gap-3">{a.links.map((l) => <Link key={l.to} to={l.to} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-bold ring-1 ring-white/25 transition hover:bg-white/20">{l.label}<ArrowRight size={14} aria-hidden="true" /></Link>)}</div>}
            </Reveal>

            <p className="text-xs leading-relaxed text-slate-500">This guide gives general information and is not legal, tax or financial advice. Rules, rates and procedures change, so please confirm with the relevant authority or a qualified professional before you decide.</p>
            <Link to="/insights" className="inline-flex items-center gap-2 font-bold text-brand-600 hover:text-accent-600"><ArrowLeft size={18} aria-hidden="true" />All insights</Link>
          </article>

          <aside className="min-w-0 lg:sticky lg:top-28 lg:self-start">
            <div className="relative isolate overflow-hidden rounded-[1.75rem] bg-[linear-gradient(160deg,#0b1a3d,#16307a)] p-6 text-white shadow-2xl shadow-brand-900/30">
              <span className="pointer-events-none absolute -right-10 -top-10 -z-10 h-40 w-40 rounded-full bg-accent-500/30 blur-3xl" aria-hidden="true" />
              <h3 className="font-display text-xl font-bold">Talk to Bethel Associates</h3>
              <p className="mt-2 text-sm text-white/80">Questions about a property, a loan or our services? Our Kammanahalli team has helped buyers since 2005.</p>
              <div className="mt-5 grid gap-3">
                <a href={`tel:${site.tel}`} className="btn-accent"><Phone size={16} aria-hidden="true" />Call {site.phone}</a>
                <a href={wa} target="_blank" rel="noopener noreferrer" className="btn bg-[#25d366] text-white hover:bg-[#1ebe5b]"><MessageCircle size={16} aria-hidden="true" />WhatsApp us</a>
                <Link to="/faq" className="btn border-2 border-white/70 text-white hover:bg-white/15">Read the FAQ</Link>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {more.length > 0 && (
        <section className="bg-white py-14 sm:py-20">
          <div className="container-x">
            <h2 className="font-display text-2xl font-bold text-brand-800 sm:text-3xl">More guides</h2>
            <span className="mt-3 flex gap-1.5" aria-hidden="true"><span className="h-1.5 w-16 rounded-full bg-accent-500" /><span className="h-1.5 w-6 rounded-full bg-brand-600" /></span>
            <div className="m-scroll mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{more.map((m, i) => <ArticleCard key={m.slug} a={m} index={i} />)}</div>
          </div>
        </section>
      )}
    </>
  );
}
