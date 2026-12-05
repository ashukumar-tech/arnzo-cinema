import { Link } from 'react-router-dom';
import { ArrowRight, Award, CheckCircle2 } from 'lucide-react';
import { EditorialCategory, LanguageFilter, MovieGuide } from '../types/movie';
import { PlatformIcon } from './PlatformIcon';
import { PosterArtwork } from './PosterArtwork';

interface CriticsChoiceHeroProps {
  category: EditorialCategory;
  movies: MovieGuide[];
  language: LanguageFilter;
}

const CATEGORY_HERO_LABEL: Record<EditorialCategory, string> = {
  'ott-releases': 'Critics Choice · Top 3 OTT Releases',
  'ending-explained': 'Critics Choice · Top 3 Ending Guides',
  'box-office': 'Critics Choice · Top 3 Box Office Picks',
  'coming-soon': 'Critics Choice · Top 3 Coming Soon',
};

export function CriticsChoiceHero({
  category,
  movies,
  language,
}: CriticsChoiceHeroProps) {
  if (movies.length === 0) {
    return null;
  }

  const [leadPick, ...runnerUps] = movies.slice(0, 3);
  const leadOtt = leadPick.availability;
  const leadRating = leadPick.cbfcRating;
  const leadHref = `/movie/${leadPick.slug}`;

  return (
    <section
      aria-labelledby="critics-choice-heading"
      className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 pb-10"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <Award className="w-4 h-4 text-[#3730A3] shrink-0" aria-hidden="true" />
          <h2
            id="critics-choice-heading"
            className="text-sm font-extrabold uppercase tracking-wider text-slate-900"
          >
            {CATEGORY_HERO_LABEL[category]}
          </h2>
        </div>
        <span className="font-mono-tabular text-xs font-semibold text-slate-600">
          3 Editor-Verified Selections · {language === 'All' ? 'India' : language}
        </span>
      </div>

      <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left 7 Columns: #1 Critics Choice Lead Pick */}
        <article className="lg:col-span-7 flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <Link
            to={leadHref}
            className="group relative block w-full overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#3730A3]"
          >
            <PosterArtwork
              movie={leadPick}
              variant="landscape"
              priority
              sizes="(max-width: 1023px) calc(100vw - 2rem), 740px"
              className="transition-transform duration-300 motion-reduce:transition-none group-hover:scale-[1.02]"
            />

            <div className="absolute left-4 top-4">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-950/85 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-indigo-200 shadow-sm">
                <Award className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>#1 Critics Choice</span>
              </span>
            </div>

            <div className="absolute right-4 top-4">
              <span className="inline-flex items-center gap-1 rounded-md bg-[#3730A3] px-2.5 py-1 font-mono-tabular text-xs font-extrabold text-white shadow-sm">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{leadPick.score}% Score</span>
              </span>
            </div>
          </Link>

          <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600">
                <span className="inline-flex items-center gap-1 text-slate-900 font-bold">
                  <PlatformIcon
                    platformId={leadOtt.primaryPlatformId}
                    className="w-3.5 h-3.5 text-[#3730A3]"
                  />
                  <span>{leadOtt.badgeText}</span>
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span>{leadPick.primaryLanguage} · {leadPick.genres.join(' / ')}</span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="font-mono-tabular">{leadRating}</span>
                {leadPick.boxOfficeGross && (
                  <>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="font-mono-tabular text-slate-700">
                      {leadPick.boxOfficeGross}
                    </span>
                  </>
                )}
              </div>

              <h3 className="mt-2.5 text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 leading-tight [text-wrap:balance]">
                <Link
                  to={leadHref}
                  className="hover:text-[#3730A3] transition-colors focus-visible:outline-none focus-visible:underline"
                >
                  {leadPick.title}: {leadPick.tagline}
                </Link>
              </h3>

              <p className="mt-2.5 text-sm text-slate-600 leading-relaxed line-clamp-2">
                {leadPick.verdict.bestFor}
              </p>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs font-medium text-slate-600">
                <span className="font-semibold text-slate-800">{leadOtt.primaryLabel}</span>
                <span className="mx-1.5 text-slate-400" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono-tabular">{leadOtt.actionSummary}</span>
              </p>

              <Link
                to={leadHref}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#3730A3] px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-[#312E81] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3730A3]"
              >
                <span>Open Guide</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </article>

        {/* Right 5 Columns: #2 & #3 Critics Choice Runner-Up Cards */}
        <div className="lg:col-span-5 flex flex-col gap-5 justify-between">
          {runnerUps.map((movie, index) => {
            const ott = movie.availability;
            const rating = movie.cbfcRating;
            const rankNumber = index + 2;

            return (
              <article
                key={movie.id}
                className="group flex-1 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs transition-colors hover:border-slate-300"
              >
                <Link
                  to={`/movie/${movie.slug}`}
                  className="flex h-full w-full flex-col sm:flex-row sm:items-center text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#3730A3]"
                >
                  <div className="relative w-full sm:w-44 xl:w-48 sm:ml-4 sm:my-4 sm:rounded-lg shrink-0 overflow-hidden bg-slate-900">
                    <PosterArtwork
                      movie={movie}
                      variant="landscape"
                      sizes="(max-width: 639px) calc(100vw - 2rem), 192px"
                      className="transition-transform duration-300 motion-reduce:transition-none group-hover:scale-[1.03]"
                    />
                    <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded bg-slate-950/85 px-2 py-0.5 font-mono-tabular text-[10px] font-extrabold uppercase tracking-wider text-indigo-200">
                      #{rankNumber} Pick
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4 sm:p-5 h-full">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold">
                        <span className="inline-flex items-center gap-1 text-[#3730A3] uppercase tracking-wider font-bold">
                          <PlatformIcon
                            platformId={ott.primaryPlatformId}
                            className="w-3 h-3 shrink-0"
                          />
                          <span>{ott.badgeText}</span>
                        </span>
                        <span className="font-mono-tabular font-bold text-slate-800">
                          {movie.score}% · {rating}
                        </span>
                      </div>

                      <h3 className="mt-2 text-base sm:text-lg font-bold text-slate-900 leading-snug group-hover:text-[#3730A3] transition-colors line-clamp-2">
                        {movie.title}
                      </h3>

                      <p className="mt-1.5 text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
                        {movie.verdict.bestFor}
                      </p>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                      <span className="font-mono-tabular font-medium text-slate-600">
                        {ott.actionSummary}
                      </span>
                      <span className="font-semibold text-[#3730A3] inline-flex items-center gap-1">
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
