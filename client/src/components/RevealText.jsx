import { Fragment, useEffect, useRef } from 'react';

// Headline whose words slide up out of a mask, one after another, when scrolled into view.
// <RevealText as="h2" className="section-title" text="Find Your Future Dream Home" />
export default function RevealText({ as: Tag = 'h2', text, className = '', delay = 0 }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (!('IntersectionObserver' in window)) { el.classList.add('is-in'); return undefined; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('is-in'); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const words = String(text).split(' ');
  return (
    <Tag ref={ref} aria-label={text} style={{ '--d': `${delay}ms` }} className={`rt ${className}`}>
      {words.map((w, i) => (
        <Fragment key={`${w}-${i}`}>
          <span aria-hidden="true" className="rt-word"><span className="rt-inner" style={{ '--i': i }}>{w}</span></span>
          {i < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </Tag>
  );
}
