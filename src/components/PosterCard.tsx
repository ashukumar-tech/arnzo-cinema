import { Link } from 'react-router-dom';
import { Award, Bookmark, CheckCircle2 } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { MovieGuide, PlatformEntry, PlatformFilter, PlatformId } from '../types/movie';
import { PlatformIcon } from './PlatformIcon';
import { PosterArtwork } from './PosterArtwork';

interface PosterCardProps {
  movie: MovieGuide;
  activePlatformFilter?: PlatformFilter;
}

const PLATFORM_BAR_STYLES: Record<PlatformId, { bg: string; text: string }> = {
  jiocinema: { bg: 'bg-[#D9008D]', text: 'text-white' },
  hotstar: { bg: 'bg-[#0F1014]', text: 'text-white' },
  netflix: { bg: 'bg-[#E50914]', text: 'text-white' },
  prime: { bg: 'bg-[#00A8E1]', text: 'text-slate-950' },
  sonyliv: { bg: 'bg-[#4F46E5]', text: 'text-white' },
  zee5: { bg: 'bg-[#7C3AED]', text: 'text-white' },
  theaters: { bg: 'bg-amber-600', text: 'text-white' },
};

function formatFilteredAction(entry: PlatformEntry): string {
  if (entry.accessType === 'Stream') {
    const shortDate = entry.releaseDate.replace(', 2026', '').replace(', 2027', '');
    return `Stream · ${shortDate}`;
  }
  if (entry.accessType === 'Rent / Buy') {
    return entry.priceNote ?? 'Rent / Buy';
  }
  if (entry.accessType === 'In Theaters') {
    const shortDate = entry.releaseDate.replace(', 2026', '');
    return `Theaters · ${shortDate}`;
  }
  return entry.releaseDate.replace(', 2026', '').replace(', 2027', '');
}

export function PosterCard({
  movie,
  activePlatformFilter = 'All',
}: PosterCardProps) {
  const { isInWatchlist, toggleWatchlist } = useSite();
  const saved = isInWatchlist(movie.slug);
  const ott = movie.availability;

  const isSpecificPlatformFilter =
    activePlatformFilter !== 'All' &&
    activePlatformFilter !== 'Saved' &&
    activePlatformFilter !== 'In Theaters' &&
    activePlatformFilter !== 'Coming Soon';

  const matchedPlatform = isSpecificPlatformFilter
    ? ott.platforms.find((p) =>
        p.name.toLowerCase().includes(activePlatformFilter.toLowerCase())
      )
    : undefined;

  const barPlatformId = matchedPlatform ? matchedPlatform.id : ott.primaryPlatformId;
  const barLabel = matchedPlatform ? matchedPlatform.name : ott.primaryLabel;
  const barAction = matchedPlatform ? formatFilteredAction(matchedPlatform) : ott.actionSummary;

  const barStyle = PLATFORM_BAR_STYLES[barPlatformId];
  const isCertified = movie.score >= 90;
  const isFresh = movie.score >= 85;
  const rating = movie.cbfcRating;

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs transition-transform duration-150 motion-reduce:transition-none motion-reduce:hover:translate-y-0 hover:-translate-y-0.5 hover:shadow-md">
      {/* Vertical 2:3 Illustrated Movie Poster */}
      <div className="relative w-full overflow-hidden">
        <Link
          to={`/movie/${movie.slug}`}
          className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#DC2626]"
        >
          <PosterArtwork
            movie={movie}
            variant="poster"
            sizes="(max-width: 1023px) 46vw, 240px"
            className="transition-transform duration-300 motion-reduce:transition-none group-hover:scale-[1.03]"
          />

          {/* Top-Left Format Spec Pill */}
          {movie.formatTags[0] && (
            <div className="absolute left-2.5 top-2.5">
              <span className="inline-flex items-center rounded bg-slate-950/75 px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold tracking-tight text-white">
                {movie.formatTags[0]}
              </span>
            </div>
          )}

          {/* Top-Right Score Badge with Fresh/Certified Glyph */}
          <div className="absolute right-2.5 top-2.5">
            <span
              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono-tabular text-xs font-extrabold shadow-sm ${
                isFresh ? 'bg-[#DC2626] text-white' : 'bg-amber-500 text-slate-950'
              }`}
            >
              {isCertified ? (
                <Award className="w-3 h-3 shrink-0" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
              )}
              <span>{movie.score}%</span>
            </span>
          </div>
        </Link>

        {/* Watchlist Bookmark Button (sibling to Link for valid accessible HTML) */}
        <button
          type="button"
          onClick={() => void toggleWatchlist(movie.slug)}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${movie.title} from watchlist` : `Save ${movie.title} to watchlist`}
          className={`absolute bottom-2.5 right-2.5 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] ${
            saved
              ? 'border-[#DC2626] bg-[#DC2626] text-white shadow-md'
              : 'border-white/40 bg-slate-950/70 text-white hover:bg-slate-950/90'
          }`}
        >
          <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} aria-hidden="true" />
        </button>
      </div>

      <Link
        to={`/movie/${movie.slug}`}
        className="flex flex-1 flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#DC2626]"
      >

        {/* Bottom Metadata: Title, Genre & Territory Rating */}
        <div className="flex flex-1 flex-col justify-between p-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 leading-snug line-clamp-1 group-hover:text-[#DC2626] transition-colors">
              {movie.title}
            </h3>
            <div className="mt-1 flex items-center justify-between gap-2 text-xs text-slate-600">
              <span className="truncate">
                {movie.primaryLanguage} · {movie.runtimeMinutes}m
              </span>
              <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono-tabular text-[11px] font-bold text-slate-700 shrink-0">
                {rating}
              </span>
            </div>
          </div>
        </div>

        {/* Color-Coded Context-Aware Streaming Platform Bar */}
        <div
          className={`flex items-center justify-between gap-2 px-3 py-2 text-xs font-bold ${barStyle.bg} ${barStyle.text}`}
        >
          <span className="inline-flex items-center gap-1.5 min-w-0">
            <PlatformIcon platformId={barPlatformId} className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{barLabel}</span>
          </span>
          <span className="font-mono-tabular text-[10px] tracking-tight opacity-95 shrink-0">
            {barAction}
          </span>
        </div>
      </Link>
    </article>
  );
}
