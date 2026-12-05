import { EDITORIAL_PAGES } from './editorialPages';
import { MOCK_MOVIES } from './mockMovies';
import generatedMoviesData from './movies.generated.json';
import {
  EditorialCategory,
  EditorialPageData,
  FooterPageId,
  LanguageFilter,
  MovieGuide,
} from '../types/movie';

const ACTIVE_MOVIES: MovieGuide[] =
  Array.isArray(generatedMoviesData) && generatedMoviesData.length > 0
    ? (generatedMoviesData as MovieGuide[])
    : MOCK_MOVIES;

export function getAllMovies(): MovieGuide[] {
  return ACTIVE_MOVIES;
}

export function getMovieBySlug(slug: string): MovieGuide | undefined {
  return ACTIVE_MOVIES.find((movie) => movie.slug === slug);
}

export function matchesLanguageFilter(movie: MovieGuide, language: LanguageFilter): boolean {
  if (language === 'All') return true;
  return (
    movie.primaryLanguage === language ||
    movie.languages.some((lang) => lang.toLowerCase() === language.toLowerCase())
  );
}

export function getLeadAndSecondaryMovies(): {
  leadMovie: MovieGuide;
  secondaryMovies: MovieGuide[];
} {
  const leadMovie = ACTIVE_MOVIES.find((m) => m.heroSlot === 'lead') ?? ACTIVE_MOVIES[0];
  const secondaryMovies = ACTIVE_MOVIES.filter(
    (m) => m.heroSlot === 'secondary-1' || m.heroSlot === 'secondary-2'
  );
  return { leadMovie, secondaryMovies };
}

export function getMoviesByCategory(category: EditorialCategory): MovieGuide[] {
  switch (category) {
    case 'ott-releases':
      return ACTIVE_MOVIES.filter((movie) => movie.status === 'Streaming Now');
    case 'box-office':
      return ACTIVE_MOVIES.filter((movie) => movie.status === 'In Theaters');
    case 'coming-soon':
      return ACTIVE_MOVIES.filter((movie) => movie.status === 'Coming Soon');
    case 'ending-explained':
      return ACTIVE_MOVIES;
  }
}

function hasConfirmedCreditScene(movie: MovieGuide): boolean {
  return (
    movie.postCreditInfo.midCredits === 'Yes' ||
    movie.postCreditInfo.postCredits === 'Yes'
  );
}

function hasRupeeBoxOffice(movie: MovieGuide): boolean {
  return Boolean(movie.boxOfficeGross && movie.boxOfficeGross.includes('₹'));
}

function hasUpcomingOttWindow(movie: MovieGuide): boolean {
  return movie.availability.platforms.some((entry) => entry.accessType === 'Coming Soon');
}

export function getCriticsChoiceByCategory(
  category: EditorialCategory,
  language: LanguageFilter = 'All'
): MovieGuide[] {
  const basePool = getMoviesByCategory(category).filter((m) => matchesLanguageFilter(m, language));
  const pool = basePool.length > 0 ? basePool : getMoviesByCategory(category);

  const primaryPool = [...pool].sort((a, b) => {
    if (category === 'ending-explained') {
      const bonusDiff =
        Number(hasConfirmedCreditScene(b)) - Number(hasConfirmedCreditScene(a));
      if (b.score !== a.score) return b.score - a.score;
      if (bonusDiff !== 0) return bonusDiff;
    }
    if (b.score !== a.score) return b.score - a.score;
    return a.title.localeCompare(b.title);
  });

  if (primaryPool.length >= 3) {
    return primaryPool.slice(0, 3);
  }

  const selectedIds = new Set(primaryPool.map((movie) => movie.id));
  const fallbackCandidates = ACTIVE_MOVIES.filter((movie) => !selectedIds.has(movie.id)).sort(
    (a, b) => {
      if (category === 'box-office') {
        const boxOfficeDiff = Number(hasRupeeBoxOffice(b)) - Number(hasRupeeBoxOffice(a));
        if (boxOfficeDiff !== 0) return boxOfficeDiff;
      }
      if (category === 'coming-soon') {
        const windowDiff = Number(hasUpcomingOttWindow(b)) - Number(hasUpcomingOttWindow(a));
        if (windowDiff !== 0) return windowDiff;
      }
      if (b.score !== a.score) return b.score - a.score;
      return a.title.localeCompare(b.title);
    }
  );

  return [...primaryPool, ...fallbackCandidates].slice(0, 3);
}

