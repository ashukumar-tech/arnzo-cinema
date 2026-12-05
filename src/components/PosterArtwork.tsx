import { MovieGuide } from '../types/movie';
import { Image } from './Image';

interface PosterArtworkProps {
  movie: MovieGuide;
  variant?: 'poster' | 'landscape';
  priority?: boolean;
  sizes?: string;
  className?: string;
}

const POSTER_THEMES: Record<
  MovieGuide['artworkId'],
  {
    bgGradient: string;
    accentColor: string;
    titleColor: string;
    creditLine: string;
  }
> = {
  'meridian-zero': {
    bgGradient: 'from-[#06142A] via-[#0B2545] to-[#080F1E]',
    accentColor: '#38BDF8',
    titleColor: '#F8FAFC',
    creditLine: 'REBECCA FERGUSON · JOHN DAVID WASHINGTON',
  },
  'house-of-ravenscar': {
    bgGradient: 'from-[#181C28] via-[#282F44] to-[#11141C]',
    accentColor: '#FBBF24',
    titleColor: '#FEF3C7',
    creditLine: 'DANIEL CRAIG · JODIE COMER · ANDREW SCOTT',
  },
  'sunfall-protocol': {
    bgGradient: 'from-[#3B170B] via-[#7C2D12] to-[#1A0C08]',
    accentColor: '#FB923C',
    titleColor: '#FFF7ED',
    creditLine: 'TOM HARDY · FLORENCE PUGH · DEV PATEL',
  },
  'starlight-syndicate': {
    bgGradient: 'from-[#1D1142] via-[#311B70] to-[#0F0B29]',
    accentColor: '#A78BFA',
    titleColor: '#F5F3FF',
    creditLine: 'HAILEE STEINFELD · MICHELLE YEOH',
  },
  'glass-harbor': {
    bgGradient: 'from-[#071E26] via-[#0F3542] to-[#08131A]',
    accentColor: '#2DD4BF',
    titleColor: '#F0FDFA',
    creditLine: 'EMILY BLUNT · OSCAR ISAAC',
  },
  'redline-horizon': {
    bgGradient: 'from-[#2A0A10] via-[#4C0D19] to-[#12090C]',
    accentColor: '#F87171',
    titleColor: '#FFF1F2',
    creditLine: 'GLEN POWELL · JAVIER BARDEM',
  },
  'velvet-cipher': {
    bgGradient: 'from-[#14171F] via-[#252A38] to-[#0B0D12]',
    accentColor: '#E11D48',
    titleColor: '#F8FAFC',
    creditLine: 'CILLIAN MURPHY · LÉA SEYDOUX',
  },
  'the-riviera-gambit': {
    bgGradient: 'from-[#0A2540] via-[#0E4A6F] to-[#081B2E]',
    accentColor: '#FCD34D',
    titleColor: '#FEFCE8',
    creditLine: 'MICHAEL FASSBENDER · CATE BLANCHETT',
  },
  'obsidian-vault': {
    bgGradient: 'from-[#1C1612] via-[#38291B] to-[#0F0C0A]',
    accentColor: '#F59E0B',
    titleColor: '#FEF3C7',
    creditLine: 'ANYA TAYLOR-JOY · PEDRO PASCAL',
  },
  'the-quiet-signal': {
    bgGradient: 'from-[#041824] via-[#0A2E42] to-[#040B12]',
    accentColor: '#22D3EE',
    titleColor: '#ECFEFF',
    creditLine: 'PAUL MESCAL · SAOIRSE RONAN · IDRIS ELBA',
  },
};

export function PosterArtwork({
  movie,
  variant = 'poster',
  priority = false,
  sizes,
  className = '',
}: PosterArtworkProps) {
  const palette = POSTER_THEMES[movie.artworkId] ?? POSTER_THEMES['meridian-zero'];
  const isPoster = variant === 'poster';
  const customPosterSrc = isPoster ? movie.posterImageUrl : undefined;
  const customLandscapeSrc =
    !isPoster &&
    movie.ogImageUrl &&
    (movie.ogImageUrl.startsWith('data:image/') ||
      movie.ogImageUrl.startsWith('/images/guides/') ||
      movie.ogImageUrl.startsWith('http'))
      ? movie.ogImageUrl
      : undefined;
  const assetSrc =
    customPosterSrc ??
    customLandscapeSrc ??
    `/src/assets/images/${isPoster ? 'posters' : 'guides'}/${movie.artworkId}.webp`;
  const effectiveAlt =
    (isPoster ? movie.posterAlt : movie.heroAlt) ||
    `${movie.title} ${isPoster ? 'theatrical poster' : 'widescreen guide'} artwork`;
  const effectiveSizes =
    sizes ??
    (isPoster
      ? '(max-width: 1023px) 46vw, 240px'
      : '(max-width: 639px) calc(100vw - 2rem), 640px');

  return (
    <div
      className={`relative w-full overflow-hidden bg-gradient-to-b ${palette.bgGradient} select-none ${
        isPoster ? 'aspect-[2/3]' : 'aspect-video'
      } ${className}`}
    >
      <Image
        src={assetSrc}
        alt={effectiveAlt}
        width={isPoster ? 600 : 1200}
        height={isPoster ? 900 : 675}
        sizes={effectiveSizes}
        priority={priority}
        containerClassName="absolute inset-0 h-full w-full"
        placeholderClassName={`bg-gradient-to-b ${palette.bgGradient}`}
      />

      {/* Atmospheric vignette: strong bottom legibility scrim on 2:3 posters, soft edge depth on 16:9 */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${
          isPoster
            ? 'bg-gradient-to-t from-black/90 via-black/25 to-black/20'
            : 'bg-gradient-to-t from-black/45 via-transparent to-transparent'
        }`}
      />

      {/* On 2:3 Posters: Theatrical Typography & Billing Block */}
      {isPoster && (
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 p-3.5 text-center space-y-1.5"
        >
          <p className="text-[8px] font-semibold uppercase tracking-[0.2em] text-white/75 truncate">
            {palette.creditLine}
          </p>
          <p
            className="font-poster text-xl sm:text-2xl font-extrabold uppercase tracking-wide leading-none drop-shadow"
            style={{ color: palette.titleColor }}
          >
            {movie.title}
          </p>
          <div className="flex items-center justify-center gap-2 pt-0.5">
            <span
              className="h-0.5 w-6"
              style={{ backgroundColor: palette.accentColor }}
            />
            <span className="text-[8px] font-medium uppercase tracking-[0.16em] text-white/70 truncate max-w-[140px]">
              DIR. {movie.director.toUpperCase()}
            </span>
            <span
              className="h-0.5 w-6"
              style={{ backgroundColor: palette.accentColor }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
