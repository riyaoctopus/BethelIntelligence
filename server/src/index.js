import express from 'express';
import compression from 'compression';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import 'dotenv/config';

import { content, properties, projects, newLaunches, resale, faq, insights } from './data.js';
import { sendMail } from './mailer.js';
import { loadTemplate, metaFor, renderPage, robotsTxt, sitemapXml, SITE_URL } from './seo.js';
import { llmsTxt } from './aeo.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..', '..');
const clientDist = path.join(root, 'client', 'dist');
const publicDir = path.join(root, 'client', 'public');

const app = express();
const PORT = process.env.PORT || 3001;

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(
  helmet({
    contentSecurityPolicy: false, // pages embed Google Maps and remote property photos
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(compression());
app.use(cors({ origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : true }));
app.use(express.json({ limit: '50kb' }));

// ---------------------------------------------------------------------------
// JSON API (content lives in server/data/*.json - there is no database)
// ---------------------------------------------------------------------------
const api = express.Router();

api.get('/content', (_req, res) => res.json(content));

// Slim version of a post for list/grid pages (no full body)
const card = ({ html, ...rest }) => rest;

api.get('/properties', (req, res) => {
  const { type, category, q } = req.query;
  let list = properties;
  if (type) list = list.filter((p) => p.types.includes(type));
  if (category) list = list.filter((p) => p.categories.some((c) => c.slug === category));
  if (q) {
    const term = String(q).toLowerCase();
    list = list.filter((p) => `${p.title} ${p.summary} ${p.categories.map((c) => c.name).join(' ')}`.toLowerCase().includes(term));
  }
  res.json(list.map(card));
});

api.get('/properties/:slug', (req, res) => {
  const found = properties.find((p) => p.slug === req.params.slug);
  if (!found) return res.status(404).json({ error: 'Not found' });
  const related = properties
    .filter((p) => p.slug !== found.slug && p.categories.some((c) => found.categories.some((f) => f.slug === c.slug)))
    .slice(0, 3)
    .map(card);
  res.json({ ...found, related });
});

// Locations (categories) with counts, per section
api.get('/categories', (req, res) => {
  const { type } = req.query;
  const map = new Map();
  for (const p of properties) {
    if (type && !p.types.includes(type)) continue;
    for (const c of p.categories) {
      const e = map.get(c.slug) || { ...c, count: 0 };
      e.count += 1;
      map.set(c.slug, e);
    }
  }
  res.json([...map.values()].sort((a, b) => a.name.localeCompare(b.name)));
});

api.get('/projects', (_req, res) => res.json(projects));
api.get('/projects/:slug', (req, res) => {
  const found = projects.find((p) => p.slug === req.params.slug);
  if (!found) return res.status(404).json({ error: 'Not found' });
  res.json(found);
});

// New launch properties (shown under "New Launch Properties" in the header)
api.get('/new-launches', (_req, res) => res.json(newLaunches));
api.get('/new-launches/:slug', (req, res) => {
  const found = newLaunches.find((p) => p.slug === req.params.slug || p.id === req.params.slug);
  if (!found) return res.status(404).json({ error: 'Not found' });
  res.json(found);
});

// Resale homes
api.get('/resale', (_req, res) => res.json(resale));
api.get('/resale/:slug', (req, res) => {
  const found = resale.items.find((p) => p.slug === req.params.slug);
  if (!found) return res.status(404).json({ error: 'Not found' });
  const related = resale.items
    .filter((p) => p.id !== found.id && !p.sold && p.kind === found.kind && p.photos.length)
    .sort((a, b) => Math.abs(a.price - found.price) - Math.abs(b.price - found.price))
    .slice(0, 3);
  res.json({ ...found, imageBase: resale.imageBase, related });
});

api.get('/faq', (_req, res) => res.json(faq));
api.get('/insights', (_req, res) => res.json(insights));
api.get('/insights/:slug', (req, res) => {
  const found = insights.find((a) => a.slug === req.params.slug);
  if (!found) return res.status(404).json({ error: 'Not found' });
  res.json(found);
});

// Forms: sent to the company inbox by email (no database).
const formLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false });
const clean = (v, max = 2000) => String(v ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max);
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

api.post('/contact', formLimiter, async (req, res) => {
  const { name, email, phone, message, source, website } = req.body || {};
  if (website) return res.json({ ok: true }); // honeypot - bots fill this in
  const data = { name: clean(name, 120), email: clean(email, 160), phone: clean(phone, 40), message: clean(message, 3000), source: clean(source, 200) };
  if (!data.name || !data.phone) return res.status(400).json({ error: 'Please enter your name and phone number.' });
  if (data.email && !emailRe.test(data.email)) return res.status(400).json({ error: 'Please enter a valid email address.' });
  try {
    await sendMail({
      subject: `New enquiry from ${data.name}${data.source ? ` - ${data.source}` : ''}`,
      replyTo: data.email || undefined,
      text: `Name: ${data.name}\nPhone: ${data.phone}\nEmail: ${data.email || '-'}\nPage: ${data.source || '-'}\n\nMessage:\n${data.message || '-'}`,
    });
    res.json({ ok: true });
  } catch (err) {
    console.error('[contact] mail failed:', err.message);
    res.status(502).json({ error: 'We could not send your message right now. Please call or WhatsApp us.' });
  }
});

api.post('/newsletter', formLimiter, async (req, res) => {
  const email = clean(req.body?.email, 160);
  if (!emailRe.test(email)) return res.status(400).json({ error: 'Please enter a valid email address.' });
  try {
    await sendMail({ subject: 'New newsletter subscriber', text: `Please add this address to the newsletter list:\n${email}` });
    res.json({ ok: true });
  } catch (err) {
    console.error('[newsletter] mail failed:', err.message);
    res.status(502).json({ error: 'Could not subscribe right now. Please try again later.' });
  }
});

api.use((_req, res) => res.status(404).json({ error: 'Not found' }));
// Content changes rarely: let browsers and CDNs reuse API answers for a few minutes (POST/forms are not cached)
app.use('/api', (req, res, next) => {
  if (req.method === 'GET') res.set('Cache-Control', 'public, max-age=300, stale-while-revalidate=86400');
  next();
}, api);

// ---------------------------------------------------------------------------
// Static files + single-page-app fallback (production)
// ---------------------------------------------------------------------------
// Photos and videos are served from client/public/uploads so they are never copied twice
// Serve a pre-made .webp twin (file.jpg.webp, made by scripts/optimize-images.py) to browsers that accept WebP.
// Same URL, so no content has to change; Vary keeps caches correct.
const webpTwin = (base) => (req, res, next) => {
  if (!/\.(jpe?g|png)$/i.test(req.path) || !/image\/webp/.test(req.headers.accept || '')) return next();
  const file = path.join(base, decodeURIComponent(req.path));
  if (!file.startsWith(base)) return next();
  fs.access(file + '.webp', (err) => {
    if (err) return next();
    res.set({ 'Content-Type': 'image/webp', Vary: 'Accept', 'Cache-Control': 'public, max-age=2592000, immutable' });
    res.sendFile(file + '.webp');
  });
};
app.use('/uploads', webpTwin(path.join(publicDir, 'uploads')));
app.use('/images', webpTwin(path.join(publicDir, 'images')));
app.use('/uploads', express.static(path.join(publicDir, 'uploads'), { maxAge: '30d', immutable: true }));
app.use('/images', express.static(path.join(publicDir, 'images'), { maxAge: '30d', immutable: true }));
if (fs.existsSync(clientDist)) {
  app.use('/assets', express.static(path.join(clientDist, 'assets'), { maxAge: '1y', immutable: true }));
  app.use(express.static(clientDist, { maxAge: '1h', index: false }));
  loadTemplate(path.join(clientDist, 'index.html'));
  app.get('/robots.txt', (_req, res) => res.type('text/plain').send(robotsTxt()));
  app.get('/llms.txt', (_req, res) => res.type('text/plain').send(llmsTxt(SITE_URL)));
  app.get('/sitemap.xml', (_req, res) => res.type('application/xml').send(sitemapXml()));
  // Every page gets its own title, description, canonical, social tags and structured data in the raw HTML
  app.get('*', (req, res) => {
    const meta = metaFor(req.path);
    res.status(meta ? 200 : 404).set('Cache-Control', 'no-cache').type('html').send(renderPage(meta));
  });
} else {
  app.get('/', (_req, res) => res.type('text').send('Bethel Associates API is running. Build the client (npm run build) or run npm run dev.'));
}

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong.' });
});

app.listen(PORT, () => console.log(`Bethel Associates server listening on http://localhost:${PORT}`));
