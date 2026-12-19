import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { User, Phone, Mail, MessageSquareText, Send, CheckCircle2, ShieldCheck, Building2, Home, Trees, Landmark, Hammer, CircleHelp, CalendarCheck, IndianRupee, FileText, HandCoins, ClipboardCheck, Briefcase, RefreshCw, Clock, MessageCircle, MapPin } from 'lucide-react';
import { useContent } from '../context/ContentContext.jsx';
import { postJSON } from '../lib/api.js';
import { openWhatsApp, enquiryMessage } from '../lib/whatsapp.js';

// Each kind of enquiry gets its own wording, choices and WhatsApp message.
const VARIANTS = {
  general: {
    title: 'Send us an enquiry',
    sub: 'Tell us how we can help and we will reply on WhatsApp.',
    intro: 'Hello Bethel Associates, I have an enquiry.',
    button: 'Send enquiry on WhatsApp',
    placeholder: 'How can we help you?',
    groups: [{ key: 'topic', label: 'Topic', legend: 'What is your enquiry about?', options: [['Buying a property', Building2], ['Selling / listing a property', Home], ['Home loan', Landmark], ['Interiors & other services', Hammer], ['Something else', CircleHelp]] }],
  },
  property: {
    title: 'Enquire about this property',
    sub: 'We will share details and arrange a visit. Your query goes to us on WhatsApp.',
    intro: 'Hello Bethel Associates, I am interested in this property.',
    subjectLabel: 'Property',
    button: 'Enquire on WhatsApp',
    placeholder: 'Any questions about this property? e.g. preferred visit date and time',
    groups: [{ key: 'want', label: 'I would like to', legend: 'I would like to', options: [['Schedule a site visit', CalendarCheck], ['Know the price', IndianRupee], ['Get full details', FileText], ['Home loan help', Landmark], ['Make an offer', HandCoins]] }],
  },
  project: {
    title: 'Enquire about this project',
    sub: 'Ask about units, pricing or a site visit. Your query goes to us on WhatsApp.',
    intro: 'Hello Bethel Associates, I am interested in this project.',
    subjectLabel: 'Project',
    button: 'Enquire on WhatsApp',
    placeholder: 'Preferred configuration, budget or visit date',
    groups: [{ key: 'want', label: 'I would like to', legend: 'I would like to', options: [['Schedule a site visit', CalendarCheck], ['Price & unit options', IndianRupee], ['Brochure & floor plans', FileText], ['Possession / RERA details', ShieldCheck], ['Home loan help', Landmark]] }],
  },
  newlaunch: {
    title: 'Enquire about this launch',
    sub: 'Get availability, pricing and the booking process. Your query goes to us on WhatsApp.',
    intro: 'Hello Bethel Associates, I am interested in this new launch.',
    subjectLabel: 'New launch',
    button: 'Enquire on WhatsApp',
    placeholder: 'Preferred size, budget or visit date',
    groups: [{ key: 'want', label: 'I would like to', legend: 'I would like to', options: [['Schedule a site visit', CalendarCheck], ['Price & availability', IndianRupee], ['Brochure & layout', FileText], ['Booking process', ClipboardCheck], ['Home loan help', Landmark]] }],
  },
  loan: {
    title: 'Apply for a home loan',
    sub: 'Share a few details and our loan team will call you back. Sent to us on WhatsApp.',
    intro: 'Hello Bethel Associates, I would like help with a home loan.',
    button: 'Request loan help on WhatsApp',
    placeholder: 'Property location, existing EMIs, or anything else we should know',
    groups: [
      { key: 'amount', label: 'Loan amount needed', legend: 'Loan amount needed', options: [['Under ₹25 Lakh', Landmark], ['₹25 – 50 Lakh', Landmark], ['₹50 Lakh – 1 Cr', Landmark], ['Above ₹1 Cr', Landmark]] },
      { key: 'job', label: 'Employment', legend: 'Employment type', options: [['Salaried', Briefcase], ['Self-employed', Briefcase], ['Business owner', Briefcase], ['NRI', Briefcase]] },
      { key: 'purpose', label: 'Loan for', legend: 'Loan for', options: [['Flat / house', Building2], ['Plot', Trees], ['Construction', Hammer], ['Balance transfer', RefreshCw]] },
    ],
  },
  service: {
    title: 'Enquire about our services',
    sub: 'Tell us what you need and we will get back to you on WhatsApp.',
    intro: 'Hello Bethel Associates, I would like to enquire about a service.',
    subjectLabel: 'Service',
    button: 'Enquire on WhatsApp',
    placeholder: 'Tell us about your requirement: location, size, timeline…',
    groups: [{ key: 'want', label: 'I would like to', legend: 'I would like to', options: [['Request a quote', IndianRupee], ['Book a site visit', CalendarCheck], ['Know the timeline', Clock], ['Talk to an expert', MessageCircle]] }],
  },
};

