export type Language = 'Hindi' | 'Bhojpuri' | 'Tamil' | 'Telugu' | 'Malayalam';

export type LanguageFilter = 'All' | Language;

export type CbfcRating = 'U' | 'U/A 7+' | 'U/A 13+' | 'U/A 16+' | 'A';

export type MovieStatus = 'Streaming Now' | 'In Theaters' | 'Coming Soon';

export type PlatformFilter =
  | 'All'
  | 'Saved'
  | 'JioCinema'
  | 'Disney+ Hotstar'
  | 'Netflix India'
  | 'Prime Video India'
  | 'SonyLIV'
  | 'ZEE5'
  | 'In Theaters'
  | 'Coming Soon';

export type NavSection =
  | 'Cinema'
  | 'OTT Releases'
  | 'Ending Explained'
  | 'Box Office'
  | 'Coming Soon';

export type EditorialCategory =
  | 'ott-releases'
  | 'ending-explained'
  | 'box-office'
  | 'coming-soon';

export type PlatformId =
  | 'jiocinema'
  | 'hotstar'
  | 'netflix'
  | 'prime'
  | 'sonyliv'
  | 'zee5'
  | 'theaters';

export type AccessType = 'Stream' | 'Rent / Buy' | 'In Theaters' | 'Coming Soon';

export type CreditStatus = 'Yes' | 'No' | 'Unconfirmed';

export interface PlatformEntry {
  id: PlatformId;
  name: string;
  accessType: AccessType;
  formatLabel: string;
  releaseDate: string;
  priceNote?: string;
}

export interface IndiaOttSchedule {
  primaryPlatformId: PlatformId;
  primaryLabel: string;
  actionSummary: string;
  badgeText: string;
  platforms: PlatformEntry[];
}

export interface PostCreditInfo {
  midCredits: CreditStatus;
  postCredits: CreditStatus;
  note: string;
}

export interface WatchVerdict {
  bestFor: string;
  skipIf: string;
  contentWarning: string;
}

export interface MovieFaq {
  question: string;
  answer: string;
}

export interface SceneImage {
  url: string;
  alt: string;
  caption?: string;
}

export type PosterArtworkId =
  | 'meridian-zero'
  | 'glass-harbor'
  | 'sunfall-protocol'
  | 'house-of-ravenscar'
  | 'the-riviera-gambit'
  | 'obsidian-vault'
  | 'redline-horizon'
  | 'starlight-syndicate'
  | 'velvet-cipher'
  | 'the-quiet-signal';

export interface MovieGuide {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  editorialHook: string;
  endingExcerpt: string;
  heroSlot?: 'lead' | 'secondary-1' | 'secondary-2';
  status: MovieStatus;
  primaryLanguage: Language;
  languages: string[];
  score: number;
  readTimeMinutes: number;
  byline: string;
  updatedAt: string;
  verifiedDate: string;
  timestampLabel: string;
  releaseDate: string;
  releaseDateIso: string;
  publishedAtIso: string;
  updatedAtIso: string;
  seoTitle: string;
  metaDescription: string;
  ogImageUrl: string;
  heroAlt?: string;
  posterImageUrl?: string;
  posterAlt?: string;
  sceneImages?: SceneImage[];
  runtimeMinutes: number;
  cbfcRating: CbfcRating;
  genres: string[];
  director: string;
  starring: string[];
  studio: string;
  boxOfficeGross?: string;
  artworkId: PosterArtworkId;
  formatNote: string;
  formatTags: string[];
  verdict: WatchVerdict;
  postCreditInfo: PostCreditInfo;
  availability: IndiaOttSchedule;
  viewingGuide: {
    synopsis: string;
    whatToKnow: string[];
    contentAdvisory: string;
  };
  endingBreakdown: {
    postCreditCount: string;
    postCreditSummary: string;
    endingExplanation: string;
  };
  faqs: MovieFaq[];
}

export type FooterPageId =
  | 'about'
  | 'editorial-standards'
  | 'privacy-policy'
  | 'dmca'
  | 'contact';

export interface EditorialPageData {
  slug: FooterPageId;
  title: string;
  subtitle: string;
  seoTitle: string;
  metaDescription: string;
  updatedAtIso: string;
  paragraphs: string[];
  highlights: { label: string; value: string }[];
}
