import { useEffect, useState } from 'react';

// Tiny fetch cache: each URL is requested once, then served from memory.
const cache = new Map();

export function getJSON(url) {
  if (!cache.has(url)) {
    const p = fetch(url).then(async (r) => {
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
  const [state, setState] = useState({ data: null, error: null, loading: true });
  useEffect(() => {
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
