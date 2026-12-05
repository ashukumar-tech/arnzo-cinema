import { ImgHTMLAttributes, useEffect, useMemo, useRef, useState } from 'react';

/**
 * Eagerly index all existing image asset paths under /src/assets at build time
 * so Vite resolves production hashed URLs for every responsive variant.
 */
const ASSET_URL_MAP = import.meta.glob(
  '/src/assets/**/*.{avif,webp,png,jpg,jpeg,svg}',
  {
    eager: true,
    query: '?url',
    import: 'default',
  }
) as Record<string, string>;

interface VariantEntry {
  url: string;
  width?: number;
  density?: number;
  ext: string;
}

export interface ResolvedResponsiveAsset {
  src: string;
  srcSet?: string;
  sources: Array<{
    type: string;
    srcSet: string;
  }>;
}

const MIME_BY_EXT: Record<string, string> = {
  avif: 'image/avif',
  webp: 'image/webp',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  svg: 'image/svg+xml',
};

function normalizeAssetPath(rawPath: string): string {
  if (!rawPath || /^https?:\/\//i.test(rawPath) || rawPath.startsWith('data:')) {
    return rawPath;
  }
  if (rawPath.startsWith('/src/assets/')) {
    return rawPath;
  }
  if (rawPath.startsWith('src/assets/')) {
    return `/${rawPath}`;
  }
  if (rawPath.startsWith('/assets/')) {
    return `/src${rawPath}`;
  }
  return `/src/assets/${rawPath.replace(/^\/+/, '')}`;
}

