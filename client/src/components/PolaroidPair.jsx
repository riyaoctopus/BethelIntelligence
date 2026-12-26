import Img from './Img.jsx';

const items = (d) => [
  { img: d.bg, alt: 'Modern interior', title: d.titles[0], text: d.cards[0] },
  { img: d.image, alt: 'Luxury apartments', title: d.titles[1], text: d.cards[1] },
];
const Icon = ({ d, className = '' }) => <span className={`grid shrink-0 place-items-center rounded-xl bg-white shadow-lg ${className}`}><img src={d.icon} alt="" aria-hidden="true" className="h-3/4 w-3/4 object-contain" /></span>;

/* Polaroid Pair: tilted white-bordered prints with the title written on the border */
export default function PolaroidPair({ d }) {
  return (
    <div className="mx-auto grid w-full max-w-xl grid-cols-2 gap-5 px-1 sm:gap-8">
      {items(d).map((it, i) => (
        <figure key={it.title} className={`group relative bg-white p-2.5 pb-5 shadow-2xl shadow-brand-900/25 transition duration-500 hover:z-10 hover:rotate-0 hover:scale-[1.03] sm:p-3 sm:pb-6 ${i === 0 ? '-rotate-3' : 'rotate-3 mt-6'}`}>
          <span className="absolute -top-3 left-1/2 h-6 w-16 -translate-x-1/2 -rotate-2 bg-accent-500/70" aria-hidden="true" />
          <div className="overflow-hidden"><Img src={it.img} alt={it.alt} className="aspect-[3/4] w-full object-cover transition duration-700 group-hover:scale-105" /></div>
          <figcaption className="mt-3 flex items-center gap-1.5 sm:gap-2.5">
            <Icon d={d} className="h-7 w-7 bg-brand-50 shadow-none sm:h-9 sm:w-9" />
            <span className="whitespace-nowrap font-display text-[0.72rem] font-bold leading-tight text-brand-800 sm:text-base">{it.title}</span>
          </figcaption>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 max-sm:hidden">{it.text}</p>
        </figure>
      ))}
    </div>
  );
}
