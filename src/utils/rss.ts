import { getAllMovies } from '../data/movieRepository';
import { MovieGuide } from '../types/movie';

export const DEFAULT_SITE_ORIGIN = 'https://cinema.arnzo.com';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toRfc822(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return new Date().toUTCString();
  }
  return parsed.toUTCString();
}

function formatItemSummary(movie: MovieGuide): string {
  const ottWatch = `${movie.availability.primaryLabel} (${movie.availability.actionSummary})`;
  return `${movie.metaDescription} ${movie.primaryLanguage} · ${ottWatch}. CBFC ${movie.cbfcRating}. Score: ${movie.score}%. Post-credits: ${movie.endingBreakdown.postCreditCount}.`;
}

export function generateRssFeed(siteOrigin: string = DEFAULT_SITE_ORIGIN): string {
  const origin = siteOrigin.replace(/\/+$/, '');
  const feedUrl = `${origin}/rss.xml`;

  const movies = [...getAllMovies()].sort(
    (a, b) => Date.parse(b.updatedAtIso) - Date.parse(a.updatedAtIso)
  );

  const latestUpdateIso = movies[0]?.updatedAtIso ?? '2026-12-05T14:30:00Z';

  const itemsXml = movies
    .map((movie) => {
      const link = `${origin}/movie/${movie.slug}`;
      const imageUrl = movie.ogImageUrl.startsWith('http')
        ? movie.ogImageUrl
        : `${origin}${movie.ogImageUrl.startsWith('/') ? movie.ogImageUrl : `/${movie.ogImageUrl}`}`;

      const categories = [movie.status, ...movie.genres]
        .map((cat) => `      <category>${escapeXml(cat)}</category>`)
        .join('\n');

      return [
        '    <item>',
        `      <title>${escapeXml(movie.seoTitle)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
        `      <pubDate>${toRfc822(movie.publishedAtIso)}</pubDate>`,
        `      <dc:creator>${escapeXml(movie.byline)}</dc:creator>`,
        categories,
        `      <description>${escapeXml(formatItemSummary(movie))}</description>`,
        `      <media:content url="${escapeXml(imageUrl)}" medium="image" width="1200" height="675" />`,
        `      <enclosure url="${escapeXml(imageUrl)}" type="image/webp" length="0" />`,
        '    </item>',
      ].join('\n');
    })
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/" xmlns:dc="http://purl.org/dc/elements/1.1/">',
    '  <channel>',
    '    <title>ARNZO Cinema — India OTT Release Guide, CBFC Ratings &amp; Ending Explained</title>',
    `    <link>${escapeXml(origin)}/</link>`,
    '    <description>India OTT release dates across JioCinema, Disney+ Hotstar, Netflix India, Prime Video, SonyLIV, ZEE5, and cinemas in Hindi, Bhojpuri, Tamil, Telugu &amp; Malayalam.</description>',
    '    <language>en-in</language>',
    `    <lastBuildDate>${toRfc822(latestUpdateIso)}</lastBuildDate>`,
    `    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />`,
    itemsXml,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');
}
