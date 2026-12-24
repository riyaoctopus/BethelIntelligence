import { Check } from 'lucide-react';
import Reveal from './Reveal.jsx';
import SectionHeading from './SectionHeading.jsx';

// A general explanation of an RCC framed structure; not a company specification beyond the name itself.
const parts = [
  { title: 'Footings', text: 'Sit below the ground and spread the weight of the building into the soil.' },
  { title: 'Columns', text: 'Upright supports that carry the load down to the footings.' },
  { title: 'Beams', text: 'Horizontal members that join the columns and carry the floors and walls.' },
  { title: 'Slabs', text: 'The flat floors and roof, which pass their weight on to the beams.' },
];
const benefits = ['The frame carries the load, not the walls', 'Room layouts are more flexible', 'Well suited to buildings with several floors'];

const xs = [70, 200, 330];
const ys = [80, 160, 240];

// numbered pins match the list beside the drawing
function Pin({ x, y, n }) {
  return (
    <g>
      <circle cx={x} cy={y} r="15" fill="#f28c28" stroke="#fff" strokeWidth="3" />
      <text x={x} y={y + 5} textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff">{n}</text>
    </g>
  );
}

function Drawing() {
  return (
    <svg viewBox="0 0 400 360" role="img" aria-label="Drawing of a frame: footings, columns, beams and slabs" className="block h-auto w-full">
      <rect x="0" y="300" width="400" height="60" fill="#ffffff" opacity="0.07" />
      <line x1="0" y1="300" x2="400" y2="300" stroke="#f9a03a" strokeWidth="2" strokeDasharray="8 6" />
      {xs.map((x) => (
        <g key={x}>
          <path d={`M${x - 14} 318 H${x + 14} L${x + 34} 342 H${x - 34} Z`} fill="#8fa6e0" />
          <rect x={x - 8} y="76" width="16" height="244" fill="#dbe4ff" />
        </g>
      ))}
      {ys.map((y) => <rect key={y} x="52" y={y} width="296" height="14" fill="#8fa6e0" />)}
      {ys.map((y) => <rect key={y} x="40" y={y - 8} width="320" height="8" rx="2" fill="#ffffff" />)}
      <Pin x={70} y={331} n={1} />
      <Pin x={200} y={205} n={2} />
      <Pin x={265} y={167} n={3} />
      <Pin x={135} y={76} n={4} />
    </svg>
  );
}

export default function RccStructure({ title, name }) {
  return (
    <section className="relative isolate overflow-hidden bg-[linear-gradient(160deg,#f6f8fc,#e8eefb)] py-16 sm:py-24">
      <div className="container-x">
        <SectionHeading eyebrow="Specifications" title={title} />
        <p className="mx-auto mt-4 max-w-2xl text-center leading-relaxed text-slate-600">
          <b className="text-brand-800">{name}:</b> a skeleton of reinforced cement concrete (concrete with steel bars inside) that holds the building up.
        </p>
        <div className="mt-10 grid items-center gap-6 lg:grid-cols-2 lg:gap-10">
          <Reveal variant="left" className="mx-auto w-full max-w-xl rounded-[2rem] bg-brand-900 p-5 shadow-2xl shadow-brand-900/30 sm:p-8">
            <Drawing />
          </Reveal>
          <ol className="space-y-3">
            {parts.map((p, i) => (
              <Reveal as="li" key={p.title} delay={i * 90} className="card-lift flex items-start gap-4 rounded-2xl border border-brand-100 border-l-4 border-l-accent-500 bg-white p-4 shadow-md sm:p-5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full hdr-grad font-display font-extrabold text-white shadow">{i + 1}</span>
                <span className="min-w-0"><span className="block font-display text-lg font-bold leading-tight text-brand-800">{p.title}</span><span className="mt-1 block text-sm leading-relaxed text-slate-600">{p.text}</span></span>
              </Reveal>
            ))}
          </ol>
        </div>
        <ul className="mt-8 grid gap-3 md:grid-cols-3">
          {benefits.map((b) => (
            <li key={b} className="flex items-center gap-3 rounded-full bg-white px-5 py-3 text-sm font-bold text-brand-800 shadow-md">
              <Check size={18} className="shrink-0 text-accent-600" aria-hidden="true" />{b}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
