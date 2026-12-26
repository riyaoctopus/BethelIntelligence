// What search engines and AI answer engines read without running JavaScript: a plain-HTML copy of each page's own
// content, page-specific structured data, and /llms.txt. Everything here comes from server/data, nothing is invented.
import { content, projects, newLaunches, properties, faq, insights, resale } from './data.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const plain = (html) => String(html ?? '')
  .replace(/<(script|style|iframe|video)[\s\S]*?<\/\1>/gi, ' ')
  .replace(/<\/(p|div|h\d|li|tr)>|<br\s*\/?>/gi, '\n')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#8217;|&rsquo;/g, '’').replace(/&#8211;|&ndash;/g, '–')
  .split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter((l) => l && l !== 'Gallery');

const h1 = (t) => `<h1>${esc(t)}</h1>`;
const h2 = (t) => `<h2>${esc(t)}</h2>`;
const p = (t) => (t ? `<p>${esc(t)}</p>` : '');
const ul = (items) => (items.filter(Boolean).length ? `<ul>${items.filter(Boolean).map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : '');
const links = (items) => `<ul>${items.map(([href, text]) => `<li><a href="${esc(href)}">${esc(text)}</a></li>`).join('')}</ul>`;
const facts = (rows) => ul(rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`));

// every readable sentence in a block of page content (file paths and web addresses left out)
const words = (node, out = []) => {
  if (typeof node === 'string') { if (/\s/.test(node) && !/^(https?:|\/)/.test(node)) out.push(...plain(node)); }
  else if (node && typeof node === 'object') Object.values(node).forEach((v) => words(v, out));
  return out;
};
const prose = (node) => [...new Set(words(node))].map(p).join('');

const projectList = Object.values(projects);
const postPath = (x) => (x.types.includes('property') ? `/property/${x.slug}` : `/our-projects/${x.slug}`);
const contactBlock = () => h2('Contact Bethel Associates') + facts([['Address', content.site.address], ['Phone', content.site.phone], ['Email', content.site.email], ['K-RERA agent registration', content.site.rera], ['GSTIN', content.site.gstin]]);

const services = () => h2('Services') + `<ul>${content.services.map((s) => `<li><a href="${esc(s.to)}">${esc(s.title)}</a>: ${esc(s.text)}</li>`).join('')}</ul>`;

function body(path, meta) {
  const c = content;
  let m;
  if (path === '/') return h1(meta.title) + p(c.site.intro) + services()
    + h2('New launch properties') + links(newLaunches.slice(0, 20).map((n) => [`/new-launch-properties/${n.slug}`, `${n.name}, ${n.locality || n.location}`]))
    + h2('About') + prose({ ...c.home, event: undefined });
  if (path === '/about-us') return h1('About Bethel Associates') + prose(c.about);
  if (path === '/contact-us') return h1('Contact Us') + p(meta.description);
  if (path === '/faq') return h1('Frequently asked questions') + faq.map((g) => h2(g.title) + g.items.map((i) => `<h3>${esc(i.q)}</h3>${p(i.a)}`).join('')).join('');
  if (path === '/insights') return h1('Real estate insights') + links(insights.map((a) => [`/insights/${a.slug}`, a.title]));
  if ((m = path.match(/^\/insights\/(.+)$/))) {
    const a = insights.find((x) => x.slug === m[1]);
    if (a) return h1(a.title) + p(a.intro) + (a.sections || []).map((s) => h2(s.h) + (s.p || []).map(p).join('') + ul(s.list || [])).join('') + prose({ takeaway: a.takeaway });
  }
  if (path === '/property' || path === '/our-projects') {
    const type = path === '/property' ? 'property' : 'project';
    return h1(path === '/property' ? 'Property for sale in Bangalore' : 'Our projects') + p(meta.description) + links(properties.filter((x) => x.types.includes(type)).map((x) => [postPath(x), x.title]));
  }
  if ((m = path.match(/^\/(?:property|our-projects)\/(.+)$/))) {
    const x = properties.find((i) => i.slug === m[1]);
    if (x) return h1(x.title) + facts([['Location', x.categories.map((k) => k.name).join(', ')]]) + plain(x.html).map(p).join('');
  }
  if (path === '/new-launch-properties') return h1('New launch properties in Bangalore') + p(meta.description) + links(newLaunches.map((n) => [`/new-launch-properties/${n.slug}`, `${n.name} by ${n.developer}, ${n.locality || n.location} – ${n.priceLabel || 'price on request'}`]));
  if ((m = path.match(/^\/new-launch-properties\/(.+)$/))) {
    const n = newLaunches.find((x) => x.slug === m[1]);
    if (n) return h1(n.name) + p(n.description) + facts([['Developer', n.developer], ['Location', n.location], ['Price', n.priceLabel], ['Configuration', [].concat(n.bhk || []).join(', ')], ['Status', n.status], ['Possession', n.possession], ['Land area', n.landArea], ['Total units', n.totalUnits], ['RERA number', n.reraNo]]) + ul([].concat(n.highlights || []).filter((v) => typeof v === 'string'));
  }
  if (path === '/resale-properties') return h1('Resale properties in Bangalore') + links(resale.items.map((r) => [`/resale-properties/${r.slug}`, `${r.title}, ${r.locality} – ${r.priceLabel}`]));
  if ((m = path.match(/^\/resale-properties\/(.+)$/))) {
    const r = resale.items.find((x) => x.slug === m[1]);
    if (r) return h1(r.title) + facts([['Address', r.address], ['Price', r.priceLabel], ['Type', r.propertyType || r.kind], ['Bedrooms', r.beds], ['Bathrooms', r.baths], ['Area (sq ft)', r.areaSqft], ['Facing', r.facing], ['Furnishing', r.furnishing]]) + plain(r.description).map(p).join('');
  }
  const pr = projectList.find((x) => `/${x.slug}` === path);
  if (pr) return h1(pr.title) + facts([['Location', pr.location]]) + p(pr.intro) + prose({ about: pr.aboutText, facts: pr.facts }) + ul([].concat(pr.amenities || []).filter((v) => typeof v === 'string'));
  if (path === '/clients') return h1('Our services') + services();
  if (path === '/home-loans') return h1('Home loans') + prose(c.loans);
  if (path === '/ups-batteries') return h1('UPS and batteries') + prose(c.ups);
  return h1(meta.title) + p(meta.description);
}

