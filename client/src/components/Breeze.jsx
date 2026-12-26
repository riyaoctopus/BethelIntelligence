// A light breeze over the hero: small, short gusts that fade in, drift a little way and fade out,
// each at its own place and moment.
const SHAPES = [
  ['M2 16q16-9 32-3t34-2', 'M16 24q12-5 24-1t22-2'],
  ['M2 14q14 7 30 2t36-6', 'M22 22q10 3 20 0'],
  ['M4 18q18-10 34-4t30-6', 'M2 25q9-3 18-1'],
];
const GUSTS = [
  // left %, top %, width px, seconds, delay, shape
  [4, 7, 90, 5.5, 0, 0], [30, 17, 66, 6.5, 2.4, 1], [52, 9, 100, 6, 4.1, 2], [78, 6, 72, 7, 1.2, 0],
  [43, 36, 80, 5, 3.3, 1], [88, 30, 92, 6.5, 5.2, 2], [2, 47, 64, 7, 1.8, 2], [56, 55, 96, 5.5, 0.6, 0],
  [34, 69, 74, 6, 4.6, 0], [83, 63, 68, 5, 2.9, 1], [12, 80, 98, 6.5, 3.8, 1], [65, 78, 82, 7, 5.7, 2],
];

export default function Breeze({ className = '' }) {
  return (
    <div className={`breeze pointer-events-none overflow-hidden ${className}`} aria-hidden="true">
      {GUSTS.map(([x, y, w, dur, delay, shape]) => (
        <svg key={`${x}-${y}`} className="breeze-gust" viewBox="0 0 70 30" style={{ left: `${x}%`, top: `${y}%`, width: w, animationDuration: `${dur}s`, animationDelay: `${delay}s` }} fill="none" stroke="#fff" strokeWidth="1.2" strokeLinecap="round">
          <path d={SHAPES[shape][0]} />
          <path d={SHAPES[shape][1]} opacity="0.6" />
        </svg>
      ))}
    </div>
  );
}
