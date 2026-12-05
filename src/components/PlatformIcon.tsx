import { PlatformFilter, PlatformId } from '../types/movie';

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
  className = 'w-3.5 h-3.5 shrink-0',
}: PlatformIconProps) {
  switch (platformId) {
    case 'jiocinema':
      return (
        <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
          <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.75" />
          <polygon points="6.6,5.4 10.8,8 6.6,10.6" fill="currentColor" />
        </svg>
      );
    case 'hotstar':
      return (
        <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
          <path
            d="M8 2.1l1.55 3.65L13.5 6.1l-3 2.55.9 3.85L8 10.45 4.6 12.5l.9-3.85-3-2.55 3.95-.35L8 2.1Z"
            fill="currentColor"
          />
        </svg>
      );
    case 'netflix':
      return (
        <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
          <path
            d="M3.2 13.5V2.5h2.3l5 7V2.5h2.3v11h-2.3l-5-7v7H3.2Z"
            fill="currentColor"
          />
        </svg>
      );
    case 'prime':
      return (
        <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
          <polygon points="5.8,3.6 11.8,7 5.8,10.4" fill="currentColor" />
          <path
            d="M2.6 12.1c3.4 1.9 7.4 1.9 10.8 0"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'sonyliv':
      return (
        <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
          <rect
            x="2.2"
            y="2.75"
            width="11.6"
            height="10.5"
            rx="2"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <polygon points="6.6,5.5 10.6,8 6.6,10.5" fill="currentColor" />
        </svg>
      );
    case 'zee5':
      return (
        <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
          <path
            d="M3 3.5h10L4.2 12.5H13"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'theaters':
      return (
        <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
          <path
            d="M2.2 4.4h11.6v2.15a1.45 1.45 0 0 0 0 2.9v2.15H2.2V9.45a1.45 1.45 0 0 0 0-2.9V4.4Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <line
            x1="6"
            y1="5.1"
            x2="6"
            y2="10.9"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeDasharray="1.4 1.4"
          />
        </svg>
      );
  }
}