export function getRelatedMovies(movie: MovieGuide): {
  sameService: { heading: string; items: MovieGuide[] };
  sameGenre: { heading: string; items: MovieGuide[] };
} {
  const primaryPlatformId = movie.availability.primaryPlatformId;
  const sameServicePool = ACTIVE_MOVIES.filter(
    (candidate) =>
      candidate.id !== movie.id &&
      (candidate.availability.primaryPlatformId === primaryPlatformId ||
        candidate.availability.platforms.some((p) => p.id === primaryPlatformId))
  ).sort((a, b) => b.score - a.score);

  const fallbackPool = ACTIVE_MOVIES.filter(
    (candidate) => candidate.id !== movie.id && !sameServicePool.some((s) => s.id === candidate.id)
  ).sort((a, b) => b.score - a.score);

  const finalServiceItems = [...sameServicePool, ...fallbackPool].slice(0, 3);
  const serviceHeading =
    sameServicePool.length > 0
      ? `More on ${movie.availability.primaryLabel} & Top India Picks`
      : 'Top OTT & Cinema Picks in India';

  const excludedIds = new Set<string>([movie.id, ...finalServiceItems.map((i) => i.id)]);
  const sourceGenres = new Set(movie.genres);

  const genreItems = ACTIVE_MOVIES.filter((candidate) => !excludedIds.has(candidate.id))
    .map((candidate) => ({
      candidate,
      overlap: candidate.genres.filter((g) => sourceGenres.has(g)).length,
    }))
    .sort((a, b) => {
      if (b.overlap !== a.overlap) return b.overlap - a.overlap;
      return b.candidate.score - a.candidate.score;
    })
    .slice(0, 3)
    .map((entry) => entry.candidate);

  const genreHeading =
    genreItems.length > 0
      ? `Similar ${movie.genres[0]} & ${movie.primaryLanguage} Guides`
      : 'More Indian Cinema Guides';

  return {
    sameService: { heading: serviceHeading, items: finalServiceItems },
    sameGenre: { heading: genreHeading, items: genreItems },
  };
}

export function getEditorialPageBySlug(slug: FooterPageId): EditorialPageData | undefined {
  return EDITORIAL_PAGES[slug];
}

export function getAllEditorialPages(): EditorialPageData[] {
  return Object.values(EDITORIAL_PAGES);
}

export interface TrendingSearchItem {
  id: string;
  query: string;
  subtitle: string;
}

export interface PopularGenreItem {
  genre: string;
  count: number;
}

export interface CategoryShortcutItem {
  label: string;
  to: `/${EditorialCategory}`;
}

export function getPopularSearchSuggestions(): {
  trendingSearches: TrendingSearchItem[];
  popularGenres: PopularGenreItem[];
  categoryShortcuts: CategoryShortcutItem[];
} {
  const trendingSearches = [...ACTIVE_MOVIES]
    .sort((a, b) => {
      const aLead = a.heroSlot ? 1 : 0;
      const bLead = b.heroSlot ? 1 : 0;
      if (bLead !== aLead) return bLead - aLead;
      return b.score - a.score;
    })
    .slice(0, 4)
    .map((movie) => ({
      id: movie.id,
      query: movie.title,
      subtitle: `${movie.score}% · ${movie.primaryLanguage}`,
    }));

  const genreCounts = new Map<string, number>();
  for (const movie of ACTIVE_MOVIES) {
    for (const genre of movie.genres) {
      genreCounts.set(genre, (genreCounts.get(genre) ?? 0) + 1);
    }
  }

  const popularGenres = Array.from(genreCounts.entries())
    .sort((a, b) => {
      if (b[1] !== a[1]) return b[1] - a[1];
      return a[0].localeCompare(b[0]);
    })
    .slice(0, 6)
    .map(([genre, count]) => ({ genre, count }));

  const categoryShortcuts: CategoryShortcutItem[] = [
    { label: 'OTT Releases', to: '/ott-releases' },
    { label: 'Ending Explained', to: '/ending-explained' },
    { label: 'Box Office', to: '/box-office' },
    { label: 'Coming Soon', to: '/coming-soon' },
  ];

  return {
    trendingSearches,
    popularGenres,
    categoryShortcuts,
  };
}
