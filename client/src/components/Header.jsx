import { useCallback, useEffect, useRef, useState, useLayoutEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ArrowRight, ArrowUpRight, BatteryCharging, Briefcase, Building2, ChevronDown, Hammer, Home, Info, KeyRound, Landmark, MapPin, Menu, Sofa, Sparkles, X, BookOpen, HelpCircle,
} from 'lucide-react';
import { useContent } from '../context/ContentContext.jsx';
import { useApi } from '../lib/api.js';

const SERVICE_ICONS = { landmark: Landmark, battery: BatteryCharging, hammer: Hammer, sofa: Sofa };

// Which top-level item a URL belongs to (so project pages light up "Our Projects", etc.)
function activeKeyFor(pathname, projectSlugs) {
  const p = pathname.replace(/\/+$/, '') || '/';
  if (p === '/') return 'home';
  if (p === '/about-us') return 'about';
  if (p.startsWith('/property') || p.startsWith('/new-launch-properties') || p.startsWith('/resale-properties') || p === '/our-projects' || projectSlugs.includes(p.slice(1))) return 'properties';
  if (p === '/clients' || ['/ups-batteries', '/home-loans', '/constructions', '/interior-designing'].includes(p)) return 'services';
  if (p.startsWith('/insights')) return 'insights';
  if (p === '/faq') return 'faq';
  if (p === '/contact-us') return 'contact';
  return '';
}

