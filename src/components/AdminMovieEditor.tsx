import { ChangeEvent, FormEvent, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Plus,
  Save,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  AccessType,
  CbfcRating,
  CreditStatus,
  IndiaOttSchedule,
  Language,
  MovieGuide,
  MovieStatus,
  PlatformEntry,
  PlatformId,
  PosterArtworkId,
  SceneImage,
} from '../types/movie';
import {
  compressGuideImageTo1200x675,
  compressPosterImageTo600x900,
} from '../utils/imageCompressor';

interface AdminMovieEditorProps {
  initialMovie: MovieGuide;
  isNew: boolean;
  saving: boolean;
  onSave: (movie: MovieGuide) => Promise<void>;
  onCancel: () => void;
}

const PLATFORM_OPTIONS: Array<{ id: PlatformId; label: string }> = [
  { id: 'jiocinema', label: 'JioCinema' },
  { id: 'hotstar', label: 'Disney+ Hotstar' },
  { id: 'netflix', label: 'Netflix India' },
  { id: 'prime', label: 'Prime Video India' },
  { id: 'sonyliv', label: 'SonyLIV' },
  { id: 'zee5', label: 'ZEE5' },
  { id: 'theaters', label: 'In Theaters' },
];

const LANGUAGES: Language[] = ['Hindi', 'Bhojpuri', 'Tamil', 'Telugu', 'Malayalam'];
const CBFC_RATINGS: CbfcRating[] = ['U', 'U/A 7+', 'U/A 13+', 'U/A 16+', 'A'];
const ACCESS_TYPES: AccessType[] = ['Stream', 'Rent / Buy', 'In Theaters', 'Coming Soon'];
const CREDIT_STATUSES: CreditStatus[] = ['Yes', 'No', 'Unconfirmed'];
const MOVIE_STATUSES: MovieStatus[] = ['Streaming Now', 'In Theaters', 'Coming Soon'];
const ARTWORK_IDS: PosterArtworkId[] = [
  'meridian-zero',
  'glass-harbor',
  'sunfall-protocol',
  'house-of-ravenscar',
  'the-riviera-gambit',
  'obsidian-vault',
  'redline-horizon',
  'starlight-syndicate',
  'velvet-cipher',
  'the-quiet-signal',
];

export function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function createBlankMovieGuide(): MovieGuide {
  const nowIso = new Date().toISOString();
  const todayFormatted = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  return {
    id: '',
    slug: '',
    title: '',
    tagline: '',
    editorialHook: '',
    endingExcerpt: '',
    status: 'Streaming Now',
    primaryLanguage: 'Hindi',
    languages: ['Hindi'],
    score: 85,
    readTimeMinutes: 4,
    byline: 'ARNZO Cinema Desk',
    updatedAt: `Updated ${new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`,
    verifiedDate: todayFormatted,
    timestampLabel: 'Just now',
    releaseDate: todayFormatted,
    releaseDateIso: nowIso.slice(0, 10),
    publishedAtIso: nowIso,
    updatedAtIso: nowIso,
    seoTitle: '',
    metaDescription: '',
    ogImageUrl: '/images/guides/meridian-zero-16x9.webp',
    runtimeMinutes: 135,
    cbfcRating: 'U/A 13+',
    genres: ['Thriller', 'Drama'],
    director: '',
    starring: [],
    studio: '',
    artworkId: 'meridian-zero',
    formatNote: '4K Dolby Vision · Atmos',
    formatTags: ['4K UHD', 'Dolby Vision'],
    verdict: {
      bestFor: '',
      skipIf: '',
      contentWarning: '',
    },
    postCreditInfo: {
      midCredits: 'No',
      postCredits: 'No',
      note: 'No mid-credits or post-credits scenes.',
    },
    availability: {
      primaryPlatformId: 'jiocinema',
      primaryLabel: 'JioCinema',
      actionSummary: 'Stream · Now',
      badgeText: 'JioCinema · 4K',
      platforms: [
        {
          id: 'jiocinema',
          name: 'JioCinema',
          accessType: 'Stream',
          formatLabel: '4K Dolby Vision',
          releaseDate: todayFormatted,
          priceNote: 'Included (₹29/mo+)',
        },
      ],
    },
    viewingGuide: {
      synopsis: '',
      whatToKnow: [],
      contentAdvisory: '',
    },
    endingBreakdown: {
      postCreditCount: 'No Post-Credits Scenes',
      postCreditSummary: '',
      endingExplanation: '',
    },
    faqs: [
      {
        question: 'Where is it streaming on OTT in India?',
        answer: '',
      },
    ],
  };
}

