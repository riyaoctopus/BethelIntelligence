import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ArrowRight, ArrowUpRight, BatteryCharging, Briefcase, Building2, ChevronDown, Hammer, Home, Info, Landmark, MapPin, Menu, Sofa, Sparkles, X, BookOpen, HelpCircle,
} from 'lucide-react';
import { useContent } from '../context/ContentContext.jsx';
import { useApi } from '../lib/api.js';

const SERVICE_ICONS = { landmark: Landmark, battery: BatteryCharging, hammer: Hammer, sofa: Sofa };

// Which top-level item a URL belongs to (so project pages light up "Our Projects", etc.)
function activeKeyFor(pathname, projectSlugs) {
  const p = pathname.replace(/\/+$/, '') || '/';
  if (p === '/') return 'home';
  if (p === '/about-us') return 'about';
  if (p.startsWith('/property') || p.startsWith('/new-launch-properties') || p === '/our-projects' || projectSlugs.includes(p.slice(1))) return 'properties';
  if (p === '/clients' || ['/ups-batteries', '/home-loans', '/constructions', '/interior-designing'].includes(p)) return 'services';
  if (p.startsWith('/insights')) return 'insights';
  if (p === '/faq') return 'faq';
  if (p === '/contact-us') return 'contact';
  return '';
}

// transparent-background logo, so it blends into the bar whether it is white or frosted
const LOGO = '/uploads/2023/08/Bethel-Associates-logo.png';
import { lockScroll } from '../lib/scrollLock.js';
const MASK_URL = 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 1440 40\' preserveAspectRatio=\'none\'%3E%3Cpath d=\'M0%20-1%20H1440%20V14%20C%201300%2040,%201120%2040,%20960%2020%20S%20600%20-2,%20420%2016%20S%20130%2038,%200%2016%20Z\' fill=\'black\'/%3E%3C/svg%3E")';

const MASK_STACK = `linear-gradient(#000,#000), ${MASK_URL}`;