// transparent-background logo, so it blends into the bar whether it is white or frosted
const LOGO = '/uploads/2023/08/Bethel-Associates-logo.png';
import { lockScroll } from '../lib/scrollLock.js';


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
  const menuRef = useRef(null);

  const projectList = projects || [];
  const projectItems = projectList.map((p) => ({ label: p.navLabel || p.title, to: `/${p.slug}`, img: (p.heroImgs && (p.heroImgs[1] || p.heroImgs[0])) || '', place: p.location, tag: p.tag }));
  const propertyItems = [
    { key: 'property', label: 'Our Property', to: '/property', place: 'Plots, houses & apartments', img: '/uploads/2023/10/g3-1.jpg', icon: Building2 },
    { key: 'launch', label: 'New Launch Properties', to: '/new-launch-properties', place: 'Latest launches across Bengaluru', img: '/uploads/2023/11/b3-1400w.webp', icon: Sparkles, badge: 'New' },
    { key: 'resale', label: 'Resale Properties', to: '/resale-properties', place: 'Ready homes with real photos', img: '/uploads/2023/10/g1-1.jpg', icon: KeyRound, chip: 'Resale' },
    { key: 'projects', label: 'Our Projects', to: '/our-projects', place: 'Lodha, Godrej, Arvind & more', img: projectItems[0]?.img || '/uploads/2023/10/g1-1.jpg', icon: Landmark },
  ];
  const serviceItems = mainServices.map((m) => ({ label: m.title, to: m.to, img: m.image, icon: SERVICE_ICONS[m.icon] || Briefcase }));
  const activeKey = activeKeyFor(pathname, projectList.map((p) => p.slug));
  // each item is filled in place (no moving highlight): orange fill = current page, white fill = hovered
  const state = (key) => (activeKey === key ? 'active' : hoverKey === key ? 'hover' : 'idle');
  // text-only menu: serif links; the current page is gradient text, and it and hover get a gradient dot; other links fade on hover on the bar's edge
  const liCls = (key) => `nav-item relative flex items-center ${activeKey === key ? 'nav-on' : ''}`;
  const textCls = (key) => (activeKey === key ? 'nav-grad-text' : 'text-brand-800');
  const ico = () => null;

  // centre the wide Properties panel under its link, but never past the screen edges
  useLayoutEffect(() => {
    const place = () => {
      const el = menuRef.current;
      if (!el?.parentElement) return;
      const li = el.parentElement.getBoundingClientRect();
      const vw = document.documentElement.clientWidth;
      const w = Math.min(720, vw - 32);
      const left = Math.min(Math.max(li.left + li.width / 2 - w / 2, 16), vw - 16 - w);
      el.style.width = `${w}px`;
      el.style.left = `${left - li.left}px`;
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [openKey]);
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
  useEffect(() => {
    if (!mobile) return undefined;
    const key = (e) => e.key === 'Escape' && setMobile(false);
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [mobile]);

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

  return (
    <header className="sticky top-0 z-50">
      {/* brand strip */}
      <div className="hdr-strip h-[3px] w-full" aria-hidden="true" />

      <div className="relative">
        {/* one frosted layer behind the bar */}
        <div
          className={`pointer-events-none absolute inset-0 -z-10 transition-colors duration-300 ${scrolled ? 'bg-white/65 backdrop-blur-xl backdrop-saturate-150' : 'bg-white'}`}
          aria-hidden="true"
        />
        <div className={`container-x flex items-stretch justify-between gap-4 transition-all duration-300 ${scrolled ? 'h-[3.75rem]' : 'h-[4.5rem]'}`}>
          <Link to="/" aria-label={`${site.name} home`} className="group flex shrink-0 items-center self-center">
            <img src={LOGO} alt={site.name} className={`w-auto object-contain transition-all duration-300 group-hover:scale-105 ${scrolled ? 'h-11' : 'h-14'}`} />
          </Link>

          {/* Desktop navigation: centred menu with a dot marker, Contact button at the end */}
          <nav className="hidden flex-1 items-stretch gap-3 min-[1100px]:flex" aria-label="Main navigation">
            <div className="mx-auto flex items-stretch">
            <ul
              ref={navRef}
              onMouseLeave={leaveNav}
              className="nav-list relative flex items-stretch gap-0.5 xl:gap-1"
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
                <div ref={menuRef} className={`absolute top-full z-50 pt-5 transition duration-300 ${openKey === 'properties' ? 'visible translate-y-0 scale-100 opacity-100' : 'invisible -translate-y-3 scale-95 opacity-0'}`} style={{ transformOrigin: 'top center' }}>
                  <div className="overflow-hidden rounded-[1.75rem] border border-brand-100 bg-[linear-gradient(145deg,#cfdfff_0%,#e9eeff_45%,#ffdcba_100%)] shadow-[0_30px_70px_-15px_rgb(11_26_61/0.45)]">
                    <div className="flex items-center justify-between gap-4 px-5 pt-4">
                      <div className="min-w-0">
                        <p className="text-[0.62rem] font-extrabold uppercase tracking-[0.2em] text-accent-600">Find your place</p>
                        <p className="mt-0.5 font-display text-lg font-bold leading-tight text-brand-900">Properties, launches, resale &amp; projects</p>
                      </div>
                      <span className="h-1 w-14 shrink-0 rounded-full bg-gradient-to-r from-brand-700 to-accent-500" aria-hidden="true" />
                    </div>
                    <ul className="grid grid-cols-4 gap-2.5 p-3">
                      {['property', 'launch', 'resale', 'projects'].map((key, i) => {
                        const it = propertyItems.find((x) => x.key === key);
                        const chip = it.badge || it.chip;
                        return (
                          <li key={it.to} style={{ transitionDelay: openKey === 'properties' ? `${60 + i * 60}ms` : '0ms' }} className={`min-w-0 transition duration-300 ${openKey === 'properties' ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'}`}>
                            <Link to={it.to} className="group flex h-full flex-col rounded-2xl border border-white bg-white/85 p-1.5 shadow-sm transition hover:border-accent-500 hover:shadow-lg">
                              <span className="relative block aspect-[3/2] overflow-hidden rounded-xl bg-brand-100">
                                <img src={it.img} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                                {chip && <span className={`absolute right-1.5 top-1.5 rounded-full px-2 py-0.5 text-[0.55rem] font-extrabold uppercase tracking-wider shadow ${it.badge ? 'bg-gradient-to-r from-accent-500 to-amber-400 text-white' : 'bg-white text-brand-800'}`}>{chip}</span>}
                              </span>
                              <span className="block px-1 pb-1 pt-2">
                                <span className="block min-h-[2.1rem] font-display text-[0.82rem] font-bold leading-tight text-brand-900 transition group-hover:text-accent-600">{it.label}</span>
                                <span className="mt-1 block text-[0.68rem] leading-snug text-slate-500">{it.place}</span>
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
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
                <div className={`absolute left-1/2 top-full z-50 w-[27rem] -translate-x-1/2 pt-5 transition duration-300 ${openKey === 'services' ? 'visible translate-y-0 scale-100 opacity-100' : 'invisible -translate-y-3 scale-95 opacity-0'}`} style={{ transformOrigin: 'top center' }}>
                  <div className="overflow-hidden rounded-[1.75rem] border border-brand-100 bg-[linear-gradient(145deg,#cfdfff_0%,#e9eeff_45%,#ffdcba_100%)] shadow-[0_30px_70px_-15px_rgb(11_26_61/0.45)]">
                    <div className="px-5 pt-4">
                      <p className="text-[0.62rem] font-extrabold uppercase tracking-[0.2em] text-accent-600">What we do</p>
                      <p className="mt-0.5 font-display text-lg font-bold leading-tight text-brand-900">Services under one roof</p>
                    </div>
                    <ul className="grid grid-cols-2 gap-2.5 p-3">
                      {serviceItems.map((it, i) => {
                        const Icon = it.icon;
                        return (
                          <li key={it.to} style={{ transitionDelay: openKey === 'services' ? `${60 + i * 50}ms` : '0ms' }} className={`min-w-0 transition duration-300 ${openKey === 'services' ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'}`}>
                            <Link to={it.to} className="group flex h-full flex-col rounded-2xl border border-white bg-white/85 p-1.5 shadow-sm transition hover:border-accent-500 hover:shadow-lg">
                              <span className="block aspect-[3/2] overflow-hidden rounded-xl bg-brand-100">
                                {it.img && <img src={it.img} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />}
                              </span>
                              <span className="flex items-center gap-2 px-1 pb-0.5 pt-2">
                                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-700 transition group-hover:bg-accent-500 group-hover:text-white"><Icon size={14} aria-hidden="true" /></span>
                                <span className="min-w-0 text-[0.8rem] font-bold leading-tight text-brand-900 transition group-hover:text-accent-600">{it.label}</span>
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                    <Link to="/clients" className="group flex items-center justify-between border-t border-white bg-white/50 px-5 py-3 text-sm font-bold text-accent-600 transition hover:bg-accent-50">
                      View all services <ArrowRight size={15} className="transition group-hover:translate-x-1" aria-hidden="true" />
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

            <Link to="/contact-us" className="group inline-flex shrink-0 items-center gap-2 self-center whitespace-nowrap rounded-lg hdr-grad px-4 py-3 text-xs font-extrabold uppercase tracking-[0.06em] text-white xl:px-7">
              Contact Us
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </nav>

          <button
            type="button"
            className="grid h-11 w-11 place-items-center self-center rounded-xl bg-brand-50 text-brand-800 ring-1 ring-brand-100 transition hover:bg-accent-500 hover:text-white min-[1100px]:hidden"
            aria-expanded={mobile}
            aria-controls="mobile-menu"
            aria-label={mobile ? 'Close menu' : 'Open menu'}
            onClick={() => setMobile((v) => !v)}
          >
            {mobile ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* straight gradient line along the bottom edge */}
        <div className={`pointer-events-none absolute inset-x-0 top-full z-10 h-[2.5px] bg-[linear-gradient(90deg,#2b4c9b,#f28c28,#2b4c9b)]`} aria-hidden="true" />
      </div>

      {/* Mobile menu: a drawer that slides in from the right */}
      <div
        id="mobile-menu"
        className={`absolute inset-x-0 top-full overflow-hidden transition-[visibility] duration-300 min-[1100px]:hidden ${scrolled ? 'h-[calc(100dvh-3.95rem)]' : 'h-[calc(100dvh-4.7rem)]'} ${mobile ? 'visible' : 'invisible'}`}
      >
        <div onClick={() => setMobile(false)} className={`absolute inset-0 bg-[#0b1a3d]/55 transition-opacity duration-300 ${mobile ? 'opacity-100' : 'opacity-0'}`} aria-hidden="true" />
        <nav
          aria-label="Mobile navigation"
          onClick={(e) => e.target.closest('a') && setMobile(false)}
          className={`absolute inset-y-0 right-0 flex w-[min(22rem,calc(100%-3.25rem))] flex-col overflow-y-auto overscroll-contain bg-white shadow-[-20px_0_40px_rgb(11_26_61/0.3)] transition-transform duration-300 ease-out motion-reduce:transition-none ${mobile ? 'translate-x-0' : 'translate-x-full'}`}
        >
          <ul className="fade-list py-2">
            {[
              { key: 'home', to: '/', label: 'Home', icon: Home },
              { key: 'about', to: '/about-us', label: 'About Us', icon: Info },
              { key: 'properties', label: 'Properties', icon: Building2, items: propertyItems },
              { key: 'services', label: 'Services', icon: Briefcase, items: serviceItems },
              { key: 'insights', to: '/insights', label: 'Insights', icon: BookOpen },
              { key: 'faq', to: '/faq', label: 'FAQ', icon: HelpCircle },
            ].map((l) => {
              const on = activeKey === l.key;
              const Icon = l.icon;
              const rowCls = 'flex w-full items-center gap-3 px-4 py-2.5 text-left font-[Fraunces,Georgia,serif] text-lg font-semibold text-brand-800';
              const inner = (
                <>
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-[0.6rem] ${on ? 'bg-[linear-gradient(100deg,#f28c28,#e8692c_40%,#2b4c9b)] text-white' : 'bg-[#eef2fc] text-[#2b4c9b]'}`}><Icon size={18} aria-hidden="true" /></span>
                  <span className={on ? 'nav-grad-text' : ''}>{l.label}</span>
                  {on && <span className="h-2 w-2 shrink-0 rounded-full bg-gradient-to-r from-[#f28c28] to-[#2b4c9b]" aria-hidden="true" />}
                </>
              );
              return (
                <li key={l.key}>
                  {l.items ? (
                    <button type="button" aria-expanded={sub === l.key} onClick={() => setSub(sub === l.key ? '' : l.key)} className={rowCls}>
                      {inner}
                      <ChevronDown size={18} className={`ml-auto shrink-0 text-[#2b4c9b] transition-transform duration-300 ${sub === l.key ? 'rotate-180' : ''}`} aria-hidden="true" />
                    </button>
                  ) : (
                    <Link to={l.to} aria-current={on ? 'page' : undefined} className={rowCls}>{inner}</Link>
                  )}
                  {l.items && (
                    <div className={`grid transition-[grid-template-rows,visibility] duration-300 ${sub === l.key ? 'visible grid-rows-[1fr]' : 'invisible grid-rows-[0fr]'}`}>
                      <ul className="overflow-hidden">
                        {l.items.map((it) => (
                          <li key={it.to}>
                            <NavLink to={it.to} className={({ isActive }) => `flex items-center gap-2.5 py-2 pl-16 pr-4 text-[0.9rem] font-medium ${isActive ? 'text-[#e8692c]' : 'text-brand-800'}`}>
                              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-gradient-to-r from-[#f28c28] to-[#2b4c9b]" aria-hidden="true" />
                              <span className="min-w-0 flex-1">{it.label}</span>
                              {it.badge && <span className="rounded-full bg-accent-500 px-2 py-0.5 text-[0.58rem] font-bold uppercase tracking-wider text-white">{it.badge}</span>}
                            </NavLink>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <div className="mt-auto grid gap-2.5 p-4">
            <Link to="/contact-us" className="hdr-grad inline-flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-xs font-extrabold uppercase tracking-[0.06em] text-white">Contact Us <ArrowRight size={14} aria-hidden="true" /></Link>
            <a href={site.whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center rounded-lg border-[1.5px] border-[#1f9d55] px-4 py-3 text-xs font-extrabold uppercase tracking-[0.06em] text-[#15803d]">WhatsApp</a>
          </div>
        </nav>
      </div>
    </header>
  );
}
