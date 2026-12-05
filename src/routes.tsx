import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import type { RouteRecord } from 'vite-react-ssg';
import { ArrowLeft } from 'lucide-react';
import { SeoHead } from './components/SeoHead';
import { getAllMovies } from './data/movieRepository';
import { Layout } from './Layout';
import { CategoryPage } from './pages/CategoryPage';
import { EditorialPage } from './pages/EditorialPage';
import { HomePage } from './pages/HomePage';
import { MovieGuidePage } from './pages/MovieGuidePage';

const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((mod) => ({ default: mod.AdminPage }))
);

function AdminLoadingFallback() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] p-6 sm:p-10">
      <div className="mx-auto max-w-[1320px] space-y-4">
        <div className="h-12 w-64 rounded-xl bg-slate-200 animate-pulse" />
        <div className="h-64 w-full rounded-xl bg-slate-200 animate-pulse" />
      </div>
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="mx-auto max-w-[760px] px-4 sm:px-6 lg:px-8 py-16 text-center space-y-4">
      <SeoHead
        title="Page Not Found — ARNZO Cinema"
        description="Browse Indian OTT release dates, CBFC ratings, and ending guides on ARNZO Cinema."
        canonicalPath="/"
      />
      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Page Not Found</h1>
      <p className="text-sm text-slate-600">
        That route does not exist on ARNZO Cinema. Return to the homepage to explore OTT and
        ending guides.
      </p>
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 rounded-lg bg-[#DC2626] px-4 py-2 text-xs font-bold text-white hover:bg-[#B91C1C] transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Return to Home</span>
      </Link>
    </div>
  );
}

export const routes: RouteRecord[] = [
  {
    path: '/admin',
    element: (
      <Suspense fallback={<AdminLoadingFallback />}>
        <AdminPage />
      </Suspense>
    ),
  },
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: 'ott-releases',
        element: <CategoryPage category="ott-releases" />,
      },
      {
        path: 'ending-explained',
        element: <CategoryPage category="ending-explained" />,
      },
      {
        path: 'box-office',
        element: <CategoryPage category="box-office" />,
      },
      {
        path: 'coming-soon',
        element: <CategoryPage category="coming-soon" />,
      },
      {
        path: 'movie/:slug',
        element: <MovieGuidePage />,
        getStaticPaths: () => getAllMovies().map((movie) => `movie/${movie.slug}`),
      },
      {
        path: 'about',
        element: <EditorialPage pageId="about" />,
      },
      {
        path: 'editorial-standards',
        element: <EditorialPage pageId="editorial-standards" />,
      },
      {
        path: 'privacy-policy',
        element: <EditorialPage pageId="privacy-policy" />,
      },
      {
        path: 'dmca',
        element: <EditorialPage pageId="dmca" />,
      },
      {
        path: 'grievance-redressal',
        element: <EditorialPage pageId="dmca" />,
      },
      {
        path: 'contact',
        element: <EditorialPage pageId="contact" />,
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
];
