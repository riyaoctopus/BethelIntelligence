import { Link } from 'react-router-dom';
import { ArrowRight, FileText, IndianRupee, LayoutGrid, MapPin } from 'lucide-react';
import Reveal from './Reveal.jsx';
import SectionHeading from './SectionHeading.jsx';

// Only what a visitor should keep handy: nothing here describes how the company works.
const items = [
  { icon: MapPin, title: 'Your plot', text: 'Where it is and how big it is.' },
  { icon: FileText, title: 'Property papers', text: 'Ownership documents and e-Khata.' },
  { icon: LayoutGrid, title: 'Your requirement', text: 'Floors, rooms and the style you like.' },
  { icon: IndianRupee, title: 'Budget and timing', text: 'What you plan to spend, and when to start.' },
];

export default function ConstructionGuide() {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="container-x">
        <SectionHeading eyebrow="Planning to build?" title="Keep these handy" />
        <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {items.map(({ icon: Icon, title, text }, i) => (
            <Reveal as="li" key={title} delay={i * 90} className="card-lift flex flex-col items-center rounded-3xl border border-brand-100 bg-surface p-4 text-center shadow-md sm:p-6">
              <span className="grid h-12 w-12 place-items-center rounded-2xl hdr-grad text-white shadow-lg"><Icon size={22} aria-hidden="true" /></span>
              <h3 className="mt-4 font-display text-base font-bold leading-snug text-brand-800 sm:text-lg">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{text}</p>
            </Reveal>
          ))}
        </ul>
        <div className="mt-8 text-center">
          <Link to="/contact-us" className="btn-accent">Discuss your plot <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
      </div>
    </section>
  );
}
