import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Film } from 'lucide-react';
import { CriticsChoiceHero } from '../components/CriticsChoiceHero';
import { EndingGuideCard } from '../components/EndingGuideCard';
import { getPlatformIdForFilter, PlatformIcon } from '../components/PlatformIcon';
import { PosterCard } from '../components/PosterCard';
import { SeoHead, SITE_ORIGIN } from '../components/SeoHead';
import { useSite } from '../context/SiteContext';
import {
  getCriticsChoiceByCategory,
  getMoviesByCategory,
  matchesLanguageFilter,
} from '../data/movieRepository';
import { EditorialCategory, MovieGuide, PlatformFilter } from '../types/movie';

interface CategoryPageProps {
  category: EditorialCategory;
}

const OTT_FILTERS: PlatformFilter[] = [
  'All',
  'JioCinema',
  'Disney+ Hotstar',
  'Netflix India',
  'Prime Video India',
  'SonyLIV',
  'ZEE5',
];

const CATEGORY_META: Record<
  EditorialCategory,
  {
    path: string;
    title: string;
    seoTitle: string;
    description: string;
    subtitle: string;
  }
> = {
  'ott-releases': {
    path: '/ott-releases',
    title: 'OTT Releases Streaming Now in India',
    seoTitle: 'India OTT Releases: JioCinema, Hotstar, Netflix & Prime — ARNZO Cinema',
    description:
      'Browse Indian movies streaming now across JioCinema, Disney+ Hotstar, Netflix India, Prime Video India, SonyLIV, and ZEE5 in Hindi, Bhojpuri, Tamil, Telugu, and Malayalam.',
    subtitle:
      'Every new Indian and pan-India release verified for immediate OTT streaming.',
  },
  'ending-explained': {
    path: '/ending-explained',
    title: 'Ending Explained & Post-Credit Scene Guides',
    seoTitle: 'Indian Movie Endings Explained & Post-Credit Checks — ARNZO Cinema',
    description:
      'Spoiler-safe mid-credits and post-credits scene checks alongside detailed third-act ending explanations from the ARNZO Cinema desk.',
    subtitle:
      'Check whether to stay through the credits and unlock spoiler-guarded third-act breakdowns.',
  },
  'box-office': {
    path: '/box-office',
    title: 'In Theaters & India Box Office Watch',
    seoTitle: 'In Theaters & India Box Office OTT Windows — ARNZO Cinema',
    description:
      'Track Indian theatrical releases playing in PVR/INOX & single screens, IMAX/4DX specs, INR box office, and projected OTT release dates.',
    subtitle:
      'Cinema-exclusive releases with IMAX / Dolby Atmos specs and upcoming OTT windows.',
  },
  'coming-soon': {
    path: '/coming-soon',
    title: 'Coming Soon: India Theatrical & OTT Calendar',
    seoTitle: 'Coming Soon Indian Movie Release Dates — ARNZO Cinema',
    description:
      'Upcoming Indian cinema opening dates and confirmed 2027 OTT streaming destinations across Hindi, Bhojpuri, Tamil, Telugu, and Malayalam.',
    subtitle:
      'Verified holiday and early-2027 theatrical dates plus confirmed OTT platforms.',
  },
};

function matchesOttFilter(movie: MovieGuide, filter: PlatformFilter): boolean {
  if (filter === 'All') return true;
  const target = filter.toLowerCase();
  return movie.availability.platforms.some((p) => p.name.toLowerCase().includes(target));
}

