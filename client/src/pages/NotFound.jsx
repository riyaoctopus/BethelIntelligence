import { Link } from 'react-router-dom';
import { Home, Search } from 'lucide-react';
import Seo from '../components/Seo.jsx';

export default function NotFound() {
  return (
    <section className="grid min-h-[60vh] place-items-center px-4 py-24 text-center">
      <Seo title="Page not found" />
      <div>
        <p className="font-display text-8xl font-extrabold text-brand-600">4<span className="text-accent-500">0</span>4</p>
        <h1 className="mt-4 font-display text-3xl font-bold text-brand-800">We can't find that page</h1>
        <p className="mt-3 text-slate-600">The page may have moved. Try our properties or head back home.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn-brand"><Home size={16} aria-hidden="true" />Home</Link>
          <Link to="/property" className="btn-outline-dark"><Search size={16} aria-hidden="true" />Browse property</Link>
        </div>
      </div>
    </section>
  );
}
