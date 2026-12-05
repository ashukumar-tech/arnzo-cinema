import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { MovieGuide } from '../types/movie';
import { PosterArtwork } from './PosterArtwork';

interface MagazineHeroProps {
  leadMovie: MovieGuide;
  secondaryMovies: MovieGuide[];
}

export function MagazineHero({
  leadMovie,
  secondaryMovies,
}: MagazineHeroProps) {
  const leadOtt = leadMovie.availability;
  const leadRating = leadMovie.cbfcRating;
  const leadHref = `/movie/${leadMovie.slug}`;

  return (
    <section aria-label="Featured magazine stories" className="pt-6 pb-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left 7 Columns: Large 16:9 Lead Story Card */}
        <article className="lg:col-span-7 flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <Link
            to={leadHref}
            className="group relative block w-full overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#DC2626]"
          >
            <PosterArtwork
              movie={leadMovie}
              variant="landscape"
              priority
              sizes="(max-width: 1023px) calc(100vw - 2rem), 740px"
              className="transition-transform duration-300 motion-reduce:transition-none group-hover:scale-[1.02]"
            />
            <div className="absolute right-4 top-4">
              <span className="inline-flex items-center gap-1 rounded-md bg-[#DC2626] px-2.5 py-1 font-mono-tabular text-xs font-extrabold text-white shadow-sm">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{leadMovie.score}% Score</span>
              </span>
            </div>
          </Link>

          <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600">
                <span className="text-[#DC2626] uppercase tracking-wider font-extrabold">
                  Exclusive Guide
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="text-slate-900 font-bold">{leadOtt.badgeText}</span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span>{leadMovie.primaryLanguage} · {leadMovie.genres.join(' / ')}</span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="font-mono-tabular">CBFC {leadRating}</span>
              </div>

              <h1 className="mt-2.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 leading-tight [text-wrap:balance]">
                <Link
                  to={leadHref}
                  className="hover:text-[#DC2626] transition-colors focus-visible:outline-none focus-visible:underline"
                >
                  {leadMovie.title}: Where to Stream &amp; Every Mid-Credits Clue Explained
                </Link>
              </h1>

              <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed line-clamp-2">
                {leadMovie.editorialHook}
              </p>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs font-medium text-slate-600">
                <span className="font-semibold text-slate-800">{leadMovie.byline}</span>
                <span className="mx-1.5 text-slate-400" aria-hidden="true">
                  ·
                </span>
                <span>{leadMovie.updatedAt}</span>
              </p>

              <Link
                to={leadHref}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#DC2626] px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-[#B91C1C] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
              >
                <span>Read Guide</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </article>

        {/* Right 5 Columns: 2 Stacked Secondary News/Guide Cards with strict 16:9 thumbnails */}
        <div className="lg:col-span-5 flex flex-col gap-5 justify-between">
          {secondaryMovies.slice(0, 2).map((movie) => {
            const ott = movie.availability;
            const rating = movie.cbfcRating;
            return (
              <article
                key={movie.id}
                className="group flex-1 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs transition-colors hover:border-slate-300"
              >
                <Link
                  to={`/movie/${movie.slug}`}
                  className="flex h-full w-full flex-col sm:flex-row sm:items-center text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#DC2626]"
                >
                  {/* Strict 16:9 Thumbnail Container */}
                  <div className="w-full sm:w-44 lg:w-44 xl:w-48 sm:ml-4 sm:my-4 sm:rounded-lg shrink-0 overflow-hidden bg-slate-900">
                    <PosterArtwork
                      movie={movie}
                      variant="landscape"
                      sizes="(max-width: 639px) calc(100vw - 2rem), 192px"
                      className="transition-transform duration-300 motion-reduce:transition-none group-hover:scale-[1.03]"
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4 sm:p-5 h-full">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold">
                        <span className="text-[#DC2626] uppercase tracking-wider font-bold">
                          {ott.badgeText} · {movie.primaryLanguage}
                        </span>
                        <span className="inline-flex items-center gap-1 text-slate-500 font-mono-tabular">
                          <Clock className="w-3 h-3" aria-hidden="true" />
                          {movie.timestampLabel}
                        </span>
                      </div>

                      <h2 className="mt-2 text-base sm:text-lg font-bold text-slate-900 leading-snug group-hover:text-[#DC2626] transition-colors line-clamp-2">
                        {movie.title}: {movie.tagline}
                      </h2>

                      <p className="mt-1.5 text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
                        {movie.editorialHook}
                      </p>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                      <span className="font-mono-tabular font-semibold text-slate-800">
                        {movie.score}% · {rating}
                      </span>
                      <span className="font-semibold text-[#DC2626] inline-flex items-center gap-1">
                        Read Guide
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
