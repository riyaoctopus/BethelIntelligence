import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Linkedin, Youtube, MapPin, Mail, Phone, Send, ChevronRight, BellRing } from 'lucide-react';
import { useContent } from '../context/ContentContext.jsx';
import { useApi } from '../lib/api.js';
import { openWhatsApp } from '../lib/whatsapp.js';
import Reveal from './Reveal.jsx';

const socialIcons = { facebook: Facebook, instagram: Instagram, linkedin: Linkedin, youtube: Youtube };

export function SocialLinks({ className = '' }) {
  const { site } = useContent();
  return (
    <ul className={`flex gap-2 ${className}`}>
      {site.social.map((s) => {
        const Icon = socialIcons[s.key];
        return (
          <li key={s.key}>
            <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white ring-1 ring-white/15 transition duration-300 hover:-translate-y-1 hover:bg-gradient-to-br hover:from-accent-500 hover:to-brand-500 hover:ring-white/40">
              <Icon size={18} aria-hidden="true" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}

function Newsletter() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState({ status: 'idle', msg: '' });
  const { site } = useContent();
  const submit = (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setState({ status: 'error', msg: 'Please enter a valid email address.' }); return; }
    openWhatsApp(site.whatsapp, `Hello Bethel Associates, please keep me updated about new launches and offers.\n\n*Email:* ${email}`);
    setEmail('');
    setState({ status: 'ok', msg: 'WhatsApp is open. Press Send to subscribe.' });
  };
  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor="nl-email" className="sr-only">Email</label>
      <div className="flex overflow-hidden rounded-full bg-white/10 ring-1 ring-white/25 focus-within:ring-2 focus-within:ring-accent-400">
        <input id="nl-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm text-white placeholder:text-white/50 focus:outline-none" />
        <button type="submit" className="hdr-grad flex items-center gap-2 px-5 text-sm font-bold uppercase text-white">
          <span className="hidden sm:inline">subscribe</span> <Send size={16} aria-hidden="true" />
        </button>
      </div>
      <p role="status" className={`mt-2 min-h-5 pl-2 text-sm ${state.status === 'error' ? 'text-red-300' : 'text-accent-100'}`}>{state.msg}</p>
    </form>
  );
}

const Heading = ({ children }) => (
  <>
    <h3 className="font-display text-lg font-bold uppercase tracking-wide text-white">{children}</h3>
    <span className="mt-2 flex items-center gap-1"><span className="h-1 w-10 rounded-full bg-accent-500" /><span className="h-1 w-3 rounded-full bg-brand-400" /></span>
  </>
);

const Chip = ({ icon: Icon }) => (
  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-accent-500 to-brand-600 text-white shadow-lg shadow-black/20"><Icon size={18} aria-hidden="true" /></span>
);

export default function Footer() {
  const { site } = useContent();
  const { data: projects } = useApi('/api/projects');
  const quick = [
    ['Home', '/'],
    ['About Us', '/about-us'],
    ['Property', '/property'],
    ['New Launch Properties', '/new-launch-properties'],
    ['Resale Properties', '/resale-properties'],
    ['Our Projects', '/our-projects'],
    ['Services', '/clients'],
    ['Insights', '/insights'],
    ['FAQ', '/faq'],
    ['Contact Us', '/contact-us'],
  ];
  const linkCls = 'group inline-flex items-center gap-2 text-[0.82rem] leading-snug text-white/80 transition hover:text-accent-400 sm:text-sm';
  return (
    <footer className="relative overflow-hidden bg-[linear-gradient(180deg,#0b1a3d_0%,#081330_100%)] text-white">
      <div className="hdr-strip h-[3px] w-full" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-10" style={{ backgroundImage: `url(${site.footerBg})` }} aria-hidden="true" />
      <div className="pointer-events-none absolute -right-24 -top-16 h-80 w-80 rounded-full bg-accent-500/15 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-28 -left-24 h-80 w-80 rounded-full bg-brand-500/25 blur-3xl" aria-hidden="true" />

      <div className="container-x relative pt-12">
        {/* newsletter band */}
        <div className="flex flex-col gap-5 rounded-3xl border border-white/15 bg-gradient-to-r from-white/10 to-white/[0.04] p-5 shadow-2xl shadow-black/20 backdrop-blur-md sm:p-7 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
          <div className="flex items-center gap-4">
            <Chip icon={BellRing} />
            <div>
              <h3 className="font-display text-lg font-bold uppercase tracking-wide">Newsletter</h3>
              <p className="mt-0.5 text-sm text-white/75">Subscribe our newsletter &amp; get all latest news.</p>
            </div>
          </div>
          <div className="w-full lg:max-w-md"><Newsletter /></div>
        </div>

        {/* columns */}
        <Reveal variant="stagger" className="grid grid-cols-2 gap-x-5 gap-y-9 py-10 sm:gap-x-8 sm:py-12 lg:grid-cols-[1.5fr_1fr_1.1fr_1.4fr] lg:gap-12">
          <div className="col-span-2 sm:grid sm:grid-cols-[auto_1fr] sm:items-center sm:gap-x-8 lg:col-span-1 lg:block">
            <Link to="/" className="inline-block rounded-2xl bg-white p-2.5 shadow-lg shadow-black/25"><img src={site.logo} alt={site.name} className="h-14 w-auto sm:h-16" /></Link>
            <p className="mt-5 max-w-sm sm:col-start-2 sm:row-start-1 sm:mt-0 sm:max-w-none lg:mt-5 lg:max-w-sm text-sm leading-relaxed text-white/75">{site.intro}</p>
            <SocialLinks className="mt-5 sm:col-span-2 sm:mt-6" />
          </div>

          <div>
            <Heading>Quick Links</Heading>
            <ul className="mt-5 space-y-2.5 sm:mt-6 sm:space-y-3">
              {quick.map(([label, to]) => (
                <li key={to}><Link to={to} className={linkCls}><ChevronRight size={14} className="text-accent-500 transition group-hover:translate-x-1" aria-hidden="true" />{label}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <Heading>Our Projects</Heading>
            <ul className="mt-5 space-y-2.5 sm:mt-6 sm:space-y-3">
              {(projects || []).map((p) => (
                <li key={p.slug}><Link to={`/${p.slug}`} className={linkCls}><ChevronRight size={14} className="shrink-0 text-accent-500 transition group-hover:translate-x-1" aria-hidden="true" />{p.navLabel || p.title}</Link></li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 lg:col-span-1">
            <Heading>Location</Heading>
            <ul className="mt-6 space-y-4 text-sm md:grid md:grid-cols-[1.15fr_1.6fr_1fr] md:gap-5 md:space-y-0 md:[&>li]:items-start lg:[&>li]:items-center lg:block lg:space-y-4 text-white/80">
              <li className="flex items-start gap-3"><Chip icon={MapPin} /><span className="pt-0.5 leading-relaxed">{site.address}</span></li>
              <li className="flex items-center gap-3"><Chip icon={Mail} /><a href={`mailto:${site.email}`} className="break-words text-[0.82rem] transition hover:text-accent-400 sm:text-sm [overflow-wrap:anywhere]">{site.email}</a></li>
              <li className="flex items-center gap-3"><Chip icon={Phone} /><a href={`tel:${site.tel}`} className="transition hover:text-accent-400">{site.phone}</a></li>
            </ul>
          </div>
        </Reveal>
      </div>

      <div className="relative border-t border-white/10 bg-black/20">
        {site.rera && (
          <p className="container-x flex flex-col items-center justify-center gap-1 pt-4 text-center text-xs text-white/75 sm:flex-row sm:gap-5">
            <Link to="/about-us#registrations" className="break-all transition hover:text-accent-400">K-RERA: <span className="font-semibold text-white">{site.rera}</span></Link>
            <Link to="/about-us#registrations" className="transition hover:text-accent-400">GSTIN: <span className="font-semibold text-white">{site.gstin}</span></Link>
          </p>
        )}
        <p className="container-x px-[4.75rem] py-4 text-center text-xs leading-relaxed text-white/65 sm:px-6 sm:py-5 sm:text-sm">
          Copyright© 2023 Bethel Associates. Powered by:{' '}
          <a href={site.poweredBy.href} target="_blank" rel="noopener noreferrer" className="font-semibold text-accent-400 hover:underline">{site.poweredBy.label}</a>
        </p>
      </div>
    </footer>
  );
}
