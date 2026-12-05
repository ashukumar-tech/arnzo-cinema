import { Head } from 'vite-react-ssg';

export const SITE_ORIGIN = 'https://cinema.arnzo.com';
export const DEFAULT_OG_IMAGE = '/images/guides/meridian-zero-16x9.webp';

interface SeoHeadProps {
  title: string;
  description: string;
  canonicalPath: string;
  ogType?: 'website' | 'article';
  ogImageUrl?: string;
  preloadImageUrl?: string;
  publishedAtIso?: string;
  updatedAtIso?: string;
  noIndex?: boolean;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

export function SeoHead({
  title,
  description,
  canonicalPath,
  ogType = 'website',
  ogImageUrl = DEFAULT_OG_IMAGE,
  preloadImageUrl,
  publishedAtIso,
  updatedAtIso,
  noIndex = false,
  jsonLd,
}: SeoHeadProps) {
  const normalizedPath = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`;
  const canonicalUrl = `${SITE_ORIGIN}${normalizedPath}`;
  const resolveAbsoluteImage = (raw?: string): string => {
    const candidate = !raw || raw.startsWith('data:') ? DEFAULT_OG_IMAGE : raw;
    return candidate.startsWith('http')
      ? candidate
      : `${SITE_ORIGIN}${candidate.startsWith('/') ? candidate : `/${candidate}`}`;
  };
  const fullOgImage = resolveAbsoluteImage(ogImageUrl);
  const fullPreloadImage =
    preloadImageUrl && !preloadImageUrl.startsWith('data:')
      ? resolveAbsoluteImage(preloadImageUrl)
      : null;

  const schemaJson = jsonLd ? JSON.stringify(jsonLd) : null;

  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta
        name="robots"
        content={
          noIndex
            ? 'noindex, nofollow'
            : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
        }
      />
      <link rel="canonical" href={canonicalUrl} />
      {fullPreloadImage && (
        <link rel="preload" as="image" href={fullPreloadImage} />
      )}

      <meta property="og:site_name" content="ARNZO Cinema" />
      <meta property="og:locale" content="en_IN" />
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={fullOgImage} />
      <meta property="og:image:alt" content={title} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="675" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={fullOgImage} />

      {ogType === 'article' && publishedAtIso && (
        <meta property="article:published_time" content={publishedAtIso} />
      )}
      {ogType === 'article' && updatedAtIso && (
        <meta property="article:modified_time" content={updatedAtIso} />
      )}

      {schemaJson && <script type="application/ld+json">{schemaJson}</script>}
    </Head>
  );
}