export function AdminMovieEditor({
  initialMovie,
  isNew,
  saving,
  onSave,
  onCancel,
}: AdminMovieEditorProps) {
  const [movie, setMovie] = useState<MovieGuide>(() => structuredClone(initialMovie));
  const [slugLocked, setSlugLocked] = useState(!isNew && Boolean(initialMovie.slug));
  const [genresText, setGenresText] = useState(initialMovie.genres.join(', '));
  const [languagesText, setLanguagesText] = useState(initialMovie.languages.join(', '));
  const [starringText, setStarringText] = useState(initialMovie.starring.join(', '));
  const [formatTagsText, setFormatTagsText] = useState(initialMovie.formatTags.join(', '));
  const [whatToKnowText, setWhatToKnowText] = useState(
    initialMovie.viewingGuide.whatToKnow.join('\n')
  );
  const [imageStats, setImageStats] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const handleTitleChange = (nextTitle: string) => {
    setMovie((prev) => {
      const nextSlug = slugLocked ? prev.slug : slugifyTitle(nextTitle);
      return {
        ...prev,
        title: nextTitle,
        slug: nextSlug,
        id: nextSlug || prev.id,
        seoTitle:
          prev.seoTitle ||
          (nextTitle ? `${nextTitle}: US & UK Streaming Guide, Score & Ending Explained` : ''),
      };
    });
  };

  const handleImageUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setImageError(null);
    setImageStats(null);
    try {
      const result = await compressGuideImageTo1200x675(file);
      setMovie((prev) => ({ ...prev, ogImageUrl: result.dataUrl }));
      setImageStats(
        `Hero compressed to ${result.width}x${result.height} WebP (${(result.bytes / 1024).toFixed(1)} KB, q=${result.quality})`
      );
    } catch (err) {
      setImageError(err instanceof Error ? err.message : 'Failed to compress hero image.');
    }
  };

  const handlePosterUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageError(null);
    setImageStats(null);
    try {
      const result = await compressPosterImageTo600x900(file);
      setMovie((prev) => ({ ...prev, posterImageUrl: result.dataUrl }));
      setImageStats(
        `Poster compressed to ${result.width}x${result.height} WebP (${(result.bytes / 1024).toFixed(1)} KB, q=${result.quality})`
      );
    } catch (err) {
      setImageError(err instanceof Error ? err.message : 'Failed to compress poster image.');
    }
  };

  const handleSceneUpload = async (index: 0 | 1, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageError(null);
    setImageStats(null);
    try {
      const result = await compressGuideImageTo1200x675(file);
      setMovie((prev) => {
        const nextScenes: SceneImage[] = [...(prev.sceneImages ?? [])];
        const existing = nextScenes[index] ?? { url: '', alt: '', caption: '' };
        nextScenes[index] = {
          ...existing,
          url: result.dataUrl,
          alt: existing.alt || `${prev.title} scene ${index + 1}`,
        };
        return { ...prev, sceneImages: nextScenes.filter((s) => s.url || s.alt || s.caption) };
      });
      setImageStats(
        `Scene ${index + 1} compressed to ${result.width}x${result.height} WebP (${(result.bytes / 1024).toFixed(1)} KB, q=${result.quality})`
      );
    } catch (err) {
      setImageError(err instanceof Error ? err.message : 'Failed to compress scene image.');
    }
  };

  const updateSceneField = (index: 0 | 1, patch: Partial<SceneImage>) => {
    setMovie((prev) => {
      const nextScenes: SceneImage[] = [...(prev.sceneImages ?? [])];
      const existing = nextScenes[index] ?? { url: '', alt: '', caption: '' };
      nextScenes[index] = { ...existing, ...patch };
      return { ...prev, sceneImages: nextScenes };
    });
  };

  const removeSceneImage = (index: 0 | 1) => {
    setMovie((prev) => {
      const nextScenes = [...(prev.sceneImages ?? [])];
      nextScenes.splice(index, 1);
      return { ...prev, sceneImages: nextScenes };
    });
  };

  const updateOttField = <K extends keyof IndiaOttSchedule>(
    field: K,
    value: IndiaOttSchedule[K]
  ) => {
    setMovie((prev) => ({
      ...prev,
      availability: {
        ...prev.availability,
        [field]: value,
      },
    }));
  };

  const updatePlatformRow = (index: number, patch: Partial<PlatformEntry>) => {
    setMovie((prev) => {
      const nextRows = [...prev.availability.platforms];
      nextRows[index] = { ...nextRows[index], ...patch };
      return {
        ...prev,
        availability: {
          ...prev.availability,
          platforms: nextRows,
        },
      };
    });
  };

  const addPlatformRow = () => {
    setMovie((prev) => ({
      ...prev,
      availability: {
        ...prev.availability,
        platforms: [
          ...prev.availability.platforms,
          {
            id: 'jiocinema',
            name: 'JioCinema',
            accessType: 'Stream',
            formatLabel: '4K UHD',
            releaseDate: prev.releaseDate || 'Dec 5, 2026',
            priceNote: 'Included',
          },
        ],
      },
    }));
  };

  const removePlatformRow = (index: number) => {
    setMovie((prev) => ({
      ...prev,
      availability: {
        ...prev.availability,
        platforms: prev.availability.platforms.filter((_, idx) => idx !== index),
      },
    }));
  };

  const moveFaq = (index: number, direction: -1 | 1) => {
    setMovie((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.faqs.length) return prev;
      const next = [...prev.faqs];
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, faqs: next };
    });
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);

    const normalizedSlug = slugifyTitle(movie.slug || movie.title);
    if (!movie.title.trim() || !normalizedSlug) {
      setFormError('Title and slug are required.');
      return;
    }

    const nowIso = new Date().toISOString();
    const payload: MovieGuide = {
      ...movie,
      id: normalizedSlug,
      slug: normalizedSlug,
      updatedAtIso: nowIso,
      publishedAtIso: movie.publishedAtIso || nowIso,
      genres: genresText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      languages: languagesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      starring: starringText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      formatTags: formatTagsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      viewingGuide: {
        ...movie.viewingGuide,
        whatToKnow: whatToKnowText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      },
      faqs: movie.faqs.filter((f) => f.question.trim() && f.answer.trim()),
    };

    try {
      await onSave(payload);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save movie guide.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-xs">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">
            {isNew ? 'Create New Movie Guide' : `Edit: ${movie.title}`}
          </h2>
          <p className="text-xs text-slate-500">
            Document ID: <code className="font-mono">{movie.slug || '(auto)'}</code>
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <X className="w-3.5 h-3.5" />
            <span>Cancel</span>
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#DC2626] px-4 py-2 text-xs font-bold text-white hover:bg-[#B91C1C] disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving to Firestore...' : 'Save Movie Guide'}</span>
          </button>
        </div>
      </div>

      {formError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
          {formError}
        </div>
      )}

      {/* Section 1: Basic & SEO Metadata */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
        <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-2">
          1. Basic &amp; SEO Metadata
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Title *</label>
            <input
              type="text"
              required
              value={movie.title}
              onChange={(e) => handleTitleChange(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-slate-700">Slug (URL &amp; Doc ID) *</label>
              <button
                type="button"
                onClick={() => {
                  setSlugLocked(false);
                  const s = slugifyTitle(movie.title);
                  setMovie((p) => ({ ...p, slug: s, id: s }));
                }}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#DC2626]"
              >
                <Sparkles className="w-3 h-3" />
                <span>Auto-slugify</span>
              </button>
            </div>
            <input
              type="text"
              required
              value={movie.slug}
              onChange={(e) => {
                setSlugLocked(true);
                const val = slugifyTitle(e.target.value);
                setMovie((p) => ({ ...p, slug: val, id: val }));
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1">SEO Title</label>
            <input
              type="text"
              required
              value={movie.seoTitle}
              onChange={(e) => setMovie((p) => ({ ...p, seoTitle: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1">Meta Description</label>
            <textarea
              rows={2}
              required
              value={movie.metaDescription}
              onChange={(e) => setMovie((p) => ({ ...p, metaDescription: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1">Tagline</label>
            <input
              type="text"
              value={movie.tagline}
              onChange={(e) => setMovie((p) => ({ ...p, tagline: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1">Editorial Hook</label>
            <textarea
              rows={2}
              value={movie.editorialHook}
              onChange={(e) => setMovie((p) => ({ ...p, editorialHook: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1">Ending Excerpt (Card Teaser)</label>
            <textarea
              rows={2}
              value={movie.endingExcerpt}
              onChange={(e) => setMovie((p) => ({ ...p, endingExcerpt: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Status</label>
            <select
              value={movie.status}
              onChange={(e) => setMovie((p) => ({ ...p, status: e.target.value as MovieStatus }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {MOVIE_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Hero Slot</label>
            <select
              value={movie.heroSlot ?? ''}
              onChange={(e) =>
                setMovie((p) => ({
                  ...p,
                  heroSlot: (e.target.value || undefined) as MovieGuide['heroSlot'],
                }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="">None</option>
              <option value="lead">lead</option>
              <option value="secondary-1">secondary-1</option>
              <option value="secondary-2">secondary-2</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">ARNZO Score (%)</label>
            <input
              type="number"
              min={0}
              max={100}
              value={movie.score}
              onChange={(e) => setMovie((p) => ({ ...p, score: Number(e.target.value) }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Runtime (min)</label>
            <input
              type="number"
              min={1}
              value={movie.runtimeMinutes}
              onChange={(e) => setMovie((p) => ({ ...p, runtimeMinutes: Number(e.target.value) }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Primary Language</label>
            <select
              value={movie.primaryLanguage}
              onChange={(e) =>
                setMovie((p) => ({ ...p, primaryLanguage: e.target.value as Language }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">CBFC Rating</label>
            <select
              value={movie.cbfcRating}
              onChange={(e) =>
                setMovie((p) => ({ ...p, cbfcRating: e.target.value as CbfcRating }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {CBFC_RATINGS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Audio Languages (comma-separated)</label>
            <input
              type="text"
              value={languagesText}
              onChange={(e) => setLanguagesText(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Release Date</label>
            <input
              type="text"
              value={movie.releaseDate}
              onChange={(e) => setMovie((p) => ({ ...p, releaseDate: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Release ISO</label>
            <input
              type="date"
              value={movie.releaseDateIso}
              onChange={(e) => setMovie((p) => ({ ...p, releaseDateIso: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Director</label>
            <input
              type="text"
              value={movie.director}
              onChange={(e) => setMovie((p) => ({ ...p, director: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Studio</label>
            <input
              type="text"
              value={movie.studio}
              onChange={(e) => setMovie((p) => ({ ...p, studio: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Box Office Gross</label>
            <input
              type="text"
              value={movie.boxOfficeGross ?? ''}
              onChange={(e) =>
                setMovie((p) => ({ ...p, boxOfficeGross: e.target.value || undefined }))
              }
              placeholder="$418.4M Global"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Genres (comma-separated)</label>
            <input
              type="text"
              value={genresText}
              onChange={(e) => setGenresText(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Starring (comma-separated)</label>
            <input
              type="text"
              value={starringText}
              onChange={(e) => setStarringText(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Fallback Artwork Theme</label>
            <select
              value={movie.artworkId}
              onChange={(e) =>
                setMovie((p) => ({ ...p, artworkId: e.target.value as PosterArtworkId }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
            >
              {ARTWORK_IDS.map((id) => (
                <option key={id} value={id}>
                  {id}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Byline</label>
            <input
              type="text"
              value={movie.byline}
              onChange={(e) => setMovie((p) => ({ ...p, byline: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Verified Date</label>
            <input
              type="text"
              value={movie.verifiedDate}
              onChange={(e) => setMovie((p) => ({ ...p, verifiedDate: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Format Tags (comma-separated)</label>
            <input
              type="text"
              value={formatTagsText}
              onChange={(e) => setFormatTagsText(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
      </section>

      {/* Section 2: Multi-Photo Media Manager */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
          <div>
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-900">
              2. Multi-Photo Media Manager (Hero + Poster + 2 Scene Photos)
            </h3>
            <p className="text-[11px] text-slate-500">
              All uploads auto-compress to WebP (50–150 KB) and extract to static files during SSG build.
            </p>
          </div>
        </div>

        {imageStats && (
          <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
            {imageStats}
          </p>
        )}
        {imageError && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
            {imageError}
          </p>
        )}

        {/* 2A: Hero Banner 1200x675 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start rounded-lg border border-slate-200 bg-slate-50/60 p-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-800">1) Hero Banner (1200×675, 16:9)</span>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800">
                <ImagePlus className="w-3.5 h-3.5" />
                <span>Upload Hero</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Hero Image URL (`ogImageUrl`)
              </label>
              <input
                type="text"
                value={movie.ogImageUrl}
                onChange={(e) => setMovie((p) => ({ ...p, ogImageUrl: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Hero Alt Text (`heroAlt`)
              </label>
              <input
                type="text"
                value={movie.heroAlt ?? ''}
                placeholder={`${movie.title} official banner`}
                onChange={(e) => setMovie((p) => ({ ...p, heroAlt: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              />
            </div>
          </div>
          <div className="aspect-video w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
            {movie.ogImageUrl && (
              <img
                src={movie.ogImageUrl}
                alt={movie.heroAlt || '16:9 Discover preview'}
                className="h-full w-full object-cover"
              />
            )}
          </div>
        </div>

        {/* 2B: Poster 600x900 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start rounded-lg border border-slate-200 bg-slate-50/60 p-4">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-800">2) Vertical Poster (600×900, 2:3)</span>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800">
                <ImagePlus className="w-3.5 h-3.5" />
                <span>Upload Poster</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePosterUpload}
                  className="hidden"
                />
              </label>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Poster Image URL (`posterImageUrl`)
              </label>
              <input
                type="text"
                value={movie.posterImageUrl ?? ''}
                placeholder="Optional custom 2:3 poster (falls back to artwork)"
                onChange={(e) => setMovie((p) => ({ ...p, posterImageUrl: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Poster Alt Text (`posterAlt`)
              </label>
              <input
                type="text"
                value={movie.posterAlt ?? ''}
                placeholder={`${movie.title} poster`}
                onChange={(e) => setMovie((p) => ({ ...p, posterAlt: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              />
            </div>
          </div>
          <div className="aspect-[2/3] w-32 mx-auto overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
            {movie.posterImageUrl && (
              <img
                src={movie.posterImageUrl}
                alt={movie.posterAlt || '2:3 Poster preview'}
                className="h-full w-full object-cover"
              />
            )}
          </div>
        </div>

        {/* 2C: Up to 2 In-Article Scene Images */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {([0, 1] as const).map((idx) => {
            const scene = movie.sceneImages?.[idx];
            return (
              <div
                key={idx}
                className="rounded-lg border border-slate-200 bg-slate-50/60 p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-800">
                    {idx === 0 ? '3) Scene Photo #1 (Plot Guide)' : '4) Scene Photo #2 (Ending Section)'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {scene?.url && (
                      <button
                        type="button"
                        onClick={() => removeSceneImage(idx)}
                        className="rounded border border-red-200 bg-red-50 px-2 py-1 text-[11px] font-bold text-red-700 hover:bg-red-100"
                      >
                        Remove
                      </button>
                    )}
                    <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-slate-800">
                      <ImagePlus className="w-3 h-3" />
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => handleSceneUpload(idx, e)}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                {scene?.url && (
                  <div className="aspect-video w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                    <img
                      src={scene.url}
                      alt={scene.alt || `Scene ${idx + 1} preview`}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}

                <input
                  type="text"
                  value={scene?.url ?? ''}
                  placeholder="Scene image URL or data URI"
                  onChange={(e) => updateSceneField(idx, { url: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono"
                />
                <input
                  type="text"
                  value={scene?.alt ?? ''}
                  placeholder="Scene alt text"
                  onChange={(e) => updateSceneField(idx, { alt: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={scene?.caption ?? ''}
                  placeholder="Editorial caption (optional)"
                  onChange={(e) => updateSceneField(idx, { caption: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                />
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 3: India OTT & Theatrical Availability Builder */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-900">
            3. India OTT &amp; Theatrical Availability Builder
          </h3>
          <button
            type="button"
            onClick={addPlatformRow}
            className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 hover:border-[#DC2626] hover:text-[#DC2626]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Platform</span>
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Primary Platform</label>
              <select
                value={movie.availability.primaryPlatformId}
                onChange={(e) =>
                  updateOttField('primaryPlatformId', e.target.value as PlatformId)
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
              >
                {PLATFORM_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Primary Label</label>
              <input
                type="text"
                value={movie.availability.primaryLabel}
                onChange={(e) => updateOttField('primaryLabel', e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Action Summary</label>
              <input
                type="text"
                value={movie.availability.actionSummary}
                onChange={(e) => updateOttField('actionSummary', e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Badge Text</label>
              <input
                type="text"
                value={movie.availability.badgeText}
                onChange={(e) => updateOttField('badgeText', e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
              />
            </div>
          </div>

          <div className="space-y-2">
            {movie.availability.platforms.map((row, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 sm:grid-cols-6 gap-2 items-center rounded-lg border border-slate-200 bg-white p-2.5"
              >
                <select
                  value={row.id}
                  onChange={(e) => {
                    const id = e.target.value as PlatformId;
                    const label = PLATFORM_OPTIONS.find((p) => p.id === id)?.label ?? row.name;
                    updatePlatformRow(idx, { id, name: label });
                  }}
                  className="rounded border border-slate-300 px-2 py-1.5 text-xs"
                >
                  {PLATFORM_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <select
                  value={row.accessType}
                  onChange={(e) =>
                    updatePlatformRow(idx, { accessType: e.target.value as AccessType })
                  }
                  className="rounded border border-slate-300 px-2 py-1.5 text-xs"
                >
                  {ACCESS_TYPES.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={row.formatLabel}
                  onChange={(e) => updatePlatformRow(idx, { formatLabel: e.target.value })}
                  placeholder="4K UHD / IMAX"
                  className="rounded border border-slate-300 px-2 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={row.releaseDate}
                  onChange={(e) => updatePlatformRow(idx, { releaseDate: e.target.value })}
                  placeholder="Nov 27, 2026"
                  className="rounded border border-slate-300 px-2 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={row.priceNote ?? ''}
                  onChange={(e) =>
                    updatePlatformRow(idx, { priceNote: e.target.value || undefined })
                  }
                  placeholder="₹149 Rent / Included"
                  className="rounded border border-slate-300 px-2 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => removePlatformRow(idx)}
                  className="inline-flex items-center justify-center rounded border border-slate-200 p-1.5 text-slate-500 hover:border-red-300 hover:text-[#DC2626]"
                  aria-label="Remove platform row"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: Quick Verdict, Viewing Guide & Post-Credits */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
        <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-2">
          4. Quick Verdict, Viewing Guide &amp; Post-Credits Breakdown
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Best For</label>
            <textarea
              rows={2}
              value={movie.verdict.bestFor}
              onChange={(e) =>
                setMovie((p) => ({ ...p, verdict: { ...p.verdict, bestFor: e.target.value } }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Skip If</label>
            <textarea
              rows={2}
              value={movie.verdict.skipIf}
              onChange={(e) =>
                setMovie((p) => ({ ...p, verdict: { ...p.verdict, skipIf: e.target.value } }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Content Warning</label>
            <textarea
              rows={2}
              value={movie.verdict.contentWarning}
              onChange={(e) =>
                setMovie((p) => ({
                  ...p,
                  verdict: { ...p.verdict, contentWarning: e.target.value },
                }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Viewing Guide Synopsis</label>
            <textarea
              rows={3}
              value={movie.viewingGuide.synopsis}
              onChange={(e) =>
                setMovie((p) => ({
                  ...p,
                  viewingGuide: { ...p.viewingGuide, synopsis: e.target.value },
                }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              What to Know (1 bullet per line)
            </label>
            <textarea
              rows={3}
              value={whatToKnowText}
              onChange={(e) => setWhatToKnowText(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Mid-Credits Scene</label>
            <select
              value={movie.postCreditInfo.midCredits}
              onChange={(e) =>
                setMovie((p) => ({
                  ...p,
                  postCreditInfo: {
                    ...p.postCreditInfo,
                    midCredits: e.target.value as CreditStatus,
                  },
                }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            >
              {CREDIT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Post-Credits Scene</label>
            <select
              value={movie.postCreditInfo.postCredits}
              onChange={(e) =>
                setMovie((p) => ({
                  ...p,
                  postCreditInfo: {
                    ...p.postCreditInfo,
                    postCredits: e.target.value as CreditStatus,
                  },
                }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            >
              {CREDIT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Post-Credit Count Label</label>
            <input
              type="text"
              value={movie.endingBreakdown.postCreditCount}
              onChange={(e) =>
                setMovie((p) => ({
                  ...p,
                  endingBreakdown: { ...p.endingBreakdown, postCreditCount: e.target.value },
                }))
              }
              placeholder="1 Mid-Credits Scene"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Spoiler-Free Credits Timing Note (`postCreditInfo.note`)
          </label>
          <input
            type="text"
            value={movie.postCreditInfo.note}
            onChange={(e) =>
              setMovie((p) => ({
                ...p,
                postCreditInfo: { ...p.postCreditInfo, note: e.target.value },
              }))
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Spoiler-Guarded Post-Credit Summary
            </label>
            <textarea
              rows={3}
              value={movie.endingBreakdown.postCreditSummary}
              onChange={(e) =>
                setMovie((p) => ({
                  ...p,
                  endingBreakdown: {
                    ...p.endingBreakdown,
                    postCreditSummary: e.target.value,
                  },
                }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Full Ending Explanation (`endingBreakdown.endingExplanation`)
            </label>
            <textarea
              rows={3}
              value={movie.endingBreakdown.endingExplanation}
              onChange={(e) =>
                setMovie((p) => ({
                  ...p,
                  endingBreakdown: {
                    ...p.endingBreakdown,
                    endingExplanation: e.target.value,
                  },
                }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
        </div>
      </section>

      {/* Section 5: Dynamic FAQ Builder */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-900">
            5. FAQ Builder (Feeds `FAQPage` JSON-LD)
          </h3>
          <button
            type="button"
            onClick={() =>
              setMovie((p) => ({
                ...p,
                faqs: [...p.faqs, { question: '', answer: '' }],
              }))
            }
            className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 hover:border-[#DC2626] hover:text-[#DC2626]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add FAQ</span>
          </button>
        </div>

        <div className="space-y-3">
          {movie.faqs.map((faq, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase text-slate-500">
                  FAQ #{idx + 1}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveFaq(idx, -1)}
                    className="rounded border border-slate-200 bg-white p-1 text-slate-600 disabled:opacity-40"
                    aria-label="Move FAQ up"
                  >
                    <ArrowUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === movie.faqs.length - 1}
                    onClick={() => moveFaq(idx, 1)}
                    className="rounded border border-slate-200 bg-white p-1 text-slate-600 disabled:opacity-40"
                    aria-label="Move FAQ down"
                  >
                    <ArrowDown className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setMovie((p) => ({
                        ...p,
                        faqs: p.faqs.filter((_, i) => i !== idx),
                      }))
                    }
                    className="rounded border border-slate-200 bg-white p-1 text-slate-500 hover:text-[#DC2626]"
                    aria-label="Delete FAQ"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <input
                type="text"
                value={faq.question}
                onChange={(e) => {
                  const next = [...movie.faqs];
                  next[idx] = { ...next[idx], question: e.target.value };
                  setMovie((p) => ({ ...p, faqs: next }));
                }}
                placeholder="Question"
                className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
              />
              <textarea
                rows={2}
                value={faq.answer}
                onChange={(e) => {
                  const next = [...movie.faqs];
                  next[idx] = { ...next[idx], answer: e.target.value };
                  setMovie((p) => ({ ...p, faqs: next }));
                }}
                placeholder="Answer"
                className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
              />
            </div>
          ))}
        </div>
      </section>
    </form>
  );
}
