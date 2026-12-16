import { createContext, useContext } from 'react';
import { useApi } from '../lib/api.js';

const ContentContext = createContext(null);

export function ContentProvider({ children }) {
  const { data, error, loading } = useApi('/api/content');
  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <img src="/uploads/2023/08/Bethel-Associates-logo_page-0001.jpg" alt="Bethel Associates" className="h-24 w-auto animate-float" />
          <div className="h-1 w-32 overflow-hidden rounded-full bg-brand-100"><div className="h-full w-1/2 animate-marquee rounded-full bg-accent-500" /></div>
        </div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="grid min-h-screen place-items-center p-6 text-center">
        <div>
          <h1 className="text-2xl font-bold text-brand-800">We can't load the site right now</h1>
          <p className="mt-2 text-slate-600">Please check your connection and refresh the page.</p>
        </div>
      </div>
    );
  }
  return <ContentContext.Provider value={data}>{children}</ContentContext.Provider>;
}

export const useContent = () => useContext(ContentContext);