export default function Header() {
  const { site, mainServices = [] } = useContent();
  const { pathname } = useLocation();
  const { data: projects } = useApi('/api/projects');
  const [mobile, setMobile] = useState(false);
  const [sub, setSub] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [openKey, setOpenKey] = useState(null); // which desktop dropdown is open
  const [hoverKey, setHoverKey] = useState(null);
  const navRef = useRef(null);
  const closeTimer = useRef(null);
  const barRef = useRef(null);

  const projectList = projects || [];
  const projectItems = projectList.map((p) => ({ label: p.navLabel || p.title, to: `/${p.slug}`, img: (p.heroImgs && (p.heroImgs[1] || p.heroImgs[0])) || '', place: p.location, tag: p.tag }));
  const propertyItems = [
    { key: 'property', label: 'Property', to: '/property', place: 'Plots, houses & apartments', img: '/uploads/2023/10/g3-1.jpg', icon: Building2 },
    { key: 'launch', label: 'New Launch Properties', to: '/new-launch-properties', place: 'Latest launches across Bengaluru', img: '/uploads/2023/11/b3-1400w.webp', icon: Sparkles, badge: 'New' },
    { key: 'projects', label: 'Our Projects', to: '/our-projects', place: 'Lodha, Godrej, Arvind & more', img: projectItems[0]?.img || '/uploads/2023/10/g1-1.jpg', icon: Landmark },
  ];
  const serviceItems = mainServices.map((m) => ({ label: m.title, to: m.to, img: m.image, icon: SERVICE_ICONS[m.icon] || Briefcase }));
  const activeKey = activeKeyFor(pathname, projectList.map((p) => p.slug));
  // each item is filled in place (no moving highlight): orange fill = current page, white fill = hovered
  const state = (key) => (activeKey === key ? 'active' : hoverKey === key ? 'hover' : 'idle');
  // text-only menu: while the menu is hovered the other links dim; the current page is gradient text with an underline
  const liCls = (key) => `nav-item relative ${activeKey === key ? 'nav-on' : ''}`;
  const textCls = (key) => (activeKey === key ? 'nav-grad-text' : 'text-brand-800');
  const ico = () => null;

  useEffect(() => { setMobile(false); setSub(''); setOpenKey(null); setHoverKey(null); }, [pathname]);
  useEffect(() => {
    const on = () => {
      setScrolled(window.scrollY > 10);
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (barRef.current) barRef.current.style.transform = `scaleX(${h > 0 ? Math.min(window.scrollY / h, 1) : 0})`;
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); };
  }, []);
  useEffect(() => {
    if (!mobile) return undefined;
    return lockScroll();
  }, [mobile]);
  useEffect(() => {
    if (!openKey) return undefined;
    const down = (e) => !navRef.current?.contains(e.target) && setOpenKey(null);
    const key = (e) => e.key === 'Escape' && setOpenKey(null);
    document.addEventListener('mousedown', down);
    document.addEventListener('keydown', key);
    return () => { document.removeEventListener('mousedown', down); document.removeEventListener('keydown', key); };
  }, [openKey]);
  useEffect(() => () => clearTimeout(closeTimer.current), []);

  const enter = useCallback((key, hasMenu) => {
    clearTimeout(closeTimer.current);
    setHoverKey(key);
    setOpenKey(hasMenu ? key : null);
  }, []);
  const leaveNav = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => { setHoverKey(null); setOpenKey(null); }, 160);
  };

  const itemCls = (key) =>
    `relative z-10 inline-flex items-center gap-2 whitespace-nowrap px-1.5 py-2 xl:px-2.5 2xl:px-3.5 font-display text-[0.8rem] xl:text-[0.9rem] 2xl:text-[0.98rem] font-semibold leading-none tracking-tight transition-colors duration-200 ${textCls(key)}`;

  const mobileLink = ({ isActive }) =>
    `relative flex items-center gap-3 overflow-hidden rounded-2xl py-2 pl-2 pr-3 text-[0.95rem] font-bold shadow-sm shadow-brand-900/5 ring-1 transition ${isActive ? 'bg-gradient-to-r from-accent-50 to-white text-brand-900 ring-accent-300 before:absolute before:inset-y-2 before:left-0 before:w-1 before:rounded-r before:bg-accent-500' : 'bg-white text-brand-800 ring-brand-100 hover:bg-brand-50'}`;

  return (
    <header className="sticky top-0 z-50">
      {/* animated brand strip */}
      <div className="hdr-strip h-[3px] w-full" aria-hidden="true" />

      <div className="relative">
        {/* one frosted layer behind the bar and its wavy edge, so there is no seam between them */}
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 -z-10 [--wh:1.25rem] sm:[--wh:1.75rem] transition-colors duration-300 ${scrolled ? 'bg-white/65 backdrop-blur-xl backdrop-saturate-150' : 'bg-white'}`}
          style={{ bottom: mobile ? 0 : 'calc(var(--wh) * -1)', WebkitMaskImage: mobile ? 'none' : MASK_STACK, maskImage: mobile ? 'none' : MASK_STACK, WebkitMaskSize: '100% calc(100% - var(--wh) + 1px), 100% var(--wh)', maskSize: '100% calc(100% - var(--wh) + 1px), 100% var(--wh)', WebkitMaskPosition: 'top, bottom', maskPosition: 'top, bottom', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat' }}
          aria-hidden="true"
        />
        <div className={`container-x flex items-center justify-between gap-4 transition-all duration-300 ${scrolled ? 'h-[3.5rem]' : 'h-[4.1rem]'}`}>
          <Link to="/" aria-label={`${site.name} home`} className="group flex shrink-0 items-center">
            <img src={LOGO} alt={site.name} className={`w-auto object-contain transition-all duration-300 group-hover:scale-105 ${scrolled ? 'h-10' : 'h-14'}`} />
          </Link>

          {/* Desktop navigation: a floating pill with a sliding highlight */}
          <nav className="hidden items-center gap-3 xl:gap-4 2xl:gap-6 min-[1100px]:flex" aria-label="Main navigation">
            <div>
            <ul
              ref={navRef}
              onMouseLeave={leaveNav}
              className="nav-list relative flex items-center gap-0.5 xl:gap-1"
            >
              <li className={liCls('home')} onMouseEnter={() => enter('home', false)}>
                <NavLink to="/" end className={itemCls('home')}>{ico('home', Home)}Home</NavLink>
              </li>
              <li className={liCls('about')} onMouseEnter={() => enter('about', false)}>
                <NavLink to="/about-us" className={itemCls('about')}>{ico('about', Info)}About Us</NavLink>
              </li>
              {/* Properties mega dropdown: Property, New Launch Properties, Our Projects */}
              <li className={liCls('properties')} onMouseEnter={() => enter('properties', true)}>
                <div className="flex items-center">
                  <NavLink to="/property" className={`${itemCls('properties')} !pr-0`}>Properties</NavLink>
                  <button
                    type="button"
                    aria-label="Show Properties menu"
                    aria-expanded={openKey === 'properties'}
                    onClick={() => setOpenKey(openKey === 'properties' ? null : 'properties')}
                    className="relative z-10 -ml-0.5 mr-0.5 grid h-6 w-6 place-items-center rounded-full text-brand-700 transition hover:bg-brand-50"
                  >
                    <ChevronDown size={15} className={`transition duration-300 ${openKey === 'properties' ? 'rotate-180' : ''}`} aria-hidden="true" />
                  </button>
                </div>
                <div className={`absolute left-1/2 top-full z-50 w-[46rem] -translate-x-[42%] pt-5 transition duration-300 ${openKey === 'properties' ? 'visible translate-y-0 scale-100 opacity-100' : 'invisible -translate-y-3 scale-95 opacity-0'}`} style={{ transformOrigin: 'top center' }}>
                  <div className="overflow-hidden rounded-[1.75rem] border border-brand-100 bg-white shadow-[0_30px_70px_-15px_rgb(11_26_61/0.45)]">
                    <div className="relative flex items-center justify-between overflow-hidden bg-[linear-gradient(160deg,#0b1a3d,#16307a)] px-6 py-4 text-white">
                      <span className="deco-grid pointer-events-none absolute inset-0 opacity-30" aria-hidden="true" />
                      <span className="pointer-events-none absolute -right-8 -top-12 h-32 w-32 rounded-full bg-accent-500/40 blur-2xl" aria-hidden="true" />
                      <div className="relative">
                        <p className="text-[0.65rem] font-extrabold uppercase tracking-[0.18em] text-accent-400">Find your place</p>
                        <p className="mt-0.5 font-display text-lg font-bold leading-tight">Properties, launches &amp; projects</p>
                      </div>
                      <span className="relative hidden h-1 w-12 rounded bg-accent-500 sm:block" />
                    </div>
                    <ul className="grid grid-cols-3 gap-3 p-3">
                      {propertyItems.map((it, i) => {
                        const Icon = it.icon;
                        return (
                          <li key={it.to} style={{ transitionDelay: openKey === 'properties' ? `${70 + i * 70}ms` : '0ms' }} className={`transition duration-300 ${openKey === 'properties' ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'}`}>
                            <Link to={it.to} className="group relative block h-full overflow-hidden rounded-2xl bg-brand-900 shadow-md ring-1 ring-brand-100 transition duration-500 hover:-translate-y-1 hover:shadow-xl">
                              <img src={it.img} alt="" loading="lazy" className="h-28 w-full object-cover opacity-90 transition duration-700 group-hover:scale-110" />
                              <span className="absolute inset-x-0 top-0 h-28 bg-gradient-to-t from-brand-900 via-brand-900/30 to-transparent" aria-hidden="true" />
                              <span className="absolute left-3 top-3 grid h-9 w-9 place-items-center rounded-xl bg-white/90 text-brand-700 shadow"><Icon size={18} aria-hidden="true" /></span>
                              {it.badge && <span className="absolute right-3 top-3 rounded-full bg-gradient-to-r from-accent-500 to-amber-400 px-2 py-0.5 text-[0.6rem] font-extrabold uppercase tracking-wider text-white shadow">{it.badge}</span>}
                              <span className="relative block p-3.5 pt-3 text-white">
                                <span className="flex items-center justify-between gap-2 font-display text-[0.95rem] font-bold leading-tight">{it.label}<ArrowUpRight size={16} className="shrink-0 text-accent-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" /></span>
                                <span className="mt-1 block text-xs leading-snug text-white/70">{it.place}</span>
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                    {projectItems.length > 0 && (
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 border-t border-brand-100 bg-brand-50/60 px-5 py-3">
                        <span className="mr-1 text-[0.65rem] font-extrabold uppercase tracking-[0.16em] text-brand-600">Projects</span>
                        {projectItems.map((it) => (
                          <Link key={it.to} to={it.to} className="rounded-full border border-brand-100 bg-white px-3 py-1 text-xs font-semibold text-brand-800 transition hover:border-accent-500 hover:bg-accent-500 hover:text-white">{it.label}</Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </li>

              {/* Services dropdown */}
              <li className={liCls('services')} onMouseEnter={() => enter('services', true)}>
                <div className="flex items-center">
                  <NavLink to="/clients" className={`${itemCls('services')} !pr-0`}>{ico('services', Briefcase)}Services</NavLink>
                  <button
                    type="button"
                    aria-label="Show Services menu"
                    aria-expanded={openKey === 'services'}
                    onClick={() => setOpenKey(openKey === 'services' ? null : 'services')}
                    className={`relative z-10 -ml-0.5 mr-0.5 grid h-6 w-6 place-items-center rounded-full text-brand-700 transition hover:bg-brand-50`}
                  >
                    <ChevronDown size={15} className={`transition duration-300 ${openKey === 'services' ? 'rotate-180' : ''}`} aria-hidden="true" />
                  </button>
                </div>
                <div className={`absolute left-1/2 top-full z-50 w-[22rem] -translate-x-1/2 pt-5 transition duration-300 ${openKey === 'services' ? 'visible translate-y-0 scale-100 opacity-100' : 'invisible -translate-y-3 scale-95 opacity-0'}`} style={{ transformOrigin: 'top center' }}>
                  <div className="overflow-hidden rounded-[1.75rem] border border-brand-100 bg-white shadow-[0_30px_70px_-15px_rgb(11_26_61/0.45)]">
                    <div className="relative overflow-hidden bg-[linear-gradient(160deg,#0b1a3d,#16307a)] px-5 py-4 text-white">
                      <span className="deco-grid pointer-events-none absolute inset-0 opacity-30" aria-hidden="true" />
                      <span className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-accent-500/40 blur-2xl" aria-hidden="true" />
                      <p className="relative text-[0.65rem] font-extrabold uppercase tracking-[0.18em] text-accent-400">What we do</p>
                      <p className="relative mt-0.5 font-display text-lg font-bold leading-tight">Services under one roof</p>
                      <span className="relative mt-2 block h-1 w-10 rounded bg-accent-500" />
                    </div>
                    <ul className="p-2">
                      {serviceItems.map((it, i) => {
                        const Icon = it.icon;
                        return (
                          <li key={it.to} style={{ transitionDelay: openKey === 'services' ? `${60 + i * 60}ms` : '0ms' }} className={`transition duration-300 ${openKey === 'services' ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'}`}>
                            <Link to={it.to} className="group flex items-center gap-3 rounded-2xl p-2 transition hover:bg-brand-50">
                              <span className="relative h-12 w-14 shrink-0 overflow-hidden rounded-xl bg-brand-100 ring-1 ring-brand-100">
                                {it.img && <img src={it.img} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />}
                                <span className="absolute inset-0 bg-gradient-to-t from-brand-900/60 to-brand-900/10" aria-hidden="true" />
                                <span className="absolute inset-0 grid place-items-center text-white"><Icon size={20} aria-hidden="true" /></span>
                              </span>
                              <span className="flex-1 text-sm font-bold text-brand-900 transition group-hover:text-accent-600">{it.label}</span>
                              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700 transition group-hover:bg-accent-500 group-hover:text-white"><ArrowUpRight size={15} aria-hidden="true" /></span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                    <Link to="/clients" className="group flex items-center justify-between border-t border-brand-100 bg-brand-50/60 px-5 py-3.5 text-sm font-bold text-accent-600 transition hover:bg-accent-50">
                      View all services <ArrowRight size={16} className="transition group-hover:translate-x-1" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </li>
              <li className={liCls('insights')} onMouseEnter={() => enter('insights', false)}>
                <NavLink to="/insights" className={itemCls('insights')}>Insights</NavLink>
              </li>
              <li className={liCls('faq')} onMouseEnter={() => enter('faq', false)}>
                <NavLink to="/faq" className={itemCls('faq')}>FAQ</NavLink>
              </li>
            </ul>
            </div>

            <Link to="/contact-us" className="hdr-cta hdr-grad group relative inline-flex shrink-0 whitespace-nowrap items-center gap-2 overflow-hidden rounded-full py-1.5 px-3.5 text-[0.7rem] xl:py-1.5 xl:pl-4 xl:pr-1.5 xl:text-xs font-extrabold uppercase tracking-wide text-white shadow-[0_10px_24px_-8px_rgb(43_76_155/0.7)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_30px_-8px_rgb(43_76_155/0.85)]">
              <span className="relative z-10">Contact Us</span>
              <span className="relative z-10 hidden xl:grid h-6 w-6 place-items-center rounded-full bg-white/25 ring-1 ring-white/40 transition group-hover:bg-white group-hover:text-brand-700"><ArrowUpRight size={13} aria-hidden="true" /></span>
            </Link>
          </nav>

          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-50 text-brand-800 ring-1 ring-brand-100 transition hover:bg-accent-500 hover:text-white min-[1100px]:hidden"
            aria-expanded={mobile}
            aria-controls="mobile-menu"
            aria-label={mobile ? 'Close menu' : 'Open menu'}
            onClick={() => setMobile((v) => !v)}
          >
            {mobile ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* gradient line along the wavy bottom edge */}
        <svg viewBox="0 0 1440 40" preserveAspectRatio="none" className={`pointer-events-none absolute inset-x-0 top-[calc(100%-1px)] h-5 w-full overflow-visible sm:h-7 ${mobile ? 'hidden' : ''}`} aria-hidden="true">
          <defs>
            <linearGradient id="hdr-wave" x1="0" x2="1"><stop offset="0" stopColor="#2b4c9b" /><stop offset="0.5" stopColor="#f28c28" /><stop offset="1" stopColor="#2b4c9b" /></linearGradient>
          </defs>
          <path d="M1440 14 C 1300 40, 1120 40, 960 20 S 600 -2, 420 16 S 130 38, 0 16" fill="none" stroke="url(#hdr-wave)" strokeWidth="2.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>

      {/* Mobile menu */}
      <div id="mobile-menu" className={`min-[1100px]:hidden ${mobile ? 'block' : 'hidden'}`}>
        <nav className="hdr-drop relative max-h-[calc(100dvh-4.6rem)] overflow-y-auto overflow-x-hidden bg-[#08122e] px-5 pb-6 pt-5 text-white shadow-2xl" aria-label="Mobile navigation">
          <span className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent-500/25 blur-3xl" aria-hidden="true" />
          <span className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-sky-500/20 blur-3xl" aria-hidden="true" />
          <ul className="relative divide-y divide-white/10">
            {[
              { n: '01', to: '/', label: 'Home', end: true },
              { n: '02', to: '/about-us', label: 'About Us' },
              { n: '03', key: 'properties', label: 'Properties', to: '/property', items: propertyItems },
              { n: '04', key: 'services', label: 'Services', to: '/clients', items: serviceItems },
              { n: '05', to: '/insights', label: 'Insights' },
              { n: '06', to: '/faq', label: 'FAQ' },
            ].map((l, i) => (
              <li key={l.label} className="hdr-item" style={{ animationDelay: `${i * 50}ms` }}>
                <div className="flex items-center">
                  <NavLink to={l.to} end={l.end} className={({ isActive }) => `group flex flex-1 items-center gap-4 py-3.5 font-display text-[1.35rem] font-bold leading-none transition ${isActive ? 'text-accent-400' : 'text-white'}`}>
                    {({ isActive }) => (<>
                      <span className={`w-6 font-sans text-[0.7rem] font-extrabold tracking-widest ${isActive ? 'text-accent-400' : 'text-white/35'}`}>{l.n}</span>
                      <span className="relative">{l.label}{isActive && <span className="absolute -bottom-1.5 left-0 h-0.5 w-full rounded bg-accent-500" aria-hidden="true" />}</span>
                    </>)}
                  </NavLink>
                  {l.items ? (
                    <button type="button" aria-label={`Show ${l.label} menu`} aria-expanded={sub === l.key} onClick={() => setSub(sub === l.key ? '' : l.key)} className={`grid h-9 w-9 place-items-center rounded-full border transition ${sub === l.key ? 'border-accent-400 bg-accent-500 text-white' : 'border-white/20 text-white/80'}`}>
                      <ChevronDown size={18} className={`transition duration-300 ${sub === l.key ? 'rotate-180' : ''}`} />
                    </button>
                  ) : <ArrowUpRight size={18} className="text-white/30" aria-hidden="true" />}
                </div>
                {l.items && (
                  <div hidden={sub !== l.key} className="animate-[hdr-drop_0.35s_ease-out] pb-3">
                    <ul className="ml-10 space-y-0.5 border-l border-white/15 px-5">
                      {l.items.map((it) => (
                        <li key={it.to}>
                          <NavLink to={it.to} className={({ isActive }) => `flex items-center gap-2.5 py-2 text-[0.95rem] font-semibold transition ${isActive ? 'text-accent-400' : 'text-white/80'}`}>
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent-500" aria-hidden="true" />
                            <span className="min-w-0 flex-1 truncate">{it.label}</span>
                            {it.badge && <span className="rounded-full bg-accent-500 px-2 py-0.5 text-[0.58rem] font-bold uppercase tracking-wider text-white">{it.badge}</span>}
                          </NavLink>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </li>
            ))}
          </ul>
          <div className="hdr-item relative mt-5 grid grid-cols-2 gap-3" style={{ animationDelay: '320ms' }}>
            <Link to="/contact-us" className="hdr-grad inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-3 text-xs font-extrabold uppercase tracking-wide text-white shadow-lg">Contact Us <ArrowUpRight size={15} aria-hidden="true" /></Link>
            <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center rounded-full border border-[#25d366] px-4 py-3 text-xs font-extrabold uppercase tracking-wide text-[#4ade80]">WhatsApp</a>
          </div>
        </nav>
      </div>
    </header>
  );
}
