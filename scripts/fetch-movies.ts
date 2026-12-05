import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { MovieGuide } from '../src/types/movie';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_PATH = path.join(ROOT_DIR, 'src', 'data', 'movies.generated.json');
const GENERATED_OG_DIR = path.join(ROOT_DIR, 'src', 'data', '.generated-og');

function writeDataUriToStaticFile(dataUri: string, outFilename: string): string {
  const commaIdx = dataUri.indexOf(',');
  if (commaIdx === -1) return dataUri;
  const base64 = dataUri.slice(commaIdx + 1);
  fs.writeFileSync(path.join(GENERATED_OG_DIR, outFilename), Buffer.from(base64, 'base64'));
  return `/images/guides/${outFilename}`;
}

function materializeUploadedImages(movies: MovieGuide[]): MovieGuide[] {
  fs.mkdirSync(GENERATED_OG_DIR, { recursive: true });
  return movies.map((movie) => {
    const next = { ...movie };

    if (typeof next.ogImageUrl === 'string' && next.ogImageUrl.startsWith('data:image/')) {
      next.ogImageUrl = writeDataUriToStaticFile(next.ogImageUrl, `${next.slug}-16x9.webp`);
    }

    if (
      typeof next.posterImageUrl === 'string' &&
      next.posterImageUrl.startsWith('data:image/')
    ) {
      next.posterImageUrl = writeDataUriToStaticFile(
        next.posterImageUrl,
        `${next.slug}-poster.webp`
      );
    }

    if (Array.isArray(next.sceneImages) && next.sceneImages.length > 0) {
      next.sceneImages = next.sceneImages.map((scene, idx) => {
        if (typeof scene.url === 'string' && scene.url.startsWith('data:image/')) {
          return {
            ...scene,
            url: writeDataUriToStaticFile(scene.url, `${next.slug}-scene-${idx + 1}.webp`),
          };
        }
        return scene;
      });
    }

    return next;
  });
}

interface FirestoreValue {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
  booleanValue?: boolean;
  arrayValue?: { values?: FirestoreValue[] };
  mapValue?: { fields?: Record<string, FirestoreValue> };
  nullValue?: null;
}

function decodeFirestoreValue(val: FirestoreValue): unknown {
  if ('stringValue' in val) return val.stringValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return val.doubleValue;
  if ('booleanValue' in val) return val.booleanValue;
  if ('nullValue' in val) return null;
  if ('arrayValue' in val) {
    return (val.arrayValue?.values ?? []).map(decodeFirestoreValue);
  }
  if ('mapValue' in val) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val.mapValue?.fields ?? {})) {
      out[k] = decodeFirestoreValue(v);
    }
    return out;
  }
  return undefined;
}

function isValidMovieGuide(item: unknown): item is MovieGuide {
  if (!item || typeof item !== 'object') return false;
  const m = item as Partial<MovieGuide>;
  return Boolean(
    typeof m.id === 'string' &&
      typeof m.slug === 'string' &&
      typeof m.title === 'string' &&
      m.availability?.primaryPlatformId &&
      Array.isArray(m.availability?.platforms)
  );
}

async function fetchFromFirestoreRest(projectId: string, apiKey?: string): Promise<MovieGuide[]> {
  const base = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/cinema_movies?pageSize=200`;
  const url = apiKey ? `${base}&key=${encodeURIComponent(apiKey)}` : base;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`Firestore REST HTTP ${res.status}`);
    }
    const json = (await res.json()) as {
      documents?: Array<{ fields?: Record<string, FirestoreValue> }>;
    };
    const docs = json.documents ?? [];
    const parsed: MovieGuide[] = [];
    for (const doc of docs) {
      if (!doc.fields) continue;
      const decoded: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(doc.fields)) {
        decoded[k] = decodeFirestoreValue(v);
      }
      if (isValidMovieGuide(decoded)) {
        parsed.push(decoded);
      }
    }
    return parsed;
  } finally {
    clearTimeout(timeout);
  }
}

async function main(): Promise<void> {
  const envLocalPath = path.join(ROOT_DIR, '.env.local');
  if (fs.existsSync(envLocalPath)) {
    const dotenv = await import('dotenv');
    dotenv.config({ path: envLocalPath, override: true });
  }

  const projectId =
    process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID || '';
  const apiKey = process.env.VITE_FIREBASE_API_KEY || undefined;

  let movies: MovieGuide[] = [];
  let source = 'empty list (no Firestore project configured)';

  if (projectId) {
    try {
      movies = await fetchFromFirestoreRest(projectId, apiKey);
      source = `Firestore (${projectId}/cinema_movies)`;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.warn(
        `[fetch-movies] Could not fetch from Firestore (${message}); writing empty list.`
      );
      source = 'empty list (Firestore fetch failed)';
    }
  } else {
    console.info('[fetch-movies] FIREBASE_PROJECT_ID not set; writing empty list.');
  }

  const finalMovies = materializeUploadedImages(movies);
  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, `${JSON.stringify(finalMovies, null, 2)}\n`, 'utf-8');
  console.info(
    `[fetch-movies] Wrote ${finalMovies.length} movies from ${source} -> ${path.relative(ROOT_DIR, OUTPUT_PATH)}`
  );
}

main().catch((err) => {
  console.warn('[fetch-movies] Unexpected error, writing empty list:', err);
  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, '[]\n', 'utf-8');
});