const WaIcon = (props) => (
  <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" {...props}><path d="M16.04 3C9.4 3 4 8.38 4 15.02c0 2.3.65 4.53 1.88 6.46L4 29l7.7-1.84a12.03 12.03 0 0 0 4.34.82C22.68 28 28 22.62 28 15.98 28 9.36 22.68 3 16.04 3Zm0 22.1c-1.35 0-2.67-.34-3.83-.98l-.55-.3-4.57 1.09 1.1-4.45-.36-.58a9.1 9.1 0 0 1-1.4-4.86c0-5.03 4.1-9.12 9.15-9.12 5.04 0 9.14 4.09 9.14 9.12 0 5.04-4.1 9.08-9.68 10.08Zm5.03-6.8c-.28-.14-1.63-.8-1.88-.9-.25-.09-.44-.14-.62.14-.18.27-.71.9-.87 1.08-.16.18-.32.2-.6.07-.27-.14-1.16-.43-2.2-1.36-.81-.72-1.36-1.62-1.52-1.89-.16-.27-.02-.42.12-.56.12-.12.27-.32.4-.48.14-.16.18-.27.27-.46.09-.18.05-.34-.02-.48-.07-.14-.62-1.5-.85-2.05-.22-.54-.45-.47-.62-.47h-.53c-.18 0-.48.07-.73.34-.25.27-.96.94-.96 2.29s.98 2.66 1.12 2.84c.14.18 1.93 2.95 4.68 4.13.65.28 1.16.45 1.56.58.66.21 1.25.18 1.72.11.52-.08 1.63-.67 1.86-1.31.23-.64.23-1.19.16-1.31-.07-.12-.25-.18-.53-.32Z" /></svg>
);

const inputBase = 'peer w-full rounded-2xl border bg-brand-50/60 py-3.5 pl-12 pr-4 text-base text-ink placeholder:text-slate-400 transition focus:bg-white focus:outline-none focus:ring-4';
const okCls = 'border-brand-100 focus:border-accent-500 focus:ring-accent-500/20';
const badCls = 'border-red-300 focus:border-red-400 focus:ring-red-400/20';

function Field({ id, icon: Icon, error, children }) {
  return (
    <div className="relative">
      {children}
      <span className={`pointer-events-none absolute left-4 top-[1.15rem] transition peer-focus:text-accent-500 ${error ? 'text-red-400' : 'text-slate-400'}`}><Icon size={19} aria-hidden="true" /></span>
      {error && <p id={`${id}-err`} className="mt-1.5 pl-2 text-xs font-semibold text-red-500">{error}</p>}
    </div>
  );
}

