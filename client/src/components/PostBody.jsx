import { useMemo } from 'react';
import { Check, MapPin, IndianRupee, Sparkles, ShieldCheck, ListChecks, Star, Phone, Layers } from 'lucide-react';
import Reveal from './Reveal.jsx';

// Turns the stored WordPress description into designed blocks: intro, headed sections (highlight tiles, numbered
// steps, price tiles, location card, text) and a call-to-action strip, instead of one long run of plain text.

const isHeading = (el) => {
  if (/^H[2-4]$/.test(el.tagName)) return true;
  if (el.tagName !== 'P') return false;
  const kids = [...el.childNodes].filter((n) => n.textContent.trim());
  const t = el.textContent.trim();
  return kids.length === 1 && /^(STRONG|B)$/.test(kids[0].nodeName) && t.length <= 70 && /[:?]$|^[A-Z0-9]/.test(t) && !/^(\+?91|₹)/.test(t);
};
const clean = (s) => s.replace(/\s*[:：]\s*$/, '').trim();
const kind = (t) => {
  if (/price|cost|pricing|eoi|budget/i.test(t)) return 'price';
  if (/location|connect|landmark|nearby|address/i.test(t)) return 'location';
  if (/why|benefit|invest|advantage|choose/i.test(t)) return 'why';
  if (/feature|highlight|amenit|detail|include|key/i.test(t)) return 'features';
  return 'text';
};
const ICON = { price: IndianRupee, location: MapPin, why: ShieldCheck, features: Sparkles, text: Star };

function parse(html) {
  if (typeof DOMParser === 'undefined') return null;
  const root = new DOMParser().parseFromString(`<div id="r">${html}</div>`, 'text/html').getElementById('r');
  const nodes = [...root.children].filter((n) => n.textContent.trim() || n.querySelector('img,iframe,video'));
  let leadTitle = ''; let intro = []; const sections = []; let cur = null; let cta = null;
  nodes.forEach((n) => {
    if (!sections.length && !intro.length && !leadTitle && n.tagName === 'P' && isHeading(n)) { leadTitle = n.textContent.trim(); return; }
    if (isHeading(n)) { cur = { title: clean(n.textContent), items: [], ordered: false, paras: [] }; sections.push(cur); return; }
    const target = cur;
    if (n.tagName === 'UL' || n.tagName === 'OL') {
      if (!target) { intro.push(n); return; }
      target.ordered = n.tagName === 'OL';
      [...n.children].forEach((li) => target.items.push(li.innerHTML));
    } else if (target) target.paras.push(n.outerHTML);
    else intro.push(n);
  });
  // closing "call us" paragraph -> CTA
  const phoneRe = /(\+?\d[\d\s-]{8,}\d)/;
  const pick = (list) => { for (let i = list.length - 1; i >= 0; i--) { const t = list[i].textContent || ''; if (phoneRe.test(t) && t.length < 160) return i; } return -1; };
  const lastSec = sections[sections.length - 1];
  if (lastSec && lastSec.paras.length) {
    const tmp = lastSec.paras.map((h) => { const d = document.createElement('div'); d.innerHTML = h; return d.firstElementChild; });
    const i = pick(tmp);
    if (i >= 0) { cta = { text: tmp[i].textContent.trim(), phone: tmp[i].textContent.match(phoneRe)[1].replace(/[^\d+]/g, '') }; lastSec.paras.splice(i, 1); if (!lastSec.paras.length && !lastSec.items.length) sections.pop(); }
  } else if (!sections.length) {
    const i = pick(intro);
    if (i >= 0) { cta = { text: intro[i].textContent.trim(), phone: intro[i].textContent.match(phoneRe)[1].replace(/[^\d+]/g, '') }; intro.splice(i, 1); }
  }
  // intro: leading bold line becomes the title
  let title = leadTitle;
  const first = intro[0];
  if (!title && first && first.tagName === 'P' && first.children.length === 1 && /^(STRONG|B)$/.test(first.children[0].tagName) && first.textContent.trim() === first.children[0].textContent.trim()) { title = first.textContent.trim(); intro = intro.slice(1); }
  return { title, intro: intro.map((n) => n.outerHTML), sections, cta };
}

function split(li) {
  const m = li.match(/^\s*<(?:strong|b)>(.*?)<\/(?:strong|b)>\s*[:：-]?\s*([\s\S]*)$/i);
  const dec = (h) => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent; };
  return m ? { label: clean(dec(m[1])), text: m[2].trim() } : { label: '', text: li };
}

function Heading({ type, children }) {
  const Icon = ICON[type] || Star;
  return (
    <div className="mb-3 flex items-center gap-3">
      <span className="hdr-grad grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white shadow-md"><Icon size={17} aria-hidden="true" /></span>
      <h3 className="font-display text-base font-bold text-brand-800 sm:text-lg">{children}</h3>
      <span className="h-px flex-1 bg-gradient-to-r from-brand-100 to-transparent" aria-hidden="true" />
    </div>
  );
}