function parseAssetDescriptor(assetPath: string): {
  stem: string;
  ext: string;
  width?: number;
  density?: number;
} {
  const cleanPath = assetPath.split(/[?#]/)[0];
  const lastSlash = cleanPath.lastIndexOf('/');
  const dir = lastSlash >= 0 ? cleanPath.slice(0, lastSlash + 1) : '';
  const filename = lastSlash >= 0 ? cleanPath.slice(lastSlash + 1) : cleanPath;

  const dotIdx = filename.lastIndexOf('.');
  const nameWithoutExt = dotIdx >= 0 ? filename.slice(0, dotIdx) : filename;
  const ext = dotIdx >= 0 ? filename.slice(dotIdx + 1).toLowerCase() : '';

  const widthMatch = nameWithoutExt.match(/^(.*?)[-_](\d+)w$/i);
  if (widthMatch) {
    return {
      stem: `${dir}${widthMatch[1]}`,
      ext,
      width: Number(widthMatch[2]),
    };
  }

  const densityMatch = nameWithoutExt.match(/^(.*?)@(\d+(?:\.\d+)?)x$/i);
  if (densityMatch) {
    return {
      stem: `${dir}${densityMatch[1]}`,
      ext,
      density: Number(densityMatch[2]),
    };
  }

  return {
    stem: `${dir}${nameWithoutExt}`,
    ext,
  };
}

function formatSrcSet(entries: VariantEntry[]): string | undefined {
  const widthEntries = entries
    .filter((entry): entry is VariantEntry & { width: number } => typeof entry.width === 'number')
    .sort((a, b) => a.width - b.width);

  if (widthEntries.length > 0) {
    return widthEntries.map((entry) => `${entry.url} ${entry.width}w`).join(', ');
  }

  const densityEntries = entries
    .filter((entry): entry is VariantEntry & { density: number } => typeof entry.density === 'number')
    .sort((a, b) => a.density - b.density);

  if (densityEntries.length > 0) {
    return densityEntries.map((entry) => `${entry.url} ${entry.density}x`).join(', ');
  }

  return undefined;
}

function pickFallbackUrl(entries: VariantEntry[], requestedExt: string): string {
  const preferredPool = entries.filter((entry) => entry.ext === requestedExt);
  const pool = preferredPool.length > 0 ? preferredPool : entries;

  const sortedByWidth = pool
    .filter((entry): entry is VariantEntry & { width: number } => typeof entry.width === 'number')
    .sort((a, b) => a.width - b.width);

  if (sortedByWidth.length > 0) {
    // Prefer a mid-sized (<= 800w) fallback so legacy UAs avoid oversized downloads
    const mid =
      sortedByWidth.find((entry) => entry.width >= 600 && entry.width <= 900) ??
      sortedByWidth[Math.floor((sortedByWidth.length - 1) / 2)];
    return mid.url;
  }

  return pool[0].url;
}

export function resolveResponsiveAsset(rawSrc: string): ResolvedResponsiveAsset {
  if (!rawSrc || /^https?:\/\//i.test(rawSrc) || rawSrc.startsWith('data:')) {
    return { src: rawSrc, sources: [] };
  }

  const normalized = normalizeAssetPath(rawSrc);
  const parsedInput = parseAssetDescriptor(normalized);
  const exactUrl = ASSET_URL_MAP[normalized];

  const matchingVariants: VariantEntry[] = [];
  for (const [assetPath, resolvedUrl] of Object.entries(ASSET_URL_MAP)) {
    const candidate = parseAssetDescriptor(assetPath);
    if (candidate.stem === parsedInput.stem) {
      matchingVariants.push({
        url: resolvedUrl,
        width: candidate.width,
        density: candidate.density,
        ext: candidate.ext,
      });
    }
  }

  if (matchingVariants.length === 0) {
    return {
      src: exactUrl ?? rawSrc,
      sources: [],
    };
  }

  const byExt = new Map<string, VariantEntry[]>();
  for (const variant of matchingVariants) {
    const group = byExt.get(variant.ext) ?? [];
    group.push(variant);
    byExt.set(variant.ext, group);
  }

  const formatPriority = ['avif', 'webp', 'png', 'jpg', 'jpeg', 'svg'];
  const sources: Array<{ type: string; srcSet: string }> = [];

  for (const ext of formatPriority) {
    const group = byExt.get(ext);
    if (!group) continue;
    const groupSrcSet = formatSrcSet(group);
    const mime = MIME_BY_EXT[ext];
    if (groupSrcSet && mime && byExt.size > 1) {
      sources.push({ type: mime, srcSet: groupSrcSet });
    }
  }

  const primaryPool = byExt.get(parsedInput.ext) ?? matchingVariants;
  const primarySrcSet = formatSrcSet(primaryPool);
  const fallbackSrc = exactUrl ?? pickFallbackUrl(matchingVariants, parsedInput.ext);

  return {
    src: fallbackSrc,
    srcSet: primarySrcSet,
    sources,
  };
}

export interface ImageProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet' | 'loading' | 'fetchPriority'> {
  /** Asset path under /src/assets (base stem or specific variant) or external URL */
  src: string;
  alt: string;
  sizes?: string;
  width?: number;
  height?: number;
  /** Set true for above-the-fold LCP images to bypass IntersectionObserver and enable fetchPriority="high" */
  priority?: boolean;
  /** IntersectionObserver rootMargin for preloading slightly before viewport entry */
  rootMargin?: string;
  threshold?: number | number[];
  containerClassName?: string;
  placeholderClassName?: string;
  fetchPriority?: 'high' | 'low' | 'auto';
}

export function Image({
  src,
  alt,
  sizes = '100vw',
  width,
  height,
  priority = false,
  rootMargin = '250px 0px',
  threshold = 0.01,
  className = '',
  containerClassName = '',
  placeholderClassName = '',
  decoding,
  fetchPriority,
  onLoad,
  ...rest
}: ImageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const [isIntersecting, setIsIntersecting] = useState<boolean>(priority);
  const [isLoaded, setIsLoaded] = useState<boolean>(priority);

  const resolved = useMemo(() => resolveResponsiveAsset(src), [src]);
  const shouldLoad = priority || isIntersecting;

  useEffect(() => {
    setIsIntersecting(priority);
    setIsLoaded(priority);
  }, [priority, resolved.src]);

  useEffect(() => {
    if (priority || isIntersecting) {
      return;
    }

    const target = containerRef.current;
    if (!target) {
      return;
    }

    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      setIsIntersecting(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.intersectionRatio > 0) {
            setIsIntersecting(true);
            observer.disconnect();
            break;
          }
        }
      },
      { rootMargin, threshold }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [priority, isIntersecting, rootMargin, threshold, resolved.src]);

  useEffect(() => {
    if (!shouldLoad) return;
    const imgEl = imgRef.current;
    if (imgEl && imgEl.complete && imgEl.naturalWidth > 0) {
      setIsLoaded(true);
    }
  }, [shouldLoad, resolved.src]);

  const effectiveFetchPriority = fetchPriority ?? (priority ? 'high' : 'auto');
  const effectiveDecoding = decoding ?? (priority ? 'sync' : 'async');

  const imgElement = (
    <img
      ref={imgRef}
      src={shouldLoad ? resolved.src : undefined}
      srcSet={shouldLoad ? resolved.srcSet : undefined}
      sizes={shouldLoad && resolved.srcSet ? sizes : undefined}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? 'eager' : 'lazy'}
      decoding={effectiveDecoding}
      fetchPriority={effectiveFetchPriority}
      onLoad={(event) => {
        setIsLoaded(true);
        onLoad?.(event);
      }}
      className={`block h-full w-full object-cover ${
        priority
          ? 'opacity-100'
          : `transition-opacity duration-300 motion-reduce:transition-none ${
              isLoaded ? 'opacity-100' : 'opacity-0'
            }`
      } ${className}`}
      {...rest}
    />
  );

  return (
    <div ref={containerRef} className={`relative h-full w-full overflow-hidden ${containerClassName}`}>
      {!priority && !isLoaded && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${placeholderClassName}`}
        />
      )}

      {shouldLoad &&
        (resolved.sources.length > 0 ? (
          <picture className="block h-full w-full">
            {resolved.sources.map((source) => (
              <source
                key={source.type}
                type={source.type}
                srcSet={source.srcSet}
                sizes={sizes}
              />
            ))}
            {imgElement}
          </picture>
        ) : (
          imgElement
        ))}

      {!shouldLoad && (
        <noscript>
          <img
            src={resolved.src}
            srcSet={resolved.srcSet}
            sizes={resolved.srcSet ? sizes : undefined}
            alt={alt}
            width={width}
            height={height}
            loading="lazy"
            decoding="async"
            className={`block h-full w-full object-cover ${className}`}
          />
        </noscript>
      )}
    </div>
  );
}