// Enquiry form: the query is turned into a WhatsApp message to the company number (the visitor presses Send in WhatsApp).
export default function ContactForm({ variant = 'general', subject = '', title, source, dark = false }) {
  const { pathname } = useLocation();
  const { site } = useContent();
  const cfg = VARIANTS[variant] || VARIANTS.general;
  const heading = title || (variant === 'service' && subject ? `Enquire about ${subject}` : cfg.title);
  const [v, setV] = useState({ name: '', phone: '', email: '', message: '', website: '' });
  const [picked, setPicked] = useState({});
  const [errs, setErrs] = useState({});
  const [sent, setSent] = useState(null);
  const set = (k) => (e) => { setV((s) => ({ ...s, [k]: e.target.value })); if (errs[k]) setErrs((x) => ({ ...x, [k]: '' })); };

  const validate = () => {
    const e = {};
    if (v.name.trim().length < 2) e.name = 'Please enter your name.';
    if (v.phone.replace(/\D/g, '').length < 10) e.phone = 'Enter a valid 10-digit phone number.';
    if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) e.email = 'Enter a valid email address.';
    return e;
  };

  const submit = (ev) => {
    ev.preventDefault();
    if (v.website) return; // honeypot
    const e = validate();
    setErrs(e);
    if (Object.keys(e).length) { document.getElementById(`cf-${Object.keys(e)[0]}`)?.focus(); return; }
    const answers = cfg.groups.map((g) => ({ label: g.label, value: picked[g.key] })).filter((x) => x.value);
    const data = { name: v.name.trim(), phone: v.phone.trim(), email: v.email.trim(), message: v.message.trim(), source: source || subject || pathname };
    const text = enquiryMessage({ ...data, intro: cfg.intro, subject: subject ? { label: cfg.subjectLabel || 'Regarding', value: subject } : null, answers, url: variant === 'general' || variant === 'loan' ? '' : window.location.href });
    openWhatsApp(site.whatsapp, text);
    postJSON('/api/contact', { ...data, message: [answers.map((a) => `${a.label}: ${a.value}`).join('\n'), data.message].filter(Boolean).join('\n\n'), website: '' }).catch(() => {}); // best-effort copy to the office inbox
    setSent({ text });
    setV({ name: '', phone: '', email: '', message: '', website: '' });
    setPicked({});
  };

  return (
    <form onSubmit={submit} noValidate className={`relative overflow-hidden rounded-2xl p-6 shadow-xl sm:p-8 ${dark ? 'bg-brand-700 text-white' : 'border border-brand-100 bg-white'}`}>
      <span className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-[#25d366]/15 blur-3xl" aria-hidden="true" />
      <div className="relative flex items-start gap-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#25d366] text-white shadow-lg shadow-[#25d366]/30"><WaIcon className="h-7 w-7" /></span>
        <div className="min-w-0">
          <h3 className={`font-display text-2xl font-bold leading-tight ${dark ? 'text-white' : 'text-brand-800'}`}>{heading}</h3>
          <p className={`mt-1 text-sm ${dark ? 'text-white/75' : 'text-slate-500'}`}>{cfg.sub}</p>
        </div>
      </div>

      {subject && (
        <p className="relative mt-5 flex items-center gap-2 rounded-2xl bg-gradient-to-r from-accent-50 to-brand-50 px-4 py-3 text-sm font-bold text-brand-800 ring-1 ring-brand-100">
          <MapPin size={16} className="shrink-0 text-accent-500" aria-hidden="true" /><span className="shrink-0 text-xs font-extrabold uppercase tracking-wide text-slate-500">{cfg.subjectLabel || 'Regarding'}:</span><span className="min-w-0 truncate">{subject}</span>
        </p>
      )}
      {sent ? (
        <div role="status" className="relative mt-6 rounded-2xl bg-emerald-50 p-5 text-emerald-900 ring-1 ring-emerald-200">
          <p className="flex items-center gap-2 font-display text-lg font-bold"><CheckCircle2 className="text-emerald-600" size={22} aria-hidden="true" />WhatsApp is open with your query</p>
          <p className="mt-2 text-sm leading-relaxed">Just press <strong>Send</strong> in WhatsApp and our team will reply shortly. Nothing opened?</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={() => openWhatsApp(site.whatsapp, sent.text)} className="inline-flex items-center gap-2 rounded-full bg-[#25d366] px-5 py-2.5 text-sm font-extrabold text-white shadow-md transition hover:brightness-105"><WaIcon className="h-4 w-4" />Open WhatsApp again</button>
            <button type="button" onClick={() => setSent(null)} className="rounded-full px-4 py-2.5 text-sm font-bold text-emerald-800 underline-offset-4 hover:underline">Send another query</button>
          </div>
        </div>
      ) : (
        <>
          <div className="relative mt-6 grid gap-4 sm:grid-cols-2">
            <Field id="cf-name" icon={User} error={errs.name}>
              <label htmlFor="cf-name" className="sr-only">Name</label>
              <input id="cf-name" autoComplete="name" placeholder="Your name *" value={v.name} onChange={set('name')} aria-invalid={!!errs.name} aria-describedby={errs.name ? 'cf-name-err' : undefined} className={`${inputBase} ${errs.name ? badCls : okCls}`} />
            </Field>
            <Field id="cf-phone" icon={Phone} error={errs.phone}>
              <label htmlFor="cf-phone" className="sr-only">Phone number</label>
              <input id="cf-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="Phone number *" value={v.phone} onChange={set('phone')} aria-invalid={!!errs.phone} aria-describedby={errs.phone ? 'cf-phone-err' : undefined} className={`${inputBase} ${errs.phone ? badCls : okCls}`} />
            </Field>
            <div className="sm:col-span-2">
              <Field id="cf-email" icon={Mail} error={errs.email}>
                <label htmlFor="cf-email" className="sr-only">Email (optional)</label>
                <input id="cf-email" type="email" autoComplete="email" placeholder="Email (optional)" value={v.email} onChange={set('email')} aria-invalid={!!errs.email} aria-describedby={errs.email ? 'cf-email-err' : undefined} className={`${inputBase} ${errs.email ? badCls : okCls}`} />
              </Field>
            </div>

            {cfg.groups.map((g) => (
              <fieldset key={g.key} className="sm:col-span-2">
                <legend className={`mb-2 text-xs font-extrabold uppercase tracking-[0.14em] ${dark ? 'text-white/70' : 'text-slate-500'}`}>{g.legend}</legend>
                <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                  {g.options.map(([label, Icon]) => {
                    const on = picked[g.key] === label;
                    return (
                      <label key={label} className={`cursor-pointer select-none rounded-full transition focus-within:ring-4 focus-within:ring-accent-500/30 ${on ? 'chip-pop hdr-grad text-white shadow-lg shadow-brand-600/25' : 'border border-brand-100 bg-brand-50/60 text-brand-700 hover:-translate-y-0.5 hover:border-accent-400 hover:bg-white'}`}>
                        <input type="radio" name={`cf-${g.key}`} value={label} checked={on} onChange={() => setPicked((s) => ({ ...s, [g.key]: label }))} onClick={() => on && setPicked((s) => ({ ...s, [g.key]: '' }))} className="sr-only" />
                        <span className="flex h-full w-full items-center justify-center gap-1.5 px-2 py-2.5 text-center text-[0.76rem] font-bold leading-tight sm:inline-flex sm:w-auto sm:gap-2 sm:px-4 sm:py-2 sm:text-sm"><Icon size={14} className="shrink-0" aria-hidden="true" />{label}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            ))}

            <div className="relative sm:col-span-2">
              <label htmlFor="cf-message" className="sr-only">Message</label>
              <textarea id="cf-message" rows={4} placeholder={cfg.placeholder} value={v.message} onChange={set('message')} className={`${inputBase} resize-y ${okCls}`} />
              <span className="pointer-events-none absolute left-4 top-[1.15rem] text-slate-400 transition peer-focus:text-accent-500"><MessageSquareText size={19} aria-hidden="true" /></span>
            </div>
            {/* honeypot: real visitors never see or fill this */}
            <div className="absolute -left-[9999px]" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={v.website} onChange={set('website')} /></label></div>
          </div>

          <button type="submit" className="group relative mt-6 inline-flex w-full items-center justify-center gap-3 overflow-hidden rounded-full bg-gradient-to-r from-[#25d366] to-[#128c7e] px-5 py-3 text-[0.8rem] font-extrabold sm:px-7 sm:py-4 sm:text-base uppercase tracking-wide text-white shadow-xl shadow-[#25d366]/30 transition hover:-translate-y-0.5 hover:shadow-2xl sm:w-auto">
            <WaIcon className="h-6 w-6" />{cfg.button}<Send size={16} className="transition group-hover:translate-x-1" aria-hidden="true" />
          </button>
          <p className={`mt-4 flex items-center gap-2 text-xs ${dark ? 'text-white/70' : 'text-slate-500'}`}><ShieldCheck size={15} className="shrink-0 text-emerald-500" aria-hidden="true" />Opens WhatsApp with your message ready. We only use your details to reply to your query.</p>
        </>
      )}
    </form>
  );
}