function Section({ s }) {
  const type = kind(s.title);
  const parts = s.items.map(split);
  return (
    <Reveal className="min-w-0">
      <Heading type={type}>{s.title}</Heading>
      {parts.length > 0 && type === 'price' && (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {parts.map((p, i) => (
            <li key={i} className="relative overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#0b1a3d,#16307a)] p-4 text-white shadow-lg">
              <span className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-accent-500/40 blur-2xl" aria-hidden="true" />
              <p className="text-[0.68rem] font-bold uppercase tracking-wider text-white/60">{p.label || 'Price'}</p>
              <p className="mt-1 font-display text-xl font-extrabold text-accent-400 sm:text-2xl" dangerouslySetInnerHTML={{ __html: p.text || p.label }} />
            </li>
          ))}
        </ul>
      )}
      {parts.length > 0 && type !== 'price' && s.ordered && (
        <ol className={`grid gap-2.5 ${parts.length > 1 ? 'md:grid-cols-2' : ''}`}>
          {parts.map((p, i) => (
            <li key={i} className="flex items-start gap-3 rounded-2xl border border-brand-100 bg-white p-3.5 shadow-sm">
              <span className="hdr-grad grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-extrabold text-white shadow">{i + 1}</span>
              <p className="min-w-0 text-sm leading-relaxed text-slate-600">{p.label && <strong className="block font-bold text-brand-800">{p.label}</strong>}<span dangerouslySetInnerHTML={{ __html: p.text }} /></p>
            </li>
          ))}
        </ol>
      )}
      {parts.length > 0 && type !== 'price' && !s.ordered && (
        <ul className={`grid gap-2.5 ${parts.length > 1 ? 'md:grid-cols-2' : ''}`}>
          {parts.map((p, i) => (
            <li key={i} className={`flex items-start gap-3 rounded-2xl border border-brand-100 border-l-4 ${type === 'location' ? 'border-l-brand-600' : 'border-l-accent-500'} bg-brand-50/50 p-3.5`}>
              <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent-500/15 text-accent-600">{type === 'location' ? <MapPin size={13} aria-hidden="true" /> : <Check size={14} strokeWidth={3} aria-hidden="true" />}</span>
              <p className="min-w-0 text-sm leading-relaxed text-slate-600">{p.label && <strong className="block font-bold text-brand-800">{p.label}</strong>}<span dangerouslySetInnerHTML={{ __html: p.text }} /></p>
            </li>
          ))}
        </ul>
      )}
      {s.paras.length > 0 && (
        <div className={`prose-post ${parts.length ? 'mt-3' : 'rounded-2xl border border-brand-100 bg-brand-50/40 p-4'}`} dangerouslySetInnerHTML={{ __html: s.paras.join('') }} />
      )}
    </Reveal>
  );
}

export default function PostBody({ html, label }) {
  const d = useMemo(() => parse(html), [html]);
  if (!d) return <div className="prose-post" dangerouslySetInnerHTML={{ __html: html }} />;
  return (
    <div className="space-y-6">
      {(d.title || d.intro.length > 0) && (
        <Reveal className="relative overflow-hidden rounded-2xl border border-accent-500/20 bg-gradient-to-br from-accent-50 via-white to-brand-50 p-4 sm:p-6">
          <span className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-accent-500 to-brand-600" aria-hidden="true" />
          {d.title && <h3 className="pl-2 font-display text-lg font-bold leading-snug text-brand-800 sm:text-2xl">{d.title}</h3>}
          {d.intro.length > 0 && <div className={`prose-post pl-2 ${d.title ? 'mt-2' : ''}`} dangerouslySetInnerHTML={{ __html: d.intro.join('') }} />}
        </Reveal>
      )}
      {d.sections.map((s, i) => <Section key={i} s={s} />)}
      {d.cta && (
        <Reveal className="flex flex-col items-start gap-4 rounded-2xl bg-[linear-gradient(135deg,#0b1a3d,#16307a)] p-4 text-white shadow-xl sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <p className="flex items-center gap-3 text-sm font-semibold text-white/90 sm:text-base"><span className="hdr-grad grid h-10 w-10 shrink-0 place-items-center rounded-xl"><ListChecks size={18} aria-hidden="true" /></span>{d.cta.text.replace(/\s*[:：]\s*\+?\d[\d\s-]{8,}\d.*$/, '') || label}</p>
          <a href={`tel:${d.cta.phone}`} className="btn-accent shrink-0"><Phone size={16} aria-hidden="true" />{d.cta.text.match(/\+?\d[\d\s-]{8,}\d/)[0]}</a>
        </Reveal>
      )}
    </div>
  );
}
