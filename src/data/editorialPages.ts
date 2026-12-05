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
    title: 'Editorial Standards & CBFC Compliance',
    subtitle: 'Cinematograph Act, IT Rules 2021 Age Ratings & Spoiler-Safe Publishing',
    seoTitle: 'Editorial Standards & CBFC Verification — ARNZO Cinema',
    metaDescription:
      'Our verification standards for Indian OTT release dates, CBFC certifications, IT Rules 2021 content descriptors, dubbed audio confirmation, and spoiler-guarded reporting.',
    updatedAtIso: '2026-12-05T12:00:00Z',
    paragraphs: [
      'Because Indian theatrical releases frequently split digital rights across regional and Hindi versions (for example, South Indian theatrical hits streaming on Prime Video or Netflix with multi-language dubs), ARNZO editors verify audio tracks and OTT rights independently before publishing.',
      'Every viewing guide carries a verified audit date, official CBFC certification (U, U/A 7+, U/A 13+, U/A 16+, A) aligned with the Cinematograph Act, 1952 and Cinematograph (Certification) Rules, 2024, plus IT Rules 2021 OTT age descriptors and INR (₹) rental or ticket context.',
      'Post-credits counts and mid-credits timings are confirmed during first-day screenings. Full plot explanations remain collapsed behind opt-in Spoiler Guard toggles so cinema audiences are never spoiled accidentally.',
    ],
    highlights: [
      { label: 'CBFC & IT Rules 2021', value: 'Verified U / U/A 7+ / 13+ / 16+ / A ratings' },
      { label: 'Multi-Language Audits', value: 'Original + Hindi/Regional dub verification' },
      { label: 'Corrections Desk', value: 'editorial@arnzo.com (24-hour review)' },
    ],
  },
  'privacy-policy': {
    slug: 'privacy-policy',
    title: 'Privacy Policy (DPDP Act, 2023)',
    subtitle: 'India Digital Personal Data Protection Compliance & Reader Preferences',
    seoTitle: 'Privacy Policy (DPDP Act 2023) — ARNZO Cinema',
    metaDescription:
      'Privacy policy for ARNZO Cinema (cinema.arnzo.com) aligned with India’s Digital Personal Data Protection Act, 2023 (DPDP Act).',
    updatedAtIso: '2026-12-05T12:00:00Z',
    paragraphs: [
      'ARNZO Cinema respects your privacy in accordance with India’s Digital Personal Data Protection Act, 2023 (DPDP Act). Reading movie guides, OTT schedules, CBFC ratings, and ending breakdowns requires zero account registration or login.',
      'If you choose to sign in with Google (via Firebase Authentication) to save titles to your Watchlist or submit an Audience Pulse reaction, we process only the minimum identifiers needed (UID, display name/email, and your chosen votes or saved slugs). We never sell personal data or share it with third-party ad brokers.',
      'As a Data Principal under the DPDP Act 2023, you may withdraw consent, remove your watchlist or votes at any time, or request complete erasure by writing to privacy@arnzo.com. Recent search history and language preferences stay strictly in your local browser storage.',
    ],
    highlights: [
      { label: 'DPDP Act 2023', value: 'Consent-based optional sign-in & right to erasure' },
      { label: 'Data Selling', value: 'Strictly never' },
      { label: 'Data Grievance Contact', value: 'privacy@arnzo.com' },
    ],
  },
  dmca: {
    slug: 'dmca',
    title: 'Copyright, Anti-Piracy & Grievance Redressal',
    subtitle: 'India IT Rules 2021, Copyright Act 1957 & Cinematograph Act Compliance',
    seoTitle: 'Copyright & Grievance Redressal (IT Rules 2021) — ARNZO Cinema',
    metaDescription:
      'Copyright notice, anti-piracy policy, and Grievance Officer details for ARNZO Cinema under India IT Rules 2021 and the Copyright Act, 1957.',
    updatedAtIso: '2026-12-05T12:00:00Z',
    paragraphs: [
      'ARNZO Cinema publishes original editorial film commentary, verified OTT release schedules, CBFC certification summaries, and plot analyses under Section 52 (Fair Dealing) of the Indian Copyright Act, 1957. In strict compliance with the Cinematograph (Amendment) Act, 2023, we never host, stream, or link to pirated films, cam-rips, torrents, or unauthorized Telegram channels—only official licensed OTT platforms and theaters.',
      'In accordance with the Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021, readers, studios, and rights holders may submit copyright, content, or accuracy grievances to our Grievance Officer at grievance@arnzo.com (cc: legal@arnzo.com).',
      'All grievances are acknowledged within 24 hours and resolved within 15 days under IT Rules 2021; verified copyright takedown requests are actioned within 48 business hours.',
    ],
    highlights: [
      { label: 'Anti-Piracy Policy', value: 'Zero piracy — official OTT & theater links only' },
      { label: 'Grievance Officer (India)', value: 'grievance@arnzo.com (24h ack / 15-day SLA)' },
      { label: 'Copyright Notices', value: 'legal@arnzo.com (48h takedown review)' },
    ],
  },
  contact: {
    slug: 'contact',
    title: 'Contact ARNZO Cinema (India Desk)',
    subtitle: 'Editorial Desk, Grievance Redressal & OTT Screening Inquiries',
    seoTitle: 'Contact Us — ARNZO Cinema India',
    metaDescription:
      'Contact the ARNZO Cinema India editorial desk and Grievance Officer for OTT schedule updates, CBFC corrections, and press screenings.',
    updatedAtIso: '2026-12-05T12:00:00Z',
    paragraphs: [
      'Have an OTT release date update, regional dubbing confirmation, or press screening invitation in Mumbai, Hyderabad, Chennai, Kochi, Bengaluru, or Patna? Reach our film editors directly at editorial@arnzo.com.',
      'For statutory notices or complaints under India’s IT Rules 2021 or DPDP Act 2023, contact our Grievance Officer at grievance@arnzo.com. For publishing partnerships with ARNZO Media Network (arnzo.com), write to partnerships@arnzo.com.',
    ],
    highlights: [
      { label: 'Editorial & Corrections', value: 'editorial@arnzo.com' },
      { label: 'Grievance Officer (IT Rules)', value: 'grievance@arnzo.com' },
      { label: 'Press & Partnerships', value: 'partnerships@arnzo.com' },
    ],
  },
};
