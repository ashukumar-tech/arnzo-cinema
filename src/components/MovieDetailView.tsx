import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clapperboard,
  Clock,
  Eye,
  EyeOff,
  Film,
  Link2,
  MinusCircle,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
  Tv,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { getRelatedMovies } from '../data/movieRepository';
import { CreditStatus, MovieGuide } from '../types/movie';
import { MovieReactions } from './MovieReactions';
import { PlatformIcon } from './PlatformIcon';
import { PosterArtwork } from './PosterArtwork';
import { LanguageToggle } from './RegionToggle';
import { SITE_ORIGIN } from './SeoHead';

interface MovieDetailViewProps {
  movie: MovieGuide;
}

const DEFAULT_WORDS_PER_MINUTE = 200;

export interface ReadingTimeEstimate {
  minutes: number;
  wordCount: number;
  label: string;
}

export function useReadingTime(
  textChunks: Array<string | undefined>,
  wordsPerMinute = DEFAULT_WORDS_PER_MINUTE
): ReadingTimeEstimate {
  const combinedText = textChunks
    .filter((chunk): chunk is string => Boolean(chunk && chunk.trim()))
    .join(' ')
    .trim();

  return useMemo(() => {
    const wordCount = combinedText ? combinedText.split(/\s+/).filter(Boolean).length : 0;
    const minutes = Math.max(1, Math.ceil(wordCount / wordsPerMinute));
    return {
      minutes,
      wordCount,
      label: `${minutes} min read`,
    };
  }, [combinedText, wordsPerMinute]);
}

