import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, Navigate } from 'react-router-dom';
import { MapPin, Calendar, ExternalLink, Phone, MessageCircle, FileDown, ArrowLeft, Images, Play, FileText, ZoomIn, Home, Sparkles, ShieldCheck } from 'lucide-react';
import { useContent } from '../context/ContentContext.jsx';
import { useApi } from '../lib/api.js';
import PageBanner from '../components/PageBanner.jsx';
import ContactForm from '../components/ContactForm.jsx';
import EnquireBand from '../components/EnquireBand.jsx';
import PostCard from '../components/PostCard.jsx';
import Reveal from '../components/Reveal.jsx';
import Img from '../components/Img.jsx';
import Seo from '../components/Seo.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import Lightbox from '../components/Lightbox.jsx';
import { ICONS } from '../components/GableCard.jsx';
import NotFound from './NotFound.jsx';
import { formatDate } from '../lib/format.js';
import { extractFacts } from '../lib/facts.js';

// One property / project post: /property/:slug and /our-projects/:slug

// The stored body is the old WordPress markup. Pull the photo gallery (lightbox links) and videos out of it so they can be
// shown in their own designed sections; everything else stays as the article text.
function splitBody(html) {
  if (typeof DOMParser === 'undefined') return { body: html, photos: [], videos: [] };
  const doc = new DOMParser().parseFromString(`<div id="r">${html}</div>`, 'text/html');
  const root = doc.getElementById('r');
  const photos = [];
  root.querySelectorAll('a[data-elementor-open-lightbox]').forEach((a) => {
    const src = a.getAttribute('href');
    if (src && !photos.includes(src)) photos.push(src);
    a.remove();
  });
  const videos = [];
  root.querySelectorAll('video').forEach((v) => { const src = v.getAttribute('src') || v.querySelector('source')?.getAttribute('src'); if (src) videos.push(src); v.remove(); });
  root.querySelectorAll('link, script, style').forEach((n) => n.remove());
  root.querySelectorAll('h2').forEach((h) => { if (/^\s*gallery\s*$/i.test(h.textContent)) h.remove(); });
  return { body: root.innerHTML.replace(/(<br\s*\/?>\s*){3,}/g, '<br><br>'), photos, videos };
}

function PostSlider({ slides }) {
  const [i, setI] = useState(0);
  useEffect(() => { const t = setInterval(() => setI((v) => (v + 1) % slides.length), 5000); return () => clearInterval(t); }, [slides.length]);
  return (
    <div className="relative aspect-[16/10] overflow-hidden rounded-[1.75rem] bg-brand-900" aria-roledescription="carousel">
      {slides.map((s, k) => (
        <div key={s.src} aria-hidden={k !== i} className={`absolute inset-0 transition-opacity duration-700 ${k === i ? 'opacity-100' : 'opacity-0'}`}>
          <Img src={s.src} alt={s.title} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-900/85 via-brand-900/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-8"><p className="font-display text-xl font-bold sm:text-3xl">{s.title}</p><p className="mt-1 max-w-xl text-sm text-white/85 sm:text-base">{s.text}</p></div>
        </div>
      ))}
      <div className="absolute right-4 top-4 flex gap-2">{slides.map((s, k) => <button key={s.src} type="button" aria-label={`Slide ${k + 1}`} onClick={() => setI(k)} className={`h-2.5 rounded-full transition-all ${k === i ? 'w-8 bg-accent-500' : 'w-2.5 bg-white/70'}`} />)}</div>
    </div>
  );
}