// Hidden from sight (React replaces it as soon as the page starts), readable by crawlers and screen readers
export const snapshot = (meta, nav) => `<div class="sr-only">${body(meta.path, meta)}${contactBlock()}<nav>${nav}</nav></div>`;

// Structured data that depends on the page: breadcrumbs, articles and listings
export function pageLd(meta, siteUrl, image) {
  const out = [];
  const parts = meta.path.split('/').filter(Boolean);
  const url = siteUrl + meta.path;
  const name = meta.title.split(' | ')[0];
  const sections = { property: 'Property', 'our-projects': 'Our Projects', 'new-launch-properties': 'New Launch Properties', 'resale-properties': 'Resale Properties', insights: 'Insights' };
  if (parts.length) {
    const trail = [['Home', siteUrl + '/']];
    if (parts.length === 2 && sections[parts[0]]) trail.push([sections[parts[0]], `${siteUrl}/${parts[0]}`]);
    trail.push([name, url]);
    out.push({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: trail.map(([n, item], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item })) });
  }
  if (meta.article) out.push({ '@context': 'https://schema.org', '@type': 'Article', headline: name, description: meta.description, image, mainEntityOfPage: url, author: { '@id': siteUrl + '/#business' }, publisher: { '@id': siteUrl + '/#business' } });
  const r = parts[0] === 'resale-properties' && resale.items.find((x) => x.slug === parts[1]);
  if (r) out.push({ '@context': 'https://schema.org', '@type': 'RealEstateListing', name: r.title, url, image, description: meta.description, offers: r.price > 0 ? { '@type': 'Offer', price: r.price, priceCurrency: 'INR', seller: { '@id': siteUrl + '/#business' } } : undefined });
  return out;
}

// A short, factual map of the site for AI assistants (https://llmstxt.org)
export function llmsTxt(siteUrl) {
  const s = content.site;
  const link = (path, text) => `- [${text}](${siteUrl}${path})`;
  return [
    `# ${s.name}`,
    `> Real estate consultancy and property management in Kammanahalli, Bangalore, established in 2005. Plots, houses, villas, apartments, new launches, resale homes and home loan assistance.`,
    '## Contact', `- Address: ${s.address}`, `- Phone and WhatsApp: ${s.phone}`, `- Email: ${s.email}`, `- K-RERA agent registration: ${s.rera}`, `- GSTIN: ${s.gstin}`,
    content.about.founder ? `- Founder: ${content.about.founder.name}` : '',
    '## Main pages',
    link('/about-us', 'About the company'), link('/property', 'Property for sale'), link('/new-launch-properties', 'New launch properties'), link('/resale-properties', 'Resale properties'), link('/our-projects', 'Our projects'), link('/faq', 'Frequently asked questions'), link('/contact-us', 'Contact'),
    '## Services', ...content.services.map((x) => `- [${x.title}](${siteUrl}${x.to}): ${x.text}`),
    '## Buyer guides', ...insights.map((a) => `${link(`/insights/${a.slug}`, a.title)}: ${a.excerpt}`),
  ].filter(Boolean).join('\n') + '\n';
}
