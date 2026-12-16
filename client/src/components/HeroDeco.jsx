import { useState } from 'react';

// Decoration around the hero cloth banner: glowing orange-to-blue ribbons that swoop behind and past it.
// The ribbons slowly morph and a bright pulse travels along each one. Nothing is drawn on the picture itself.
const A = ['M-20 400 C 160 300, 300 480, 500 390 S 780 300, 840 340', 'M-20 425 C 160 345, 300 430, 500 350 S 780 345, 840 305', 'M-20 375 C 160 310, 300 505, 500 415 S 780 265, 840 355'];
const B = ['M-20 430 C 190 340, 330 500, 520 420 S 790 340, 840 380', 'M-20 405 C 190 385, 330 450, 520 455 S 790 300, 840 345', 'M-20 455 C 190 320, 330 520, 520 395 S 790 380, 840 410'];
const C = ['M-20 90 C 140 170, 300 20, 480 100 S 760 160, 840 100', 'M-20 115 C 140 140, 300 55, 480 75 S 760 130, 840 135', 'M-20 65 C 140 195, 300 0, 480 125 S 760 185, 840 75'];

const vals = (arr) => [...arr, arr[0]].join(';');

function Ribbon({ paths, width, opacity = 1, blur = false, dur = 9, motion }) {
  return (
    <path d={paths[0]} fill="none" stroke="url(#dr1)" strokeWidth={width} opacity={opacity} filter={blur ? 'url(#dg)' : undefined}>
      {motion && <animate attributeName="d" values={vals(paths)} dur={`${dur}s`} repeatCount="indefinite" calcMode="spline" keyTimes="0;0.33;0.66;1" keySplines="0.45 0 0.55 1;0.45 0 0.55 1;0.45 0 0.55 1" />}
    </path>
  );
}

// a short bright streak that runs along the ribbon
function Pulse({ paths, dur, delay = 0, width = 3, color = '#ffd9a0', morphDur = 9, motion }) {
  if (!motion) return null;
  return (
    <path d={paths[0]} pathLength="1000" fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray="70 930" filter="url(#dg2)">
      <animate attributeName="d" values={vals(paths)} dur={`${morphDur}s`} repeatCount="indefinite" calcMode="spline" keyTimes="0;0.33;0.66;1" keySplines="0.45 0 0.55 1;0.45 0 0.55 1;0.45 0 0.55 1" />
      <animate attributeName="stroke-dashoffset" values="1000;-70" dur={`${dur}s`} begin={`${delay}s`} repeatCount="indefinite" />
    </path>
  );
}

export default function HeroDeco() {
  const [motion] = useState(() => typeof window === 'undefined' || !window.matchMedia || !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  return (
    <svg viewBox="0 0 800 500" preserveAspectRatio="none" className="pointer-events-none absolute -inset-y-10 -left-3 -right-16 h-[calc(100%+5rem)] w-[calc(100%+4.75rem)] overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id="dr1" x1="0" x2="1"><stop offset="0" stopColor="#f28c28" stopOpacity="0" /><stop offset="0.3" stopColor="#f28c28" /><stop offset="0.7" stopColor="#60a5fa" /><stop offset="1" stopColor="#60a5fa" stopOpacity="0" /></linearGradient>
        <filter id="dg"><feGaussianBlur stdDeviation="6" /></filter>
        <filter id="dg2" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="2.2" /></filter>
      </defs>
      <g>
        <Ribbon paths={A} width={14} opacity={0.7} blur motion={motion} />
        <Ribbon paths={A} width={3} motion={motion} />
        <Ribbon paths={B} width={1.5} opacity={0.7} dur={11} motion={motion} />
        <Pulse paths={A} dur={5.5} motion={motion} />
        <Pulse paths={B} dur={7} delay={1.8} width={2} color="#a8d1ff" morphDur={11} motion={motion} />
      </g>
      <g>
        <Ribbon paths={C} width={12} opacity={0.55} blur dur={12} motion={motion} />
        <Ribbon paths={C} width={2.5} dur={12} motion={motion} />
        <Pulse paths={C} dur={6.5} delay={0.8} color="#a8d1ff" morphDur={12} motion={motion} />
      </g>
    </svg>
  );
}