function CreditStatusBadge({ label, status }: { label: string; status: CreditStatus }) {
  const badgeStyle =
    status === 'Yes'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
      : status === 'No'
        ? 'border-slate-200 bg-slate-100 text-slate-700'
        : 'border-indigo-200 bg-indigo-50 text-indigo-800';

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5">
      <span className="text-xs font-bold uppercase tracking-wider text-slate-600">{label}</span>
      <span
        className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono-tabular text-xs font-bold ${badgeStyle}`}
      >
        {status === 'Yes' ? (
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        ) : status === 'No' ? (
          <MinusCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        ) : (
          <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        )}
        <span>{status}</span>
      </span>
    </div>
  );
}

export function MovieDetailView({ movie }: MovieDetailViewProps) {
  const { movies: allMovies, language, setLanguage, isInWatchlist, toggleWatchlist } = useSite();
  const saved = isInWatchlist(movie.slug);
  const articleRef = useRef<HTMLElement | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [showSpoiler, setShowSpoiler] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    setOpenFaqIndex(0);
    setShowSpoiler(false);
    setCopiedLink(false);
    setScrollProgress(0);
  }, [movie.id]);

  useEffect(() => {
    let frameId: number | null = null;

    const updateProgress = () => {
      const el = articleRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const articleTop = window.scrollY + rect.top;
      const maxScroll = Math.max(1, el.offsetHeight - window.innerHeight + articleTop);
      const current = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      setScrollProgress(current);
    };

    const handleScroll = () => {
      if (frameId !== null) return;
      frameId = window.requestAnimationFrame(() => {
        updateProgress();
        frameId = null;
      });
    };

    updateProgress();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, [movie.id, showSpoiler, openFaqIndex]);

  const handleCopyGuideLink = async () => {
    const shareUrl = `${SITE_ORIGIN}/movie/${movie.slug}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Fallback confirmation for restricted iframe clipboards
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2200);
  };

  const comparisonRows = movie.availability.platforms;

  const ageRating = `CBFC ${movie.cbfcRating}`;

  const { sameService: sameServiceRecommendation, sameGenre: sameGenreRecommendation } = useMemo(
    () => getRelatedMovies(movie, allMovies),
    [allMovies, movie]
  );

  const guideReadingTime = useReadingTime([
    movie.title,
    movie.tagline,
    movie.editorialHook,
    movie.endingExcerpt,
    movie.verdict.bestFor,
    movie.verdict.skipIf,
    movie.verdict.contentWarning,
    movie.viewingGuide.synopsis,
    ...movie.viewingGuide.whatToKnow,
    movie.viewingGuide.contentAdvisory,
    movie.postCreditInfo.note,
    movie.endingBreakdown.postCreditCount,
    movie.endingBreakdown.endingExplanation,
    movie.endingBreakdown.postCreditSummary,
    ...movie.faqs.flatMap((faq) => [faq.question, faq.answer]),
  ]);

  const spoilerReadingTime = useReadingTime([
    movie.endingExcerpt,
    movie.postCreditInfo.note,
    movie.endingBreakdown.postCreditCount,
    movie.endingBreakdown.endingExplanation,
    movie.endingBreakdown.postCreditSummary,
  ]);

  const progressPercent = Math.round(scrollProgress * 100);

  return (
    <>
      <div
        role="progressbar"
        aria-label="Viewing guide reading progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progressPercent}
        className="fixed top-0 left-0 right-0 z-50 h-[3px] bg-slate-200/70 pointer-events-none"
      >
        <div
          className="h-full w-full origin-left bg-[#3730A3] transition-transform duration-75 ease-out motion-reduce:transition-none"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      <article
        ref={articleRef}
        className="mx-auto max-w-[960px] px-4 sm:px-6 lg:px-8 py-8 sm:py-10"
      >
      {/* Header Trust & Single Compact Navigation Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div className="space-y-1.5">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs text-slate-600"
          >
            <Link
              to="/"
              className="inline-flex items-center gap-1 font-bold text-[#3730A3] hover:text-[#312E81] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>All Guides</span>
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            <Link to="/" className="font-semibold text-slate-600 hover:text-[#3730A3] transition-colors">
              Movies
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            <span className="font-semibold text-slate-900 truncate max-w-[180px] sm:max-w-none">
              {movie.title}
            </span>
          </nav>

          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Verified for India ({movie.languages.join(', ')}) · {movie.verifiedDate}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopyGuideLink}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 min-h-[34px] text-xs font-semibold text-slate-700 hover:border-slate-300 hover:text-slate-900 transition-colors"
          >
            {copiedLink ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                <span className="text-emerald-700">Guide link copied</span>
              </>
            ) : (
              <>
                <Link2 className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                <span>Copy Guide Link</span>
              </>
            )}
          </button>

          <LanguageToggle language={language} onChange={setLanguage} />
        </div>
      </div>

      {/* Sticky Quick Jump Links */}
      <nav
        aria-label="Guide quick links"
        className="sticky top-16 z-20 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 py-2.5 bg-[#F8FAFC]/95 backdrop-blur-sm border-b border-slate-200 flex items-center gap-x-2.5 gap-y-1 overflow-x-auto whitespace-nowrap sm:flex-wrap sm:overflow-visible text-xs font-semibold text-slate-600"
      >
        <span className="text-slate-500 uppercase tracking-wider text-[11px] font-bold">
          Jump to:
        </span>
        <a href="#quick-verdict" className="hover:text-[#3730A3] transition-colors">
          Quick Verdict
        </a>
        <span aria-hidden="true" className="text-slate-300">
          ·
        </span>
        <a href="#where-to-watch" className="hover:text-[#3730A3] transition-colors">
          Where to Watch
        </a>
        <span aria-hidden="true" className="text-slate-300">
          ·
        </span>
        <a href="#plot-guide" className="hover:text-[#3730A3] transition-colors">
          Plot Guide
        </a>
        <span aria-hidden="true" className="text-slate-300">
          ·
        </span>
        <a href="#ending-explained" className="hover:text-[#3730A3] transition-colors">
          Ending &amp; Post-Credits
        </a>
        <span aria-hidden="true" className="text-slate-300">
          ·
        </span>
        <a href="#guide-faq" className="hover:text-[#3730A3] transition-colors">
          FAQ
        </a>
      </nav>

      {/* Split Editorial Header */}
      <header className="mt-4 grid grid-cols-1 md:grid-cols-12 gap-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-xs">
        <div className="md:col-span-4">
          <div className="overflow-hidden rounded-xl border border-slate-200 shadow-sm max-w-[260px] mx-auto md:max-w-none">
            <PosterArtwork
              movie={movie}
              variant="poster"
              priority
              sizes="(max-width: 767px) 260px, 280px"
            />
          </div>
        </div>

        <div className="md:col-span-8 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600">
                <span className="text-[#3730A3]">{movie.status}</span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span>{movie.genres.join(' / ')}</span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="font-mono-tabular text-slate-800">{ageRating}</span>
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void toggleWatchlist(movie.slug)}
                  aria-pressed={saved}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3730A3] ${
                    saved
                      ? 'border-[#3730A3] bg-indigo-50 text-[#3730A3]'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} aria-hidden="true" />
                  <span>{saved ? 'Saved' : 'Save Guide'}</span>
                </button>
                <span className="inline-flex items-center gap-1 rounded bg-[#3730A3] px-2.5 py-1 font-mono-tabular text-xs font-extrabold text-white">
                  {movie.score}% Critic Score
                </span>
              </div>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight [text-wrap:balance]">
              {movie.title}
            </h1>

            {/* Medium-style Editorial Byline & Calculated Reading Time */}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
              <span
                aria-hidden="true"
                className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-slate-900 text-[10px] font-extrabold text-white"
              >
                A
              </span>
              <span className="font-semibold text-slate-900">{movie.byline}</span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                <BookOpen className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
                <span>{guideReadingTime.label}</span>
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="text-slate-500">{movie.updatedAt}</span>
            </div>

            <p className="arnzo-quick-answer text-base text-slate-600 leading-relaxed">{movie.editorialHook}</p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100 text-xs">
              <div>
                <p className="text-slate-500 font-medium flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#3730A3]" aria-hidden="true" />
                  Release Date
                </p>
                <p className="mt-0.5 font-mono-tabular font-semibold text-slate-900">
                  {movie.releaseDate}
                </p>
              </div>
              <div>
                <p className="text-slate-500 font-medium flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#3730A3]" aria-hidden="true" />
                  Runtime
                </p>
                <p className="mt-0.5 font-mono-tabular font-semibold text-slate-900">
                  {movie.runtimeMinutes} mins
                </p>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <p className="text-slate-500 font-medium flex items-center gap-1">
                  <Film className="w-3.5 h-3.5 text-[#3730A3]" aria-hidden="true" />
                  Format Specs
                </p>
                <p className="mt-0.5 font-semibold text-slate-900 truncate">
                  {movie.formatTags.join(' · ')}
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-3 text-xs text-slate-600 flex flex-wrap items-center justify-between gap-2">
            <span>
              Director: <strong className="text-slate-900">{movie.director}</strong> · Starring:{' '}
              {movie.starring.join(', ')}
            </span>
            <span className="font-medium text-slate-500">{movie.updatedAt}</span>
          </div>
        </div>
      </header>

      {/* Quick "Should You Watch?" Verdict Card */}
      <section
        id="quick-verdict"
        aria-labelledby="quick-verdict-heading"
        className="arnzo-quick-answer mt-8 scroll-mt-24 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <h2 id="quick-verdict-heading" className="text-lg sm:text-xl font-extrabold text-slate-900">
            Should You Watch {movie.title}?
          </h2>
          <span className="font-mono-tabular text-xs font-bold text-[#3730A3]">
            {movie.score}% Editorial Score
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-4 space-y-1.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800">
              <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Best For</span>
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">{movie.verdict.bestFor}</p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-1.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700">
              <ThumbsDown className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
              <span>Skip If</span>
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">{movie.verdict.skipIf}</p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-1.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-800">
              <AlertTriangle className="w-3.5 h-3.5 text-[#3730A3]" aria-hidden="true" />
              <span>Age / Content Note ({ageRating})</span>
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">{movie.verdict.contentWarning}</p>
          </div>
        </div>
      </section>

      {/* Audience Pulse Reactions */}
      <MovieReactions slug={movie.slug} />

      {/* India OTT & Theatrical "Where to Watch" Matrix (Mobile Cards + Desktop Table) */}
      <section id="where-to-watch" aria-labelledby="comparison-table-heading" className="mt-8 scroll-mt-20">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2
            id="comparison-table-heading"
            className="text-xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2"
          >
            <Tv className="w-5 h-5 text-[#3730A3]" aria-hidden="true" />
            <span>Where to Watch in India</span>
          </h2>
          <span className="text-xs font-medium text-slate-600">
            Audio: {movie.languages.join(', ')}
          </span>
        </div>

        {/* Mobile Card Stack */}
        <div className="grid gap-2.5 md:hidden">
          {comparisonRows.map((row, idx) => {
            const isActive = idx === 0;
            return (
              <div
                key={`mobile-${row.id}-${row.accessType}-${idx}`}
                className={`rounded-xl border p-4 space-y-2.5 ${
                  isActive
                    ? 'border-slate-300 bg-white shadow-xs'
                    : 'border-slate-200 bg-slate-50/90 text-slate-600'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold text-slate-900">
                    <PlatformIcon platformId={row.id} className="w-4 h-4 text-slate-700" />
                    <span>{row.name}</span>
                  </div>
                  <span
                    className={`inline-flex items-center rounded border px-2 py-0.5 font-mono-tabular text-xs font-bold ${
                      isActive
                        ? 'border-indigo-200 bg-indigo-50 text-[#3730A3]'
                        : 'border-slate-200 bg-slate-100 text-slate-600'
                    }`}
                  >
                    India
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span
                    className={`inline-flex items-center rounded px-2 py-0.5 font-semibold ${
                      row.accessType === 'Stream'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : row.accessType === 'In Theaters'
                          ? 'bg-indigo-50 text-indigo-800 border border-indigo-200'
                          : 'bg-slate-100 text-slate-700 border border-slate-200'
                    }`}
                  >
                    {row.accessType}
                  </span>
                  <span className="font-mono-tabular font-medium text-slate-700">
                    {row.formatLabel}
                  </span>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-500">{row.priceNote ?? 'Standard tier'}</span>
                  <span className="font-mono-tabular font-semibold text-slate-700">
                    {row.releaseDate}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop 5-Column Comparison Table */}
        <div className="hidden md:block overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-600">
                <th scope="col" className="px-4 py-3">
                  Platform
                </th>
                <th scope="col" className="px-4 py-3">
                  Languages
                </th>
                <th scope="col" className="px-4 py-3">
                  Access Type
                </th>
                <th scope="col" className="px-4 py-3">
                  Format
                </th>
                <th scope="col" className="px-4 py-3">
                  Release Date
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {comparisonRows.map((row, idx) => {
                const isActive = idx === 0;
                return (
                  <tr
                    key={`${row.id}-${row.accessType}-${idx}`}
                    className={isActive ? 'bg-white' : 'bg-slate-50/70 text-slate-600'}
                  >
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      <div className="flex items-center gap-2">
                        <PlatformIcon
                          platformId={row.id}
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? 'text-slate-800' : 'text-slate-500'
                          }`}
                        />
                        <span>{row.name}</span>
                      </div>
                      {row.priceNote && (
                        <div className="pl-6 text-xs font-normal text-slate-500">
                          {row.priceNote}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center rounded border px-2 py-0.5 font-mono-tabular text-xs font-bold ${
                          isActive
                            ? 'border-indigo-200 bg-indigo-50 text-[#3730A3]'
                            : 'border-slate-200 bg-slate-100 text-slate-600'
                        }`}
                      >
                        {movie.primaryLanguage}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold ${
                          row.accessType === 'Stream'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : row.accessType === 'In Theaters'
                              ? 'bg-indigo-50 text-indigo-800 border border-indigo-200'
                              : 'bg-slate-100 text-slate-700 border border-slate-200'
                        }`}
                      >
                        {row.accessType}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap font-mono-tabular text-xs font-medium text-slate-700">
                      {row.formatLabel}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap font-mono-tabular text-xs text-slate-600">
                      {row.releaseDate}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Plot & Viewing Guide */}
      <section
        id="plot-guide"
        aria-labelledby="plot-guide-heading"
        className="mt-8 scroll-mt-24 rounded-xl border border-slate-200 bg-white p-5 sm:p-7 shadow-xs space-y-4"
      >
        <h2 id="plot-guide-heading" className="text-xl font-extrabold tracking-tight text-slate-900">
          Plot &amp; Viewing Guide
        </h2>
        <p className="text-base text-slate-700 leading-relaxed max-w-[68ch]">
          {movie.viewingGuide.synopsis}
        </p>

        {movie.sceneImages?.[0]?.url && (
          <figure className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
            <img
              src={movie.sceneImages[0].url}
              alt={movie.sceneImages[0].alt || `${movie.title} still`}
              width={1200}
              height={675}
              loading="lazy"
              decoding="async"
              className="aspect-video w-full object-cover"
            />
            {movie.sceneImages[0].caption && (
              <figcaption className="px-4 py-2 text-xs text-slate-600 border-t border-slate-200/80">
                {movie.sceneImages[0].caption}
              </figcaption>
            )}
          </figure>
        )}

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            What to Know Before Watching
          </h3>
          <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed">
            {movie.viewingGuide.whatToKnow.map((tip, index) => (
              <li key={index}>{tip}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Spoiler-Safe Post-Credit Status Box & Ending Breakdown */}
      <section
        id="ending-explained"
        aria-labelledby="ending-guide-heading"
        className="mt-8 scroll-mt-20 rounded-xl border border-slate-200 bg-white p-5 sm:p-7 shadow-xs space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="ending-guide-heading"
            className="text-xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2"
          >
            <Clapperboard className="w-5 h-5 text-[#3730A3]" aria-hidden="true" />
            <span>Ending &amp; Post-Credit Breakdown</span>
          </h2>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
              <BookOpen className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
              <span>{spoilerReadingTime.label}</span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="font-mono-tabular text-slate-500">
                {spoilerReadingTime.wordCount} words
              </span>
            </span>
            <span className="rounded bg-indigo-50 border border-indigo-200 px-2.5 py-1 font-mono-tabular text-xs font-bold text-[#3730A3]">
              {movie.endingBreakdown.postCreditCount}
            </span>
          </div>
        </div>

        {/* Dedicated Spoiler-Free Post-Credit Scene Status Box */}
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Post-Credit Scene Status Check (Spoiler-Free)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <CreditStatusBadge label="Mid-Credits" status={movie.postCreditInfo.midCredits} />
            <CreditStatusBadge label="Post-Credits" status={movie.postCreditInfo.postCredits} />
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">{movie.postCreditInfo.note}</p>
        </div>

        {/* Spoiler Guard Toggle */}
        {movie.sceneImages?.[1]?.url && (
          <figure className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
            <img
              src={movie.sceneImages[1].url}
              alt={movie.sceneImages[1].alt || `${movie.title} ending breakdown still`}
              width={1200}
              height={675}
              loading="lazy"
              decoding="async"
              className="aspect-video w-full object-cover"
            />
            {movie.sceneImages[1].caption && (
              <figcaption className="px-4 py-2 text-xs text-slate-600 border-t border-slate-200/80">
                {movie.sceneImages[1].caption}
              </figcaption>
            )}
          </figure>
        )}

        <div className="space-y-3 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-slate-900">
                Full Ending &amp; Post-Credit Breakdown
              </p>
              <p className="text-xs text-slate-600">
                Hidden by default so theatergoers don’t see plot spoilers.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowSpoiler((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:border-slate-900 transition-colors"
            >
              {showSpoiler ? (
                <>
                  <EyeOff className="w-3.5 h-3.5 text-[#3730A3]" aria-hidden="true" />
                  <span>Hide Spoilers</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5 text-[#3730A3]" aria-hidden="true" />
                  <span>Reveal Full Ending &amp; Post-Credit Breakdown</span>
                </>
              )}
            </button>
          </div>

          {showSpoiler && (
            <div className="rounded-lg border border-red-200 bg-red-50/40 p-4 space-y-2.5 text-sm sm:text-base text-slate-800 leading-relaxed">
              <p>{movie.endingBreakdown.endingExplanation}</p>
              <p className="pt-2.5 border-t border-red-200/70 text-xs sm:text-sm text-slate-700">
                <strong className="text-[#991B1B]">What Happens in the Credits:</strong>{' '}
                {movie.endingBreakdown.postCreditSummary}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Interactive FAQ Accordion */}
      <section id="guide-faq" aria-labelledby="faq-heading" className="mt-8 scroll-mt-20 space-y-3">
        <h2 id="faq-heading" className="text-xl font-extrabold tracking-tight text-slate-900">
          Frequently Asked Questions
        </h2>

        <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          {movie.faqs.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={faq.question}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm sm:text-base font-bold text-slate-900 hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#3730A3]"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 text-slate-500 transition-transform duration-150 ${
                      isOpen ? 'rotate-180 text-[#3730A3]' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* "What to Watch Next" Smart Rows (Semantic Link Cards) */}
      <section aria-labelledby="watch-next-heading" className="mt-10 pt-8 border-t border-slate-200 space-y-8">
        <div>
          <h2 id="watch-next-heading" className="text-xl font-extrabold tracking-tight text-slate-900">
            What to Watch Next
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-600">
            Browse related Indian cinema guides by OTT platform or genre.
          </p>
        </div>

        {/* Row 1: Same OTT Platform Picks */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
            {sameServiceRecommendation.heading}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {sameServiceRecommendation.items.map((item) => {
              const itemOtt = item.availability;
              return (
                <Link
                  key={item.id}
                  to={`/movie/${item.slug}`}
                  className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-left shadow-xs hover:border-slate-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3730A3]"
                >
                  <div className="w-full overflow-hidden">
                    <PosterArtwork
                      movie={item}
                      variant="landscape"
                      sizes="(max-width: 639px) calc(100vw - 2rem), 290px"
                      className="transition-transform duration-300 motion-reduce:transition-none group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-3.5">
                    <div>
                      <p className="inline-flex items-center gap-1.5 font-mono-tabular text-[11px] font-bold text-[#3730A3]">
                        <PlatformIcon
                          platformId={itemOtt.primaryPlatformId}
                          className="w-3 h-3 shrink-0"
                        />
                        <span>
                          {itemOtt.primaryLabel} · {itemOtt.actionSummary}
                        </span>
                      </p>
                      <p className="mt-1 text-sm font-bold text-slate-900 group-hover:text-[#3730A3] transition-colors line-clamp-1">
                        {item.title}
                      </p>
                    </div>
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
                      <span>Open Guide</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Row 2: Same Genre */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
            {sameGenreRecommendation.heading}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {sameGenreRecommendation.items.map((item) => {
              const itemOtt = item.availability;
              const itemRating = `CBFC ${item.cbfcRating}`;
              return (
                <Link
                  key={item.id}
                  to={`/movie/${item.slug}`}
                  className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-left shadow-xs hover:border-slate-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3730A3]"
                >
                  <div className="w-full overflow-hidden">
                    <PosterArtwork
                      movie={item}
                      variant="landscape"
                      sizes="(max-width: 639px) calc(100vw - 2rem), 290px"
                      className="transition-transform duration-300 motion-reduce:transition-none group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-3.5">
                    <div>
                      <p className="font-mono-tabular text-[11px] font-semibold text-slate-600">
                        {item.score}% · {itemRating} · {item.genres.join(' / ')}
                      </p>
                      <p className="mt-1 text-sm font-bold text-slate-900 group-hover:text-[#3730A3] transition-colors line-clamp-1">
                        {item.title}
                      </p>
                    </div>
                    <span className="mt-2 inline-flex items-center justify-between text-xs font-semibold text-[#3730A3]">
                      <span>{itemOtt.badgeText}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
      </article>
    </>
  );
}
