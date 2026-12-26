import { useEffect, useState } from 'react';

// Tiny fetch cache: each URL is requested once, then served from memory.
const cache = new Map();

// data the server already put in the page, so the first view needs no extra request
const preloaded = (typeof window !== 'undefined' && window.__DATA__) || {};

export function getJSON(url) {
  if (!cache.has(url)) {
    const p = fetch(url, import.meta.env.DEV ? { cache: 'no-store' } : undefined).then(async (r) => { // while developing, always show the latest content
      if (!r.ok) {
        const err = new Error(r.status === 404 ? 'Not found' : 'Request failed');
        err.status = r.status;
        throw err;
      }
      return r.json();
    });
    p.catch(() => cache.delete(url));
    cache.set(url, p);
  }
  return cache.get(url);
}

// const { data, error, loading } = useApi('/api/properties?type=property')
export function useApi(url) {
  const [state, setState] = useState(() => (preloaded[url] ? { data: preloaded[url], error: null, loading: false } : { data: null, error: null, loading: true }));
  useEffect(() => {
    if (preloaded[url]) { setState({ data: preloaded[url], error: null, loading: false }); return undefined; }
    let live = true;
    setState({ data: null, error: null, loading: true });
    getJSON(url).then(
      (data) => live && setState({ data, error: null, loading: false }),
      (error) => live && setState({ data: null, error, loading: false })
    );
    return () => {
      live = false;
    };
  }, [url]);
  return state;
}

export async function postJSON(url, body) {
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
  return data;
}
