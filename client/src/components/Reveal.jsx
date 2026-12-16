import { useEffect, useRef } from 'react';

// Fades an element in the first time it scrolls into view.
// <Reveal as="li" delay={100} variant="left">...</Reveal>
export default function Reveal({ as: Tag = 'div', delay = 0, variant = 'up', className = '', children, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (!('IntersectionObserver' in window)) {
      el.classList.add('is-in');
      return undefined;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add('is-in');
          io.disconnect();
        }
      },
      { threshold: variant === 'mask' ? 0 : 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [variant]);
  const map = { left: 'reveal-left', right: 'reveal-right', zoom: 'reveal-zoom', mask: 'reveal-mask', stagger: 'reveal-st' };
  const v = map[variant] || '';
  const base = variant === 'stagger' ? '' : 'reveal';
  return (
    <Tag ref={ref} style={{ '--d': `${delay}ms` }} className={`${base} ${v} ${className}`} {...rest}>
      {children}
    </Tag>
  );
}
