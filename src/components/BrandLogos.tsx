import { PlatformId } from '../types/movie';

export type OttBrandId = PlatformId | 'appletv' | 'mxplayer';

interface LogoProps {
  className?: string;
}

/**
 * Geometric editorial monogram mark for ARNZO CINEMA.
 * Sharp architectural framing with an aperture/ticket notch.
 */
export function ArnzoCinemaMark({ className = 'w-7 h-7' }: LogoProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="arnzo-bg" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E1B4B" />
          <stop offset="100%" stopColor="#3730A3" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="7" fill="url(#arnzo-bg)" />
      <rect x="1.25" y="1.25" width="29.5" height="29.5" rx="5.75" stroke="#818CF8" strokeOpacity="0.35" />
      {/* Subtle film-frame sprocket notches */}
      <rect x="3.5" y="7" width="2" height="3" rx="0.6" fill="#A5B4FC" fillOpacity="0.65" />
      <rect x="3.5" y="14.5" width="2" height="3" rx="0.6" fill="#A5B4FC" fillOpacity="0.65" />
      <rect x="3.5" y="22" width="2" height="3" rx="0.6" fill="#A5B4FC" fillOpacity="0.65" />
      <rect x="26.5" y="7" width="2" height="3" rx="0.6" fill="#A5B4FC" fillOpacity="0.65" />
      <rect x="26.5" y="14.5" width="2" height="3" rx="0.6" fill="#A5B4FC" fillOpacity="0.65" />
      <rect x="26.5" y="22" width="2" height="3" rx="0.6" fill="#A5B4FC" fillOpacity="0.65" />
      {/* Architectural A monogram with cinema play-prism */}
      <path
        d="M9.5 23.5L14.8 8.5H17.2L22.5 23.5H19.5L18.3 19.8H13.7L12.5 23.5H9.5ZM14.5 17.3H17.5L16 12.6L14.5 17.3Z"
        fill="#FFFFFF"
      />
      <circle cx="16" cy="6.2" r="1.15" fill="#A5B4FC" />
    </svg>
  );
}

/**
 * Official-inspired, high-precision SVG marks for Indian OTT & theatrical platforms.
 */
export function OttBrandMark({
  platformId,
  className = 'w-4 h-4 shrink-0',
}: {
  platformId: OttBrandId;
  className?: string;
}) {
  switch (platformId) {
    case 'netflix':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect width="24" height="24" rx="5" fill="#0F172A" />
          <path d="M7.5 19V5h2.6l3.9 8.7V5h2.5v14h-2.5L10 10.2V19H7.5Z" fill="#E50914" />
          <path d="M7.5 5h2.6l6.4 14h-2.5L7.5 5Z" fill="#F43F5E" fillOpacity="0.85" />
        </svg>
      );

    case 'prime':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect width="24" height="24" rx="5" fill="#0F172A" />
          <path d="M9.2 6.5L16.2 10.5L9.2 14.5V6.5Z" fill="#00A8E1" />
          <path
            d="M5.5 16.5C9.2 19 14.8 19 18.5 16.5"
            stroke="#00A8E1"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M16.8 15.6L18.8 16.4L17.9 18.3"
            stroke="#00A8E1"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'hotstar':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect width="24" height="24" rx="5" fill="#0B1B3B" />
          <path
            d="M5.5 15.5C8.5 10.5 13.5 8 18.5 8.5"
            stroke="#06B6D4"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <path
            d="M12 6.2L13.3 9.7L17 9.9L14.1 12.1L15 15.8L12 13.7L9 15.8L9.9 12.1L7 9.9L10.7 9.7L12 6.2Z"
            fill="#38BDF8"
          />
        </svg>
      );

    case 'jiocinema':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect width="24" height="24" rx="5" fill="#311042" />
          <circle cx="12" cy="12" r="6.5" stroke="#D9008D" strokeWidth="2.2" />
          <path d="M10.2 9.2L15.2 12L10.2 14.8V9.2Z" fill="#FFFFFF" />
        </svg>
      );

    case 'sonyliv':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect width="24" height="24" rx="5" fill="#1E1B4B" />
          <rect x="4.5" y="5.5" width="15" height="13" rx="3" stroke="#818CF8" strokeWidth="1.8" />
          <path d="M10 9.2L15 12L10 14.8V9.2Z" fill="#F472B6" />
        </svg>
      );

    case 'zee5':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect width="24" height="24" rx="5" fill="#1E1038" />
          <circle cx="12" cy="12" r="7.2" stroke="#9333EA" strokeWidth="1.6" />
          <path
            d="M8.5 8.5H15.5L8.8 15.5H15.5"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'appletv':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect width="24" height="24" rx="5" fill="#0F172A" />
          <path
            d="M15.2 12.6C15.2 10.9 16.5 10 16.6 9.9C15.8 8.8 14.6 8.6 14.2 8.6C13.2 8.5 12.2 9.2 11.7 9.2C11.2 9.2 10.4 8.6 9.5 8.6C8.4 8.6 7.4 9.3 6.8 10.3C5.6 12.3 6.5 15.3 7.6 16.9C8.2 17.7 8.8 18.6 9.7 18.6C10.5 18.5 10.9 18 11.9 18C12.9 18 13.2 18.6 14.1 18.5C15 18.5 15.6 17.7 16.1 16.9C16.7 16 17 15.1 17 15C17 15 15.2 14.3 15.2 12.6Z"
            fill="#FFFFFF"
          />
          <path
            d="M13.5 7.4C14 6.8 14.3 6 14.2 5.2C13.5 5.2 12.6 5.7 12.1 6.3C11.7 6.8 11.3 7.6 11.4 8.4C12.2 8.5 13 8 13.5 7.4Z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'mxplayer':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect width="24" height="24" rx="5" fill="#1D4ED8" />
          <circle cx="12" cy="12" r="6.5" fill="#FFFFFF" />
          <path d="M10.4 9.2L15.2 12L10.4 14.8V9.2Z" fill="#1D4ED8" />
        </svg>
      );

    case 'theaters':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect width="24" height="24" rx="5" fill="#1E293B" />
          <rect x="5" y="7" width="14" height="10" rx="1.5" stroke="#E2E8F0" strokeWidth="1.6" />
          <path d="M9.5 10L15 12L9.5 14V10Z" fill="#818CF8" />
        </svg>
      );
  }
}

export const OTT_DIRECTORY_ITEMS: Array<{
  id: OttBrandId;
  name: string;
  accentHex: string;
}> = [
  { id: 'netflix', name: 'Netflix India', accentHex: '#E50914' },
  { id: 'prime', name: 'Prime Video', accentHex: '#00A8E1' },
  { id: 'hotstar', name: 'Disney+ Hotstar', accentHex: '#06B6D4' },
  { id: 'jiocinema', name: 'JioCinema', accentHex: '#D9008D' },
  { id: 'sonyliv', name: 'SonyLIV', accentHex: '#4F46E5' },
  { id: 'zee5', name: 'ZEE5', accentHex: '#7C3AED' },
  { id: 'appletv', name: 'Apple TV+', accentHex: '#0F172A' },
  { id: 'mxplayer', name: 'MX Player', accentHex: '#1D4ED8' },
];