export function CategoryPage({ category }: CategoryPageProps) {
  const { movies: allMovies, language } = useSite();
  const [platformFilter, setPlatformFilter] = useState<PlatformFilter>('All');

  const meta = CATEGORY_META[category];
  const categoryMovies = useMemo(
    () => getMoviesByCategory(category, allMovies),
    [allMovies, category]
  );
  const criticsChoiceMovies = useMemo(
    () => getCriticsChoiceByCategory(category, language, allMovies),
    [allMovies, category, language]
  );

  const visibleMovies = useMemo(() => {
    return categoryMovies.filter((movie) => {
      if (!matchesLanguageFilter(movie, language)) return false;
      if (category === 'ott-releases' && !matchesOttFilter(movie, platformFilter)) {
        return false;
      }
      return true;
    });
  }, [category, categoryMovies, language, platformFilter]);

  const jsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          name: meta.title,
          description: meta.description,
          url: `${SITE_ORIGIN}${meta.path}`,
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
            { '@type': 'ListItem', position: 2, name: meta.title, item: `${SITE_ORIGIN}${meta.path}` },
          ],
        },
      ],
    }),
    [meta.description, meta.path, meta.title]
  );

  const posterGridColsClass =
    visibleMovies.length > 0 && visibleMovies.length <= 4
      ? 'grid-cols-2 lg:grid-cols-4'
      : 'grid-cols-2 lg:grid-cols-5';

  return (
    <>
      <SeoHead
        title={meta.seoTitle}
        description={meta.description}
        canonicalPath={meta.path}
        ogType="website"
        ogImageUrl={criticsChoiceMovies[0]?.ogImageUrl ?? visibleMovies[0]?.ogImageUrl}
        jsonLd={jsonLd}
      />

      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 pt-8 pb-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#EA580C] hover:text-[#C2410C] transition-colors mb-3"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>All Cinema &amp; Lead Stories</span>
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1E1B4B] [text-wrap:balance]">
          {meta.title}
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 max-w-3xl">
          {meta.subtitle} Showing{' '}
          <strong className="font-semibold text-slate-900">
            {language === 'All' ? 'All Indian Languages' : language}
          </strong>
          .
        </p>
      </div>

      <CriticsChoiceHero
        category={category}
        movies={criticsChoiceMovies}
        language={language}
      />

      {category === 'ending-explained' ? (
        <section className="bg-white border-y border-amber-200/70 py-10">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
            {visibleMovies.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {visibleMovies.map((movie) => (
                  <EndingGuideCard key={movie.id} movie={movie} />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-amber-200/70 bg-amber-50/40 p-10 text-center space-y-3">
                <h2 className="text-lg font-extrabold text-[#1E1B4B]">
                  No Ending Guides Available Yet
                </h2>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Verified spoiler-safe post-credit checks and ending breakdowns for{' '}
                  {language === 'All' ? 'Indian cinema' : language} are being prepared.
                </p>
                <Link
                  to="/"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#EA580C] px-4 py-2 text-xs font-bold text-white hover:bg-[#C2410C] transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Back to ARNZO Cinema</span>
                </Link>
              </div>
            )}
          </div>
        </section>
      ) : (
        <section className="bg-white border-y border-amber-200/70 py-10">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
            {category === 'ott-releases' && (
              <div
                role="tablist"
                aria-label="Filter OTT releases by platform"
                className="flex items-center gap-2 overflow-x-auto pb-5 border-b border-amber-200/70 sm:flex-wrap sm:overflow-visible"
              >
                {OTT_FILTERS.map((filter) => {
                  const isSelected = platformFilter === filter;
                  const platformIconId = getPlatformIdForFilter(filter);
                  return (
                    <button
                      key={filter}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setPlatformFilter(filter)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 min-h-[38px] text-xs font-bold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EA580C] ${
                        isSelected
                          ? 'bg-[#1E1B4B] text-white'
                          : 'bg-amber-50/60 text-slate-700 border border-amber-200/70 hover:border-[#EA580C] hover:text-[#EA580C]'
                      }`}
                    >
                      {platformIconId ? (
                        <PlatformIcon platformId={platformIconId} className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <Film className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      )}
                      <span>{filter}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {visibleMovies.length > 0 ? (
              <div className={`mt-6 grid ${posterGridColsClass} gap-4 sm:gap-5`}>
                {visibleMovies.map((movie) => (
                  <PosterCard
                    key={movie.id}
                    movie={movie}
                    activePlatformFilter={category === 'ott-releases' ? platformFilter : 'All'}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-xl border border-amber-200/70 bg-amber-50/40 p-10 text-center space-y-3">
                <h2 className="text-lg font-extrabold text-[#1E1B4B]">
                  No Titles Found in This Section
                </h2>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Try switching language or platform filters, or check back shortly for newly
                  verified Indian OTT and theatrical schedules.
                </p>
                <Link
                  to="/"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#EA580C] px-4 py-2 text-xs font-bold text-white hover:bg-[#C2410C] transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Back to ARNZO Cinema</span>
                </Link>
              </div>
            )}
          </div>
        </section>
      )}
    </>
  );
}
