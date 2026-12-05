import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  Clapperboard,
  Film,
  ShieldCheck,
  Sparkles,
  Tv,
} from 'lucide-react';
import { EndingGuideCard } from '../components/EndingGuideCard';
import { MagazineHero } from '../components/MagazineHero';
import { getPlatformIdForFilter, PlatformIcon } from '../components/PlatformIcon';
import { PosterCard } from '../components/PosterCard';
import { SeoHead, SITE_ORIGIN } from '../components/SeoHead';
import { useSite } from '../context/SiteContext';
import { getLeadAndSecondaryMovies, matchesLanguageFilter } from '../data/movieRepository';
import { MovieGuide, PlatformFilter } from '../types/movie';

const PLATFORM_FILTERS: PlatformFilter[] = [
  'All',
  'Saved',
  'JioCinema',
  'Disney+ Hotstar',
  'Netflix India',
  'Prime Video India',
  'SonyLIV',
  'ZEE5',
  'In Theaters',
  'Coming Soon',
];

function matchesPlatformFilter(
  movie: MovieGuide,
  filter: PlatformFilter,
  isInWatchlist: (slug: string) => boolean
): boolean {
  if (filter === 'All') return true;
  if (filter === 'Saved') return isInWatchlist(movie.slug);
  if (filter === 'In Theaters') {
    return (
      movie.status === 'In Theaters' ||
      movie.availability.platforms.some((p) => p.accessType === 'In Theaters')
    );
  }
  if (filter === 'Coming Soon') {
    return movie.status === 'Coming Soon';
  }
  const target = filter.toLowerCase();
  return movie.availability.platforms.some((p) =>
    p.name.toLowerCase().includes(target)
  );
}

