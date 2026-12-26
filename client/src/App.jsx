import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ContentProvider } from './context/ContentContext.jsx';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import WhatsAppButton from './components/WhatsAppButton.jsx';
import ScrollManager from './components/ScrollManager.jsx';
import Home from './pages/Home.jsx';
import Splash from './components/Splash.jsx';
import EventPopup from './components/EventPopup.jsx';

const About = lazy(() => import('./pages/About.jsx'));
const Contact = lazy(() => import('./pages/Contact.jsx'));
const Services = lazy(() => import('./pages/Services.jsx'));
const HomeLoans = lazy(() => import('./pages/HomeLoans.jsx'));
const ServiceDetail = lazy(() => import('./pages/ServiceDetail.jsx'));
const UpsBatteries = lazy(() => import('./pages/UpsBatteries.jsx'));
const ProjectDetail = lazy(() => import('./pages/ProjectDetail.jsx'));
const NewLaunches = lazy(() => import('./pages/NewLaunches.jsx'));
const NewLaunchDetail = lazy(() => import('./pages/NewLaunchDetail.jsx'));
const Resale = lazy(() => import('./pages/Resale.jsx'));
const ResaleDetail = lazy(() => import('./pages/ResaleDetail.jsx'));
const PostDetail = lazy(() => import('./pages/PostDetail.jsx'));
const Faq = lazy(() => import('./pages/Faq.jsx'));
const Insights = lazy(() => import('./pages/Insights.jsx'));
const InsightDetail = lazy(() => import('./pages/InsightDetail.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));
const PropertyPage = lazy(() => import('./pages/PostList.jsx').then((m) => ({ default: m.PropertyPage })));
const ProjectsPage = lazy(() => import('./pages/PostList.jsx').then((m) => ({ default: m.ProjectsPage })));
const CategoryPage = lazy(() => import('./pages/PostList.jsx').then((m) => ({ default: m.CategoryPage })));
const LegacyPostRedirect = lazy(() => import('./pages/PostDetail.jsx').then((m) => ({ default: m.LegacyPostRedirect })));

const projectSlugs = ['east-lalbagh', 'uber-luxury-project', 'lodha-mirabelle', 'forest-trails', 'godrej-ananda-phase-3'];

const Fallback = () => <div className="grid min-h-[50vh] place-items-center"><div className="h-1 w-32 overflow-hidden rounded-full bg-brand-100"><div className="h-full w-1/2 animate-marquee rounded-full bg-accent-500" /></div></div>;

export default function App() {
  const { pathname } = useLocation();
  return (
    <>
    <Splash />
    <ContentProvider>
      <a href="#main" className="sr-only z-[200] rounded bg-accent-500 px-4 py-2 font-bold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
      <ScrollManager />
      <Header />
      <main id="main">
        <div key={pathname} className="page-in">
        <Suspense fallback={<Fallback />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/home" element={<Navigate to="/" replace />} />
            <Route path="/about-us" element={<About />} />
            <Route path="/contact-us" element={<Contact />} />
            <Route path="/property" element={<PropertyPage />} />
            <Route path="/property/:slug" element={<PostDetail section="property" />} />
            <Route path="/our-projects" element={<ProjectsPage />} />
            <Route path="/our-projects/:slug" element={<PostDetail section="project" />} />
            {projectSlugs.map((s) => <Route key={s} path={`/${s}`} element={<ProjectDetail />} />)}
            <Route path="/clients" element={<Services />} />
            <Route path="/ups-batteries" element={<UpsBatteries />} />
            <Route path="/home-loans" element={<HomeLoans />} />
            <Route path="/constructions" element={<ServiceDetail title="Constructions" />} />
            <Route path="/interior-designing" element={<ServiceDetail title="Interior Designing" />} />
            <Route path="/new-launch-properties" element={<NewLaunches />} />
            <Route path="/new-launch-properties/:slug" element={<NewLaunchDetail />} />
            <Route path="/resale-properties" element={<Resale />} />
            <Route path="/resale-properties/:slug" element={<ResaleDetail />} />
            <Route path="/faq" element={<Faq />} />
            <Route path="/insights" element={<Insights />} />
            <Route path="/insights/:slug" element={<InsightDetail />} />
            <Route path="/category/:slug" element={<CategoryPage />} />
            <Route path="/:y/:m/:d/:slug" element={<LegacyPostRedirect />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
        </div>
      </main>
      <Footer />
      <WhatsAppButton />
      <EventPopup />
    </ContentProvider>
    </>
  );
}
