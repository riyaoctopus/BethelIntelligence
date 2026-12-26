import fs from 'node:fs';
import { snapshot, pageLd } from './aeo.js';
import { content, projects, newLaunches, properties, faq, insights, resale } from './data.js';

// Public address of the site. Set SITE_URL in the server environment when the domain is known.
export const SITE_URL = (process.env.SITE_URL || 'https://bethelhomes.in').replace(/\/+$/, '');
const NAME = 'Bethel Associates';
const DEFAULT_DESC = 'Bethel Associates - Estate agents and property management in Kammanahalli, Bangalore since 2005. Plots, apartments, villas, new launch properties, home loans and professional services.';
const DEFAULT_IMAGE = '/uploads/2023/08/Bethel-Associates-logo_page-0001.jpg';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const clip = (s, n = 160) => { const t = String(s ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t; };
const abs = (u) => (!u ? SITE_URL + DEFAULT_IMAGE : /^https?:\/\//i.test(u) ? u : SITE_URL + (u.startsWith('/') ? u : '/' + u));

const STATIC = {
  '/': { title: `${NAME} – A Home Changes Everything | Real Estate in Kammanahalli, Bangalore`, description: DEFAULT_DESC },
  '/about-us': { title: `About Us | ${NAME}`, description: 'Established in 2005, Bethel Associates in Kammanahalli, Bangalore is a trusted real estate consultant for plots, apartments, villas and property management.' },
  '/contact-us': { title: `Contact Us | ${NAME}`, description: 'Contact Bethel Associates, 218, 1st Cross, Arogyappa Layout, Kammanahalli, Bangalore 560084. Call, WhatsApp or send an enquiry for plots, apartments and villas.' },
  '/property': { title: `Property for Sale in Bangalore | ${NAME}`, description: 'Browse plots, houses, villas and apartments for sale in Bangalore with Bethel Associates, Kammanahalli.' },
  '/our-projects': { title: `Our Projects | ${NAME}`, description: 'Explore the projects we represent in Bangalore, including Lodha, Godrej, Arvind and Brigade developments.' },
  '/new-launch-properties': { title: `New Launch Properties in Bangalore | ${NAME}`, description: 'Latest new launch apartments, villas and plots across Bengaluru, with prices, configurations, possession dates and RERA details.' },
  '/resale-properties': { title: `Resale Properties in Bangalore | ${NAME}`, description: 'Resale apartments, villas and plots in Bangalore with photos, price and size. Search by locality, budget and BHK.' },
  '/faq': { title: `FAQ – Property, Home Loan & Service Questions | ${NAME}`, description: 'Answers to common questions about buying plots, apartments and villas in Bangalore, khata, RERA, home loans, new launches and our services.' },
  '/insights': { title: `Insights – Real Estate Guides for Bangalore Buyers | ${NAME}`, description: 'Practical guides on khata, RERA, documents to verify, home loans, plots versus apartments, new launches and power backup from Bethel Associates.' },
  '/clients': { title: `Our Services | ${NAME}`, description: 'Home loans, UPS and batteries, constructions, interior designing and more real estate services under one roof from Bethel Associates.' },
  '/home-loans': { title: `Home Loans | ${NAME}`, description: 'Get help with home loans from leading banks and housing finance partners through Bethel Associates in Bangalore.' },
  '/ups-batteries': { title: `UPS & Batteries | ${NAME}`, description: 'UPS, inverters and batteries supply and service in Bangalore from Bethel Associates.' },
  '/constructions': { title: `Constructions | ${NAME}`, description: 'Residential and commercial construction services in Bangalore from Bethel Associates.' },
  '/interior-designing': { title: `Interior Designing | ${NAME}`, description: 'Interior designing for homes and offices in Bangalore from Bethel Associates.' },
};

const asList = (v) => (Array.isArray(v) ? v : Object.values(v || {}));
const projectList = asList(projects);
const projectBySlug = new Map(projectList.map((p) => [p.slug, p]));

// Resolve the SEO data for a URL path. Returns null when the path is not a real page.
export function metaFor(pathname) {
  const p = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  if (STATIC[p]) return { ...STATIC[p], path: p };
  let m;
  if ((m = p.match(/^\/property\/([^/]+)$/)) || (m = p.match(/^\/our-projects\/([^/]+)$/))) {
    const post = properties.find((x) => x.slug === m[1]);
    if (post) {
      // a post listed in both sections has one preferred address
      const canonical = post.types.includes('property') ? `/property/${post.slug}` : p;
      return { title: `${post.title} | ${NAME}`, description: clip(post.summary || post.title), image: post.image, path: p, canonical };
    }
  }
  if ((m = p.match(/^\/resale-properties\/([^/]+)$/))) {
    const r = resale.items.find((x) => x.slug === m[1]);
    if (r) return { title: `${r.title} – Resale in ${r.locality} | ${NAME}`, description: clip(`${r.title} for sale in ${r.locality}, ${r.priceLabel}.`), image: r.photos[0] ? `${resale.imageBase}${r.id}?attachment_id=${r.photos[0]}` : undefined, path: p };
  }
  if ((m = p.match(/^\/insights\/([^/]+)$/))) {
    const a = insights.find((x) => x.slug === m[1]);
    if (a) return { title: `${a.title} | ${NAME}`, description: clip(a.excerpt), image: a.image, path: p, article: true };
  }
  if ((m = p.match(/^\/new-launch-properties\/([^/]+)$/))) {
    const n = newLaunches.find((x) => x.slug === m[1]);
    if (n) return { title: `${n.name} ${n.locality ? 'in ' + n.locality : ''} | ${NAME}`.replace(/\s+/g, ' '), description: clip(n.description || `${n.name} by ${n.developer}, ${n.location}. ${n.priceLabel || ''}`), image: n.image, path: p };
  }
  if ((m = p.match(/^\/([^/]+)$/)) && projectBySlug.has(m[1])) {
    const pr = projectBySlug.get(m[1]);
    return { title: `${pr.title}${pr.location ? ' – ' + pr.location : ''} | ${NAME}`, description: clip(pr.intro || pr.aboutText || pr.title), image: (pr.heroImgs && pr.heroImgs[0]) || undefined, path: p };
  }
  if (/^\/category\/[^/]+$/.test(p)) return { title: `${decodeURIComponent(p.split('/')[2]).replace(/-/g, ' ')} properties | ${NAME}`, description: DEFAULT_DESC, path: p };
  if (/^\/\d{4}\/\d{2}\/\d{2}\/[^/]+$/.test(p) || p === '/home') return { title: `${NAME}`, description: DEFAULT_DESC, path: p, noindex: true };
  return null;
}

function jsonLd() {
  const site = content.site || {};
  const social = Array.isArray(site.social) ? site.social.map((s) => (typeof s === 'string' ? s : s.url || s.href)).filter(Boolean) : [];
  return {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    '@id': SITE_URL + '/#business',
    founder: content.about?.founder ? { '@type': 'Person', name: content.about.founder.name, jobTitle: content.about.founder.role } : undefined,
    taxID: content.site?.gstin,
    identifier: content.site?.rera ? { '@type': 'PropertyValue', name: 'Karnataka RERA agent registration', value: content.site.rera } : undefined,
    knowsAbout: (content.services || []).map((s) => s.title),
    hasMap: content.site?.map,
    name: NAME,
    url: SITE_URL + '/',
    logo: SITE_URL + DEFAULT_IMAGE,
    image: SITE_URL + DEFAULT_IMAGE,
    description: DEFAULT_DESC,
    foundingDate: '2005',
    telephone: site.tel || site.phone || undefined,
    email: site.email || undefined,
    address: { '@type': 'PostalAddress', streetAddress: '218, 1st Cross, Arogyappa Layout, Kammanahalli', addressLocality: 'Bengaluru', addressRegion: 'Karnataka', postalCode: '560084', addressCountry: 'IN' },
    areaServed: 'Bengaluru',
    sameAs: social.length ? social : undefined,
  };
}

const faqLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faq.flatMap((g) => g.items).map((it) => ({ '@type': 'Question', name: it.q, acceptedAnswer: { '@type': 'Answer', text: it.a } })),
});

