import 'dotenv/config';
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { MOCK_MOVIES } from '../src/data/mockMovies';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

type FirestoreField =
  | { stringValue: string }
  | { integerValue: string }
  | { doubleValue: number }
  | { booleanValue: boolean }
  | { nullValue: null }
  | { arrayValue: { values: FirestoreField[] } }
  | { mapValue: { fields: Record<string, FirestoreField> } };

function encodeFirestoreValue(value: unknown): FirestoreField {
  if (value === null || value === undefined) {
    return { nullValue: null };
  }
  if (typeof value === 'string') {
    return { stringValue: value };
  }
  if (typeof value === 'boolean') {
    return { booleanValue: value };
  }
  if (typeof value === 'number') {
    return Number.isInteger(value)
      ? { integerValue: String(value) }
      : { doubleValue: value };
  }
  if (Array.isArray(value)) {
    return {
      arrayValue: {
        values: value.map((item) => encodeFirestoreValue(item)),
      },
    };
  }
  if (typeof value === 'object') {
    const fields: Record<string, FirestoreField> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        fields[k] = encodeFirestoreValue(v);
      }
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(value) };
}

function getAccessToken(): string | null {
  if (process.env.FIREBASE_ACCESS_TOKEN) {
    return process.env.FIREBASE_ACCESS_TOKEN;
  }
  try {
    const token = execSync('gcloud auth print-access-token', {
      stdio: ['ignore', 'pipe', 'ignore'],
      encoding: 'utf-8',
    }).trim();
    return token || null;
  } catch {
    return null;
  }
}

async function seedMovies(): Promise<void> {
  const envLocalPath = path.join(ROOT_DIR, '.env.local');
  if (fs.existsSync(envLocalPath)) {
    const dotenv = await import('dotenv');
    dotenv.config({ path: envLocalPath, override: true });
  }

  const projectId =
    process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID || 'arnzo-movies';
  const accessToken = getAccessToken();

  if (!accessToken) {
    console.error(
      '[seed-movies] Missing Firestore write credentials.\n' +
        'Set FIREBASE_ACCESS_TOKEN (or authenticate via `gcloud auth login` / `gcloud auth application-default login`) and re-run `npm run seed`.'
    );
    process.exitCode = 1;
    return;
  }

  for (const movie of MOCK_MOVIES) {
    const docUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      projectId
    )}/databases/(default)/documents/cinema_movies/${encodeURIComponent(movie.slug)}`;

    const encoded = encodeFirestoreValue(movie);
    const fields = 'mapValue' in encoded ? encoded.mapValue.fields : {};

    const res = await fetch(docUrl, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ fields }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Failed to seed "${movie.slug}" (HTTP ${res.status}): ${errText}`);
    }

    console.info(`[seed-movies] Upserted cinema_movies/${movie.slug}`);
  }

  console.info(`[seed-movies] Seeded ${MOCK_MOVIES.length} movies into ${projectId}/cinema_movies.`);
}

seedMovies().catch((err) => {
  console.error('[seed-movies] Error:', err);
  process.exitCode = 1;
});