function Panel({ icon: Icon, title, count, children, className = '' }) {
  return (
    <Reveal className={`rounded-[1.75rem] border border-brand-100 bg-white p-5 shadow-xl shadow-brand-900/5 sm:p-8 ${className}`}>
      <div className="mb-5 flex items-center gap-3">
        <span className="hdr-grad grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-white shadow-md"><Icon size={20} aria-hidden="true" /></span>
        <h2 className="font-display text-xl font-bold text-brand-800 sm:text-2xl">{title}</h2>
        {count != null && <span className="rounded-full bg-accent-50 px-3 py-1 text-xs font-extrabold text-accent-700 ring-1 ring-accent-500/30">{count}</span>}
        <span className="ml-1 hidden h-px flex-1 bg-gradient-to-r from-brand-100 to-transparent sm:block" aria-hidden="true" />
      </div>
      {children}
    </Reveal>
  );
}

export default function PostDetail({ section }) {
  const { slug } = useParams();
  const { site } = useContent();
  const { data: post, loading, error } = useApi(`/api/properties/${slug}`);
  const [open, setOpen] = useState(null);
  const base = section === 'project' ? '/our-projects' : '/property';
  const sectionLabel = section === 'project' ? 'Our Projects' : 'Property';

  const parts = useMemo(() => (post ? splitBody(post.html) : { body: '', photos: [], videos: [] }), [post]);
  const facts = useMemo(() => (post ? extractFacts(post.summary).facts : []), [post]);
  // main photo first, then the gallery (skip a gallery copy of the main photo)
  const photos = useMemo(() => {
    if (!post) return [];
    const name = (s) => s.split('/').pop().replace(/-\d+x\d+(?=\.\w+$)/, '').replace(/-1(?=\.\w+$)/, '');
    const main = name(post.image || '');
    return [post.image, ...parts.photos.filter((p) => name(p) !== main)].filter(Boolean).map((src, k) => ({ src, alt: `${post.title} photo ${k + 1}` }));
  }, [post, parts]);

  if (error?.status === 404) return <NotFound />;
  if (loading) return <div className="container-x py-32"><div className="h-96 animate-pulse rounded-2xl bg-brand-50" /></div>;
  if (error) return <p className="container-x py-32 text-center text-red-600">Could not load this page. Please refresh.</p>;

  const isProject = section === 'project';
  const noun = isProject ? 'project' : 'property';
  const wa = `${site.whatsapp}?text=${encodeURIComponent(`Hi Bethel Associates, I am interested in "${post.title}". Please share more details.`)}`;
  const isPdf = post.cta && /\.pdf($|\?)/i.test(post.cta.href);
  const details = [
    post.categories[0] && { icon: 'place', label: 'Location', value: post.categories[0].name },
    ...facts,
    { icon: 'date', label: 'Listed on', value: formatDate(post.date) },
  ].filter(Boolean).slice(0, 6);
  const IconFor = (k) => (k === 'place' ? MapPin : ICONS[k] || Home);
  const thumbs = photos.slice(1, 5);

  return (
    <>
      <Seo title={post.title} description={post.summary} />
      <PageBanner title={post.title} crumbs={[{ label: sectionLabel, to: base }, { label: post.title }]} slides={[post.image]} waveColor="#f6f8fc" />
      <section className="relative isolate overflow-clip bg-surface py-12 sm:py-16">
        <span className="pointer-events-none absolute -left-24 top-20 -z-10 h-80 w-80 rounded-full bg-accent-500/10 blur-3xl" aria-hidden="true" />
        <span className="pointer-events-none absolute -right-24 top-[40rem] -z-10 h-96 w-96 rounded-full bg-brand-500/10 blur-3xl" aria-hidden="true" />
        <div className="container-x min-w-0 space-y-8 lg:space-y-10">
          <div className="grid items-stretch gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-10">
            {/* showcase */}
            <Reveal className="min-w-0 lg:flex lg:flex-col">
              {post.slides ? <PostSlider slides={post.slides} /> : (
                <div className="relative lg:flex-1">
                  <span className="pointer-events-none absolute -inset-2 -rotate-1 rounded-[2rem] bg-gradient-to-br from-accent-500 to-brand-600 opacity-90 sm:-inset-3" aria-hidden="true" />
                  <button type="button" onClick={() => setOpen(0)} aria-label="Open photo viewer" className="group relative block aspect-[16/10] w-full overflow-hidden rounded-[1.75rem] bg-brand-900 shadow-2xl lg:aspect-auto lg:h-full lg:min-h-[20rem]">
                    <Img src={post.image} alt={post.title} eager className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                    <span className="absolute inset-0 bg-gradient-to-t from-brand-900/55 via-transparent to-transparent" aria-hidden="true" />
                    {post.categories[0] && <span className="hdr-grad absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wide text-white shadow-lg"><MapPin size={13} aria-hidden="true" />{post.categories[0].name}</span>}
                    {photos.length > 1 && <span className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-sm font-bold text-brand-800 shadow-lg transition group-hover:bg-accent-500 group-hover:text-white"><Images size={16} aria-hidden="true" />{photos.length} photos</span>}
                  </button>
                </div>
              )}
              {!post.slides && thumbs.length > 0 && (
                <ul className="mt-5 grid grid-cols-4 gap-3 sm:mt-6 sm:gap-4">
                  {thumbs.map((p, k) => {
                    const last = k === thumbs.length - 1 && photos.length > 5;
                    return (
                      <li key={p.src}>
                        <button type="button" onClick={() => setOpen(k + 1)} aria-label={`Open photo ${k + 2}`} className="group relative block aspect-[4/3] w-full overflow-hidden rounded-2xl bg-brand-50 shadow-md ring-2 ring-white transition hover:-translate-y-1 hover:ring-accent-400">
                          <Img src={p.src} alt={p.alt} className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                          {last && <span className="absolute inset-0 grid place-items-center bg-brand-900/65 text-lg font-extrabold text-white">+{photos.length - 5}</span>}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Reveal>

            {/* title + key details */}
            <Reveal className="flex min-w-0 flex-col rounded-[1.75rem] border border-brand-100 bg-white p-5 shadow-xl shadow-brand-900/5 sm:p-8">
              <div className="flex flex-wrap items-center gap-2.5">
                {post.categories.map((c) => (
                  <Link key={c.slug} to={`/category/${c.slug}`} className="inline-flex items-center gap-1.5 rounded-full bg-accent-50 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide text-accent-700 ring-1 ring-accent-500/30 transition hover:bg-accent-500 hover:text-white"><MapPin size={12} aria-hidden="true" />{c.name}</Link>
                ))}
                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide text-brand-700"><Calendar size={12} aria-hidden="true" />{formatDate(post.date)}</span>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500"><ShieldCheck size={14} className="text-accent-500" aria-hidden="true" />By Bethel Associates</span>
              </div>
              <h2 className="mt-5 font-display text-3xl font-bold leading-tight text-brand-800 sm:text-4xl">{post.title}</h2>
              <span className="mt-4 flex gap-1.5" aria-hidden="true"><span className="h-1.5 w-16 rounded-full bg-accent-500" /><span className="h-1.5 w-6 rounded-full bg-brand-600" /></span>
              <dl className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {details.map((f) => {
                  const Icon = IconFor(f.icon);
                  return (
                    <div key={f.label} className="flex min-w-0 items-center gap-3 rounded-2xl border border-brand-100 border-l-4 border-l-accent-500 bg-brand-50/60 p-3.5">
                      <span className="hdr-grad grid h-11 w-11 shrink-0 place-items-center rounded-xl text-white shadow-md"><Icon size={19} aria-hidden="true" /></span>
                      <span className="min-w-0 leading-tight"><dt className="text-[0.65rem] font-bold uppercase tracking-wider text-slate-400">{f.label}</dt><dd className="mt-0.5 break-words text-sm font-bold text-brand-800 sm:text-base">{f.value}</dd></span>
                    </div>
                  );
                })}
              </dl>
              <div className="mt-auto grid gap-3 pt-7 sm:grid-cols-2">
                <a href={`tel:${site.tel}`} className="btn-accent"><Phone size={16} aria-hidden="true" />Call {site.phone}</a>
                <a href={wa} target="_blank" rel="noopener noreferrer" className="btn bg-[#25d366] text-white hover:bg-[#1ebe5b]"><MessageCircle size={16} aria-hidden="true" />WhatsApp us</a>
              </div>
            </Reveal>
          </div>

            {/* description */}
            {parts.body.trim() && (
              <Panel icon={FileText} title={isProject ? 'Project overview' : 'About this property'}>
                <div className="prose-post" dangerouslySetInnerHTML={{ __html: parts.body }} />
                {post.cta && (
                  <a href={post.cta.href} target="_blank" rel="noopener noreferrer" className="btn-accent mt-4">
                    {isPdf ? <FileDown size={18} aria-hidden="true" /> : <ExternalLink size={18} aria-hidden="true" />}
                    {isPdf ? 'Download Brochure' : post.cta.label || 'Read More'}
                  </a>
                )}
              </Panel>
            )}

            {/* videos */}
            {parts.videos.length > 0 && (
              <Panel icon={Play} title="Videos" count={parts.videos.length}>
                <div className="grid gap-4 sm:grid-cols-2">
                  {parts.videos.map((v) => <video key={v} src={v} controls preload="metadata" playsInline className="aspect-video w-full rounded-2xl bg-black shadow-lg" />)}
                </div>
              </Panel>
            )}

            {/* all photos */}
            {photos.length > 1 && (
              <Panel icon={Images} title="Photo gallery" count={photos.length}>
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                  {photos.map((p, k) => (
                    <li key={p.src} className={k === 0 ? 'col-span-2 sm:row-span-2' : ''}>
                      <button type="button" onClick={() => setOpen(k)} aria-label={`Open photo ${k + 1}`} className={`group relative block w-full overflow-hidden rounded-2xl bg-brand-50 shadow-md ${k === 0 ? 'aspect-[4/3] sm:aspect-auto sm:h-full' : 'aspect-[4/3]'}`}>
                        <Img src={p.src} alt={p.alt} className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                        <span className="absolute inset-0 grid place-items-center bg-brand-900/0 text-white opacity-0 transition duration-300 group-hover:bg-brand-900/45 group-hover:opacity-100"><ZoomIn size={28} aria-hidden="true" /></span>
                      </button>
                    </li>
                  ))}
                </ul>
              </Panel>
            )}

            <Link to={base} className="inline-flex items-center gap-2 font-bold text-brand-600 hover:text-accent-600"><ArrowLeft size={18} aria-hidden="true" />Back to {sectionLabel}</Link>

          <EnquireBand title={`Interested in this ${noun}?`} text="Talk to our team for site visits, pricing and documentation support." tel={site.tel} phone={site.phone} wa={wa} points={['Site visit assistance', 'Pricing and documentation support', 'Home loan guidance']}>
            <ContactForm variant="property" subject={post.title} source={post.title} />
          </EnquireBand>
        </div>
      </section>
      <Lightbox images={photos} index={open} onChange={setOpen} />

      {post.related?.length > 0 && (
        <section className="bg-white py-16 sm:py-20">
          <div className="container-x">
            <SectionHeading eyebrow="More to explore" title="You may also like" />
            <div className="m-scroll mt-12 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {post.related.map((p, i) => <PostCard key={p.slug} post={p} base={p.types.includes('property') ? '/property' : '/our-projects'} index={i} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

// Old WordPress links such as /2023/12/01/brigade-calista/ keep working
export function LegacyPostRedirect() {
  const { slug } = useParams();
  const { data, error } = useApi(`/api/properties/${slug}`);
  if (error) return <NotFound />;
  if (!data) return null;
  return <Navigate to={`${data.types.includes('project') ? '/our-projects' : '/property'}/${slug}`} replace />;
}
