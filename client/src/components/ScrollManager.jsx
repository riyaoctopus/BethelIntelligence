import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Back to the top on page change (or to the #anchor if there is one)
export default function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (!hash) return undefined;
    // pages load on demand, so wait for the section to appear, then line it up again once images have settled
    let tries = 0;
    let settle;
    const find = setInterval(() => {
      const el = document.getElementById(hash.slice(1));
      if (!el && ++tries < 60) return;
      clearInterval(find);
      if (!el) return;
      el.scrollIntoView({ behavior: 'instant' });
      settle = setTimeout(() => el.scrollIntoView({ behavior: 'instant' }), 700);
    }, 100);
    return () => { clearInterval(find); clearTimeout(settle); };
  }, [pathname, hash]);
  return null;
}
