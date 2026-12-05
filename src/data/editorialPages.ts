import { EditorialPageData, FooterPageId } from '../types/movie';

export const EDITORIAL_PAGES: Record<FooterPageId, EditorialPageData> = {
  about: {
    slug: 'about',
    title: 'About ARNZO Cinema',
    subtitle: 'cinema.arnzo.com — India Movie & OTT Release Publication',
    seoTitle: 'About ARNZO Cinema — India OTT & Theatrical Release Guide',
    metaDescription:
      'Learn how ARNZO Cinema tracks Hindi, Bhojpuri, Tamil, Telugu, and Malayalam OTT release dates, CBFC certifications, box office collections, and ending guides.',
    updatedAtIso: '2026-12-05T12:00:00Z',
    paragraphs: [
      'ARNZO Cinema is an Indian digital entertainment publication dedicated to helping audiences discover what to watch, which OTT platform streams each title legally, and whether to stay through the end credits.',
      'Published under the ARNZO Media Network (arnzo.com), our editorial desk tracks pan-India theatrical windows and OTT premieres across JioCinema, Disney+ Hotstar, Netflix India, Prime Video India, SonyLIV, and ZEE5.',
      'Every guide on cinema.arnzo.com is curated and verified by Indian film editors—pairing concise watch verdicts with CBFC certifications, 4K Dolby Vision / Atmos specs, dubbed audio track lists, and spoiler-guarded ending analyses.',
    ],
    highlights: [
      { label: 'Languages Covered', value: 'Hindi, Bhojpuri, Tamil, Telugu, Malayalam' },
      { label: 'OTT Platforms Tracked', value: 'JioCinema, Hotstar, Netflix, Prime, SonyLIV, ZEE5' },
      { label: 'Publication Network', value: 'ARNZO Media Network (arnzo.com)' },
    ],
  },
  'editorial-standards': {
    slug: 'editorial-standards',
    title: 'Editorial Standards',
    subtitle: 'CBFC Verification, OTT Window Tracking & Spoiler-Safe Publishing',
    seoTitle: 'Editorial Standards & Verification Policy — ARNZO Cinema',
    metaDescription:
      'Our verification standards for Indian OTT release dates, CBFC ratings, pan-India dubbed audio confirmation, and spoiler-guarded post-credits reporting.',
    updatedAtIso: '2026-12-05T12:00:00Z',
    paragraphs: [
      'Because Indian theatrical releases frequently split digital rights across regional and Hindi versions (for example, South Indian theatrical hits streaming on Prime Video or Netflix with multi-language dubs), ARNZO editors verify audio tracks and OTT rights independently before publishing.',
      'Every viewing guide carries a verified audit date, CBFC certification (U, U/A 7+, U/A 13+, U/A 16+, A), and INR (₹) rental or ticket context where applicable.',
      'Post-credits counts and mid-credits timings are confirmed during first-day screenings. Full plot explanations remain collapsed behind opt-in Spoiler Guard toggles so cinema audiences are never spoiled accidentally.',
    ],
    highlights: [
      { label: 'Multi-Language Audits', value: 'Original + Hindi/Regional dub verification' },
      { label: 'Spoiler Protection', value: 'Collapsed by default with clear timing notes' },
      { label: 'Corrections Desk', value: 'editorial@arnzo.com (24-hour review)' },
    ],
  },
  'privacy-policy': {
    slug: 'privacy-policy',
    title: 'Privacy Policy',
    subtitle: 'Reader Privacy, Zero Sign-In & Local Preferences',
    seoTitle: 'Privacy Policy — ARNZO Cinema',
    metaDescription:
      'ARNZO Cinema does not require reader accounts or sell personal data. Read our privacy policy for cinema.arnzo.com.',
    updatedAtIso: '2026-12-05T12:00:00Z',
    paragraphs: [
      'ARNZO Cinema does not require user registration, logins, or personal profiles to read Indian OTT guides, CBFC notes, or ending breakdowns.',
      'Your recent search history is stored strictly in local browser storage and is never transmitted to third-party ad networks.',
      'Standard web server access logs and aggregate privacy-respecting performance metrics may be used solely to monitor uptime and page speed across cinema.arnzo.com.',
    ],
    highlights: [
      { label: 'Reader Accounts', value: 'None required' },
      { label: 'Data Selling', value: 'Never' },
      { label: 'Data Requests', value: 'privacy@arnzo.com' },
    ],
  },
  dmca: {
    slug: 'dmca',
    title: 'DMCA & Copyright Policy',
    subtitle: 'Editorial Fair Use & Copyright Takedown Contact',
    seoTitle: 'DMCA & Copyright Disclaimer — ARNZO Cinema',
    metaDescription:
      'Copyright notice, editorial fair-use policy, and DMCA contact information for ARNZO Cinema (cinema.arnzo.com).',
    updatedAtIso: '2026-12-05T12:00:00Z',
    paragraphs: [
      'ARNZO Cinema publishes original editorial film commentary, verified OTT release schedules, CBFC certification summaries, and plot analyses. We do not host, stream, or link to pirated motion picture files.',
      'All motion picture titles, studio names, and OTT platform marks remain the property of their respective copyright holders. For copyright notices, please contact legal@arnzo.com.',
      'Verified takedown requests are reviewed and actioned within 48 business hours.',
    ],
    highlights: [
      { label: 'Content Hosted', value: 'Original editorial text & metadata only' },
      { label: 'Piracy Links', value: 'Strictly prohibited' },
      { label: 'Copyright Agent', value: 'legal@arnzo.com' },
    ],
  },
  contact: {
    slug: 'contact',
    title: 'Contact ARNZO Cinema',
    subtitle: 'Editorial Desk, OTT Tips & ARNZO Media Network Inquiries',
    seoTitle: 'Contact Us — ARNZO Cinema',
    metaDescription:
      'Contact the ARNZO Cinema editorial desk for Indian OTT schedule corrections, press screenings, and ARNZO Media Network inquiries.',
    updatedAtIso: '2026-12-05T12:00:00Z',
    paragraphs: [
      'Have an OTT release date update, regional dubbing confirmation, or press screening invitation in Mumbai, Hyderabad, Chennai, Kochi, or Patna? Reach our film editors directly at editorial@arnzo.com.',
      'For parent-network inquiries, advertising partnerships, or cross-publication syndication with ARNZO.com, contact our publishing desk at partnerships@arnzo.com.',
    ],
    highlights: [
      { label: 'Editorial & Corrections', value: 'editorial@arnzo.com' },
      { label: 'Press & Partnerships', value: 'partnerships@arnzo.com' },
      { label: 'Parent Network', value: 'https://arnzo.com' },
    ],
  },
};
