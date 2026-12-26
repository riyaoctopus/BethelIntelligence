import { useState } from 'react';
import { BadgeCheck, Check, Copy, ExternalLink, FileCheck2, Handshake, KeyRound, Landmark, Receipt } from 'lucide-react';
import Reveal from './Reveal.jsx';

const ICONS = { documents: FileCheck2, loan: Landmark, keys: KeyRound, deal: Handshake };

function CopyButton({ value, label }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setDone(true);
      setTimeout(() => setDone(false), 1800);
    } catch { /* clipboard blocked: the number is still on screen to select */ }
  };
  return (
    <button type="button" onClick={copy} aria-label={done ? `${label} copied` : `Copy ${label}`} className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand-900 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-accent-500">
      {done ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}{done ? 'Copied' : 'Copy'}
    </button>
  );
}

// A registration shown like a certificate: issuing authority, who it is registered to and the number itself
function Certificate({ icon: Icon, issuer, title, holderLabel, holder, numberLabel, number, note, link }) {
  return (
    <article className="relative flex h-full min-w-0 flex-col overflow-hidden rounded-3xl bg-white p-1.5 text-brand-900 shadow-2xl">
      <div className="flex flex-1 flex-col rounded-[1.3rem] border-2 border-dashed border-brand-100 p-4 sm:p-6">
        <Icon className="pointer-events-none absolute -bottom-6 -right-6 h-36 w-36 text-brand-50" aria-hidden="true" />
        <div className="relative flex items-center gap-3">
          <span className="hdr-grad grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white shadow-lg"><Icon size={22} aria-hidden="true" /></span>
          <span className="min-w-0 leading-tight">
            <span className="block text-[0.65rem] font-bold uppercase tracking-[0.18em] text-accent-600">{issuer}</span>
            <h3 className="mt-0.5 font-display text-lg font-bold sm:text-xl">{title}</h3>
          </span>
        </div>
        <p className="relative mt-4 text-sm leading-relaxed text-slate-600">{note}</p>
        <dl className="relative mt-auto pt-4">
          <dt className="text-[0.65rem] font-bold uppercase tracking-wider text-slate-500">{holderLabel}</dt>
          <dd className="font-bold">{holder}</dd>
          <dt className="mt-3 text-[0.65rem] font-bold uppercase tracking-wider text-slate-500">{numberLabel}</dt>
          <dd className="mt-1 break-all rounded-xl bg-brand-50 px-2.5 py-2.5 font-mono text-[0.62rem] font-bold lg:text-[0.95rem]">{number}</dd>
        </dl>
        <div className="relative mt-4 flex flex-wrap items-center gap-3">
          <CopyButton value={number} label={numberLabel} />
          {link && <a href={link.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 hover:text-accent-600">{link.label}<ExternalLink size={13} aria-hidden="true" /></a>}
        </div>
      </div>
    </article>
  );
}

export default function Credentials({ data, site }) {
  return (
    <section id="registrations" className="scroll-mt-28 py-14 sm:py-20">
      <div className="container-x">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">{data.eyebrow}</p>
          <h2 className="section-title mt-3">{data.title}</h2>
          <p className="mt-4 leading-relaxed text-slate-600">{data.intro}</p>
        </Reveal>

        <div className="relative isolate mt-10 overflow-hidden rounded-[2rem] bg-[linear-gradient(150deg,#0b1a3d,#16307a)] p-4 sm:p-8">
          <span className="deco-grid pointer-events-none absolute inset-0 -z-10 opacity-25" aria-hidden="true" />
          <span className="pointer-events-none absolute -right-20 -top-20 -z-10 h-72 w-72 rounded-full bg-accent-500/35 blur-3xl" aria-hidden="true" />
          <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2 md:gap-6">
            <Reveal className="min-w-0">
              <Certificate icon={BadgeCheck} issuer="Government of Karnataka" title="K-RERA agent registration" holderLabel="Registered to" holder={site.reraHolder} numberLabel="RERA number" number={site.rera}
                note="Registered as a real estate agent under the Real Estate (Regulation and Development) Act, 2016." link={{ href: 'https://rera.karnataka.gov.in', label: 'Check on the K-RERA website' }} />
            </Reveal>
            <Reveal delay={120} className="min-w-0">
              <Certificate icon={Receipt} issuer="Government of India" title="GST registration" holderLabel="Legal name · trade name" holder={site.gstHolder} numberLabel="GSTIN" number={site.gstin}
                note="Registered for Goods and Services Tax in Karnataka, so our services are billed with a GST invoice." />
            </Reveal>
          </div>

          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {data.promises.map((p) => {
              const Icon = ICONS[p.icon] || BadgeCheck;
              return (
                <li key={p.title} className="rounded-2xl border border-white/15 bg-white/10 p-4 text-white">
                  <Icon size={22} className="text-accent-400" aria-hidden="true" />
                  <h3 className="mt-3 font-display text-base font-bold">{p.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/80">{p.text}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