const safeJson = (d) => JSON.stringify(d).replace(/</g, '\\u003c');
const HERO = ['/uploads/2023/10/805e692de06d600492bbb078b76cd158-scaled.jpg', '/uploads/2023/11/real-estate-banner-1920-x-750-px-1920-x-1080-px.png'];

let template = null;
export function loadTemplate(file) { template = fs.readFileSync(file, 'utf8'); }

// Fill the page's <head> so crawlers and link previews that do not run JavaScript still get the right tags.
export function renderPage(meta) {
  const m = meta || { title: `Page not found | ${NAME}`, description: DEFAULT_DESC, path: '/', noindex: true };
  const url = SITE_URL + (m.canonical || m.path);
  const img = abs(m.image);
  const tags = [
    `<title>${esc(m.title)}</title>`,
    `<meta name="description" content="${esc(m.description)}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    m.noindex ? '<meta name="robots" content="noindex, follow" />' : '<meta name="robots" content="index, follow, max-image-preview:large" />',
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${NAME}" />`,
    `<meta property="og:title" content="${esc(m.title)}" />`,
    `<meta property="og:description" content="${esc(m.description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(img)}" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(m.title)}" />`,
    `<meta name="twitter:description" content="${esc(m.description)}" />`,
    `<meta name="twitter:image" content="${esc(img)}" />`,
    `<script type="application/ld+json">${JSON.stringify(jsonLd()).replace(/</g, '\\u003c')}</script>`,
    ...[...(m.path === '/faq' ? [faqLd()] : []), ...(m.noindex ? [] : pageLd(m, SITE_URL, img))].map((d) => `<script type="application/ld+json">${safeJson(d)}</script>`),
    // page content the app would otherwise fetch after loading
    `<script>window.__DATA__={"/api/content":${safeJson(content)}}</script>`,
    // start the first hero pictures early
    ...(m.path === '/' && meta ? HERO.map((h) => `<link rel="preload" as="image" href="${h}" />`) : []),
  ].filter(Boolean).join('\n    ');
  const nav = [['/', 'Home'], ['/about-us', 'About Us'], ['/property', 'Property'], ['/new-launch-properties', 'New Launch Properties'], ['/resale-properties', 'Resale Properties'], ['/our-projects', 'Our Projects'], ['/clients', 'Services'], ['/insights', 'Insights'], ['/faq', 'FAQ'], ['/contact-us', 'Contact Us']]
    .map(([h, t]) => `<a href="${h}">${t}</a>`).join(' ');
  return template
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/<meta name="description"[^>]*>\s*/, '')
    .replace('</head>', () => `    ${tags}\n  </head>`)
    .replace('<div id="root"></div>', () => `<div id="root">${snapshot(m, nav)}</div>`);
}

export function robotsTxt() {
  return `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
}

export function sitemapXml() {
  const urls = new Map();
  const add = (loc, lastmod, priority) => urls.set(loc, { lastmod, priority });
  for (const k of Object.keys(STATIC)) add(k, undefined, k === '/' ? '1.0' : '0.8');
  for (const a of insights) add('/insights/' + a.slug, undefined, '0.6');
  for (const p of projectList) add('/' + p.slug, undefined, '0.7');
  for (const n of newLaunches) add('/new-launch-properties/' + n.slug, undefined, '0.7');
  for (const r of resale.items) if (!r.sold) add('/resale-properties/' + r.slug, r.updatedAt || undefined, '0.6');
  for (const p of properties) add((p.types || [p.type]).includes('project') && !(p.types || []).includes('property') ? '/our-projects/' + p.slug : '/property/' + p.slug, p.date ? String(p.date).slice(0, 10) : undefined, '0.6');
  const body = [...urls].map(([loc, v]) => `  <url><loc>${esc(SITE_URL + loc)}</loc>${v.lastmod ? `<lastmod>${v.lastmod}</lastmod>` : ''}<priority>${v.priority}</priority></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}