export function HomePage() {
  const {
    movies: allMovies,
    language,
    setLanguage,
    searchQuery,
    setSearchQuery,
    watchlistSlugs,
    isInWatchlist,
  } = useSite();
  const [platformFilter, setPlatformFilter] = useState<PlatformFilter>('All');
  const [showAllEndingGuides, setShowAllEndingGuides] = useState(false);

  const { leadMovie, secondaryMovies } = useMemo(
    () => getLeadAndSecondaryMovies(allMovies),
    [allMovies]
  );

  const isHeroVisible = !searchQuery.trim();

  const filteredPosters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allMovies.filter((movie) => {
      if (!matchesLanguageFilter(movie, language)) {
        return false;
      }
      if (!matchesPlatformFilter(movie, platformFilter, isInWatchlist)) {
        return false;
      }
      if (!q) return true;
      return (
        movie.title.toLowerCase().includes(q) ||
        movie.primaryLanguage.toLowerCase().includes(q) ||
        movie.genres.some((g) => g.toLowerCase().includes(q)) ||
        movie.director.toLowerCase().includes(q) ||
        movie.starring.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [allMovies, isInWatchlist, language, platformFilter, searchQuery]);

  const matchingEndingMovies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allMovies.filter((movie) => {
      if (!matchesLanguageFilter(movie, language)) return false;
      if (!q) return true;
      return (
        movie.title.toLowerCase().includes(q) ||
        movie.primaryLanguage.toLowerCase().includes(q) ||
        movie.genres.some((g) => g.toLowerCase().includes(q)) ||
        movie.director.toLowerCase().includes(q) ||
        movie.starring.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [allMovies, language, searchQuery]);

  const visibleEndingMovies = useMemo(() => {
    if (searchQuery.trim() || showAllEndingGuides) {
      return matchingEndingMovies;
    }
    return matchingEndingMovies.slice(0, 4);
  }, [matchingEndingMovies, searchQuery, showAllEndingGuides]);

  const posterGridColsClass =
    filteredPosters.length > 0 && filteredPosters.length <= 4
      ? 'grid-cols-2 lg:grid-cols-4'
      : 'grid-cols-2 lg:grid-cols-5';

  const homeJsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          name: 'ARNZO Cinema',
          url: `${SITE_ORIGIN}/`,
          description:
            'India movie & OTT release guide across Hindi, Bhojpuri, Tamil, Telugu, and Malayalam—with CBFC ratings and spoiler-safe ending breakdowns.',
          publisher: {
            '@type': 'Organization',
            name: 'ARNZO Media Network',
            url: 'https://arnzo.com',
          },
        },
        {
          '@type': 'ItemList',
          name: 'Where to Stream This Week — India OTT & Cinema Guides',
          itemListElement: allMovies.map((movie, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            url: `${SITE_ORIGIN}/movie/${movie.slug}`,
            name: movie.title,
          })),
        },
      ],
    }),
    [allMovies]
  );

  return (
    <>
      <SeoHead
        title="ARNZO Cinema — India OTT Release Guide, CBFC Ratings & Ending Explained"
        description="Indian OTT release dates across JioCinema, Disney+ Hotstar, Netflix India, Prime Video, SonyLIV, ZEE5, and cinemas in Hindi, Bhojpuri, Tamil, Telugu & Malayalam."
        canonicalPath="/"
        ogType="website"
        ogImageUrl={leadMovie?.ogImageUrl}
        preloadImageUrl={leadMovie?.ogImageUrl}
        jsonLd={homeJsonLd}
      />

      {/* Indian Language Hub Strip (Unique to ARNZO Cinema) */}
      <div className="border-b border-amber-200/70 bg-white/80">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 py-2.5 flex items-center gap-2 overflow-x-auto whitespace-nowrap">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1E1B4B] shrink-0 mr-1">
            Languages:
          </span>
          {(['All', 'Hindi', 'Bhojpuri', 'Tamil', 'Telugu', 'Malayalam'] as const).map((lang) => {
            const active = language === lang;
            return (
              <button
                key={lang}
                type="button"
                onClick={() => setLanguage(lang)}
                className={`rounded-full px-3 py-1 text-xs font-bold transition-colors shrink-0 ${
                  active
                    ? 'bg-[#EA580C] text-white shadow-xs'
                    : 'bg-amber-50/80 text-slate-700 border border-amber-200/70 hover:border-[#EA580C] hover:text-[#EA580C]'
                }`}
              >
                {lang === 'All' ? 'All India' : lang}
              </button>
            );
          })}
        </div>
      </div>

      {/* Top Editorial Zone: MagazineHero OR Search Results H1 */}
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {isHeroVisible ? (
          leadMovie ? (
            <MagazineHero
              leadMovie={leadMovie}
              secondaryMovies={secondaryMovies}
            />
          ) : (
            <section className="py-8 sm:py-12 space-y-8">
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1E1B4B] via-[#312E81] to-[#1E1B4B] p-6 sm:p-10 text-white shadow-lg border border-indigo-900/50">
                <div className="max-w-3xl space-y-4">
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-bold text-amber-300">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#FB923C]" aria-hidden="true" />
                    <span>IT Rules 2021 &amp; CBFC Verified · Official India OTT Directory</span>
                  </div>
                  <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight [text-wrap:balance]">
                    India&apos;s Official OTT Schedules, CBFC Ratings &amp; Spoiler-Safe Ending Guides
                  </h1>
                  <p className="text-sm sm:text-base text-indigo-100/90 leading-relaxed max-w-2xl">
                    Verified release dates across JioCinema, Disney+ Hotstar, Netflix India, Prime
                    Video, SonyLIV, ZEE5, and Indian theaters—in Hindi, Bhojpuri, Tamil, Telugu,
                    and Malayalam.
                  </p>
                  <div className="pt-2 flex flex-wrap gap-2">
                    {[
                      { label: 'JioCinema', id: 'jiocinema' as const },
                      { label: 'Disney+ Hotstar', id: 'hotstar' as const },
                      { label: 'Netflix India', id: 'netflix' as const },
                      { label: 'Prime Video India', id: 'prime' as const },
                      { label: 'SonyLIV', id: 'sonyliv' as const },
                      { label: 'ZEE5', id: 'zee5' as const },
                    ].map((ott) => (
                      <Link
                        key={ott.id}
                        to="/ott-releases"
                        className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-[#EA580C] border border-white/15 px-3 py-1.5 text-xs font-bold text-white transition-colors"
                      >
                        <PlatformIcon platformId={ott.id} className="w-3.5 h-3.5 shrink-0" />
                        <span>{ott.label}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    to: '/ott-releases',
                    title: 'OTT Releases',
                    desc: 'New Hindi & regional premieres streaming legally in India.',
                    icon: Tv,
                  },
                  {
                    to: '/ending-explained',
                    title: 'Ending Explained',
                    desc: 'Spoiler-guarded post-credits & climax breakdowns.',
                    icon: Sparkles,
                  },
                  {
                    to: '/box-office',
                    title: 'Box Office & Theaters',
                    desc: 'PVR/INOX theatrical windows, IMAX specs & INR updates.',
                    icon: Clapperboard,
                  },
                  {
                    to: '/coming-soon',
                    title: 'Coming Soon',
                    desc: 'Upcoming pan-India theatrical & OTT calendar.',
                    icon: CalendarClock,
                  },
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <Link
                      key={card.to}
                      to={card.to}
                      className="group rounded-xl border border-amber-200/70 bg-white p-5 shadow-xs hover:border-[#EA580C] transition-colors flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-orange-50 text-[#EA580C]">
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <h2 className="text-base font-extrabold text-[#1E1B4B] group-hover:text-[#EA580C] transition-colors">
                          {card.title}
                        </h2>
                        <p className="text-xs text-slate-600 leading-relaxed">{card.desc}</p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#EA580C]">
                        <span>Explore Section</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </Link>
                  );
                })}
              </div>

              <p className="text-center text-xs text-slate-500">
                Fresh Hindi, Bhojpuri, Tamil, Telugu &amp; Malayalam guides are being verified and
                published. Check back shortly.
              </p>
            </section>
          )
        ) : (
          <section aria-label="Search header" className="pt-8 pb-6">
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setPlatformFilter('All');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#DC2626] hover:text-[#B91C1C] transition-colors mb-3"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>All Cinema &amp; Lead Stories</span>
            </button>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 [text-wrap:balance]">
              Search Results for &ldquo;{searchQuery.trim()}&rdquo;
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Verified Indian OTT platforms, theatrical windows, CBFC ratings, and spoiler-aware
              breakdowns ({language === 'All' ? 'All Languages' : language}).
            </p>
          </section>
        )}
      </div>

      {/* Full-Bleed White Visual Band: Where to Stream This Week Poster Rail */}
      {allMovies.length > 0 && (
        <>
          <section aria-labelledby="poster-rail-heading" className="bg-white border-y border-amber-200/70 py-10">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 pb-5 border-b border-slate-200">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <h2
                  id="poster-rail-heading"
                  className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900"
                >
                  Where to Stream This Week in India
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span>
                    Showing {filteredPosters.length}{' '}
                    {filteredPosters.length === 1 ? 'title' : 'titles'} in{' '}
                    <strong className="font-semibold text-slate-900">
                      {language === 'All' ? 'All Languages' : language}
                    </strong>
                    {platformFilter !== 'All' && (
                      <>
                        {' '}
                        on <strong className="font-semibold text-slate-900">{platformFilter}</strong>
                      </>
                    )}
                  </span>
                  {platformFilter !== 'All' && (
                    <button
                      type="button"
                      onClick={() => setPlatformFilter('All')}
                      className="text-xs font-bold text-[#EA580C] hover:text-[#C2410C] underline underline-offset-2"
                    >
                      Reset filter
                    </button>
                  )}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-800">
                CBFC Verified · Official OTT Only
              </span>
            </div>

            {/* Scrollable Filter Tabs on Mobile */}
            <div
              role="tablist"
              aria-label="Filter movies by streaming platform"
              className="flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
            >
              {PLATFORM_FILTERS.map((filter) => {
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
                    ) : filter === 'Saved' ? (
                      <Bookmark className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    ) : filter === 'Coming Soon' ? (
                      <CalendarClock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <Film className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span>
                      {filter === 'Saved' && watchlistSlugs.length > 0
                        ? `Saved (${watchlistSlugs.length})`
                        : filter}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Responsive Poster Grid */}
          {filteredPosters.length > 0 ? (
            <div className={`mt-6 grid ${posterGridColsClass} gap-4 sm:gap-5`}>
              {filteredPosters.map((movie) => (
                <PosterCard
                  key={movie.id}
                  movie={movie}
                  activePlatformFilter={platformFilter}
                />
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-10 text-center">
              <h3 className="text-lg font-bold text-slate-900">
                No matching titles found
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Try switching OTT platform filters, changing language, or clearing your search query.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setPlatformFilter('All');
                }}
                className="mt-4 rounded-lg bg-[#EA580C] px-4 py-2 text-xs font-bold text-white hover:bg-[#C2410C] transition-colors"
              >
                Show All Movies
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Latest "Ending Explained & Post-Credit Guides" Feed */}
      <section
        aria-labelledby="ending-feed-heading"
        className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 pt-10 pb-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h2
              id="ending-feed-heading"
              className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900"
            >
              Latest Ending Explained &amp; Post-Credit Guides
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">
              Spoiler-aware credits checks and deep-dive third-act breakdowns from the ARNZO desk.
            </p>
          </div>

          {!searchQuery.trim() && matchingEndingMovies.length > 4 && (
            <button
              type="button"
              onClick={() => setShowAllEndingGuides((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200/70 bg-white px-3.5 py-2 min-h-[38px] text-xs font-bold text-slate-800 hover:border-[#EA580C] hover:text-[#EA580C] transition-colors self-start sm:self-auto whitespace-nowrap"
            >
              {showAllEndingGuides ? (
                <>
                  <span>Show Fewer Guides</span>
                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                </>
              ) : (
                <>
                  <span>View All {matchingEndingMovies.length} Guides</span>
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                </>
              )}
            </button>
          )}
        </div>

        {visibleEndingMovies.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
            {visibleEndingMovies.map((movie) => (
              <EndingGuideCard key={movie.id} movie={movie} />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-xl border border-amber-200/70 bg-white p-8 text-center">
            <p className="text-sm text-slate-600">
              No ending guides match &ldquo;{searchQuery.trim()}&rdquo;.
            </p>
          </div>
        )}
      </section>
        </>
      )}
    </>
  );
}
