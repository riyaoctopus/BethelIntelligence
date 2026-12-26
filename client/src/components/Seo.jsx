import { useEffect } from 'react';

const BASE = 'Bethel Associates';
// Sets the browser tab title (and description) for the current page.
const SITE = 'https://bethelhomes.in';
const setMeta = (attr, key, value) => {
  let m = document.querySelector(`meta[${attr}="${key}"]`);
  if (!m) { m = document.createElement('meta'); m.setAttribute(attr, key); document.head.appendChild(m); }
  m.content = value;
};
// Keeps the tab title, description, canonical URL and share tags in step with the current page (the server
// already sends the right ones in the first HTML for crawlers; this covers in-app navigation).
export default function Seo({ title, description, path }) {
  useEffect(() => {
    const full = title ? `${title} | ${BASE}` : `${BASE} – A Home Changes Everything`;
    document.title = full;
    setMeta('property', 'og:title', full);
    setMeta('name', 'twitter:title', full);
    if (description) {
      const d = description.slice(0, 160);
      setMeta('name', 'description', d);
      setMeta('property', 'og:description', d);
      setMeta('name', 'twitter:description', d);
    }
    let l = document.querySelector('link[rel="canonical"]');
    if (!l) { l = document.createElement('link'); l.rel = 'canonical'; document.head.appendChild(l); }
    const origin = (document.querySelector('meta[property="og:url"]')?.content || '').match(/^https?:\/\/[^/]+/)?.[0] || SITE;
    l.href = origin + (path || window.location.pathname.replace(/(.)\/+$/, '$1'));
    setMeta('property', 'og:url', l.href);
  }, [title, description, path]);
  return null;
}
