import { PlatformFilter, PlatformId } from '../types/movie';
import { OttBrandMark } from './BrandLogos';

interface PlatformIconProps {
  platformId: PlatformId;
  className?: string;
}

export function getPlatformIdForFilter(filter: PlatformFilter): PlatformId | null {
  switch (filter) {
    case 'JioCinema':
      return 'jiocinema';
    case 'Disney+ Hotstar':
      return 'hotstar';
    case 'Netflix India':
      return 'netflix';
    case 'Prime Video India':
      return 'prime';
    case 'SonyLIV':
      return 'sonyliv';
    case 'ZEE5':
      return 'zee5';
    case 'In Theaters':
      return 'theaters';
    default:
      return null;
  }
}

export function PlatformIcon({
  platformId,
  className = 'w-4 h-4 shrink-0',
}: PlatformIconProps) {
  return <OttBrandMark platformId={platformId} className={className} />;
}
