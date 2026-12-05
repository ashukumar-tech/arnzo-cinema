import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, MinusCircle } from 'lucide-react';
import { MovieGuide } from '../types/movie';
import { PosterArtwork } from './PosterArtwork';

interface EndingGuideCardProps {
  movie: MovieGuide;
}

export function EndingGuideCard({ movie }: EndingGuideCardProps) {
  const ott = movie.availability;
  const hasBonusScene =
    movie.postCreditInfo.midCredits === 'Yes' || movie.postCreditInfo.postCredits === 'Yes';
  const isUnconfirmed =
    movie.postCreditInfo.midCredits === 'Unconfirmed' ||
    movie.postCreditInfo.postCredits === 'Unconfirmed';

  return (
    <article className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs transition-colors hover:border-slate-300">
      <Link
        to={`/movie/${movie.slug}`}
        className="flex h-full w-full flex-col sm:flex-row sm:items-center text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#3730A3]"
      >
        {/* Strict 16:9 Left Thumbnail */}
        <div className="w-full sm:w-52 md:w-56 sm:ml-4 sm:my-4 sm:rounded-lg shrink-0 overflow-hidden bg-slate-900">
          <PosterArtwork
            movie={movie}
            variant="landscape"
            sizes="(max-width: 639px) calc(100vw - 2rem), 224px"
            className="transition-transform duration-300 motion-reduce:transition-none group-hover:scale-[1.03]"
          />
        </div>

        {/* Right Editorial Meta & Excerpt */}
        <div className="flex flex-1 flex-col justify-between p-4 sm:p-5 h-full">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider">
              <span className="text-[#3730A3]">Ending Explained</span>
              <span
                className={`inline-flex items-center gap-1 font-mono-tabular ${
                  hasBonusScene
                    ? 'text-emerald-700'
                    : isUnconfirmed
                      ? 'text-indigo-700'
                      : 'text-slate-600'
                }`}
              >
                {hasBonusScene ? (
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                ) : isUnconfirmed ? (
                  <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <MinusCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>{movie.endingBreakdown.postCreditCount}</span>
              </span>
            </div>

            <h3 className="mt-1.5 text-base sm:text-lg font-bold text-slate-900 leading-snug group-hover:text-[#3730A3] transition-colors line-clamp-2">
              {movie.title} Ending Explained &amp; Post-Credit Scene Guide
            </h3>

            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed line-clamp-2">
              {movie.endingExcerpt}
            </p>
          </div>

          <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span className="font-semibold text-slate-700">
              {movie.primaryLanguage} · {ott.badgeText}
            </span>
            <span className="inline-flex items-center gap-1 font-mono-tabular text-slate-500">
              <Clock className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
              {movie.readTimeMinutes} min read
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
