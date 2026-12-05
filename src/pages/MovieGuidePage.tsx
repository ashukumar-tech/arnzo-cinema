import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { MovieDetailView } from '../components/MovieDetailView';
import { SeoHead, SITE_ORIGIN } from '../components/SeoHead';
import { useSite } from '../context/SiteContext';

export function MovieGuidePage() {
  const { slug } = useParams<{ slug: string }>();
  const { movies, moviesLoading } = useSite();
  const movie = useMemo(
    () => (slug ? movies.find((item) => item.slug === slug) : undefined),
    [movies, slug]
  );

  const jsonLd = useMemo(() => {
    if (!movie) return undefined;
    const movieUrl = `${SITE_ORIGIN}/movie/${movie.slug}`;
    const fullImage = movie.ogImageUrl.startsWith('http')
      ? movie.ogImageUrl
      : `${SITE_ORIGIN}${movie.ogImageUrl}`;

    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Movie',
          name: movie.title,
          description: movie.metaDescription,
          image: fullImage,
          datePublished: movie.releaseDateIso,
          duration: `PT${movie.runtimeMinutes}M`,
          contentRating: `CBFC ${movie.cbfcRating}`,
          inLanguage: movie.languages,
          genre: movie.genres,
          director: {
            '@type': 'Person',
            name: movie.director,
          },
          actor: movie.starring.map((name) => ({
            '@type': 'Person',
            name,
          })),
          potentialAction: movie.availability.platforms
            .filter((p) => p.accessType === 'Stream' || p.accessType === 'In Theaters')
            .map((p) => ({
              '@type': 'WatchAction',
              target: {
                '@type': 'EntryPoint',
                urlTemplate: movieUrl,
                name: `${p.name} (${p.releaseDate})`,
              },
            })),
        },
        {
          '@type': 'NewsArticle',
          headline: movie.seoTitle,
          description: movie.metaDescription,
          image: [fullImage],
          datePublished: movie.publishedAtIso,
          dateModified: movie.updatedAtIso,
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': movieUrl,
          },
          speakable: {
            '@type': 'SpeakableSpecification',
            cssSelector: ['h1', '.arnzo-quick-answer'],
          },
          author: {
            '@type': 'Organization',
            name: movie.byline,
            url: `${SITE_ORIGIN}/about`,
          },
          publisher: {
            '@type': 'Organization',
            name: 'ARNZO Cinema',
            url: SITE_ORIGIN,
          },
        },
        {
          '@type': 'FAQPage',
          mainEntity: movie.faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: faq.answer,
            },
          })),
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
            { '@type': 'ListItem', position: 2, name: 'Cinema', item: `${SITE_ORIGIN}/` },
            { '@type': 'ListItem', position: 3, name: movie.title, item: movieUrl },
          ],
        },
      ],
    };
  }, [movie]);

  if (!movie && moviesLoading) {
    return (
      <div className="mx-auto max-w-[960px] px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <div className="h-6 w-48 rounded bg-slate-200 animate-pulse" />
        <div className="h-64 w-full rounded-2xl bg-slate-200 animate-pulse" />
        <div className="h-32 w-full rounded-xl bg-slate-200 animate-pulse" />
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="mx-auto max-w-[760px] px-4 sm:px-6 lg:px-8 py-16 text-center space-y-4">
        <SeoHead
          title="Cinema Guide Not Found — ARNZO Cinema"
          description="Browse verified Indian OTT schedules, CBFC ratings, and ending guides on ARNZO Cinema."
          canonicalPath="/"
          noIndex
        />
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Movie Viewing Guide Not Found
        </h1>
        <p className="text-sm text-slate-600">
          The requested viewing guide could not be found. Browse all active Indian OTT and cinema
          guides from the homepage.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#3730A3] px-4 py-2 text-xs font-bold text-white hover:bg-[#312E81] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to ARNZO Cinema</span>
        </Link>
      </div>
    );
  }

  return (
    <>
      <SeoHead
        title={movie.seoTitle}
        description={movie.metaDescription}
        canonicalPath={`/movie/${movie.slug}`}
        ogType="article"
        ogImageUrl={movie.ogImageUrl}
        preloadImageUrl={movie.ogImageUrl}
        publishedAtIso={movie.publishedAtIso}
        updatedAtIso={movie.updatedAtIso}
        jsonLd={jsonLd}
      />
      <MovieDetailView movie={movie} />
    </>
  );
}
