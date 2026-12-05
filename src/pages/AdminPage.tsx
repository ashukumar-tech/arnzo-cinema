import { ChangeEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  CheckCircle2,
  Copy,
  Database,
  Download,
  ExternalLink,
  FileJson,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Rocket,
  Search,
  Settings,
  Ticket,
  Trash2,
  Upload,
} from 'lucide-react';
import { AdminGuard } from '../components/AdminGuard';
import { AdminMovieEditor, createBlankMovieGuide } from '../components/AdminMovieEditor';
import { SeoHead } from '../components/SeoHead';
import { MOCK_MOVIES } from '../data/mockMovies';
import { CLOUDFLARE_DEPLOY_HOOK_URL, getFirestoreDb } from '../lib/firebase';
import { MovieGuide, MovieStatus } from '../types/movie';

type AdminTab = 'list' | 'editor' | 'import-export';

const CINEMA_COLLECTION = 'cinema_movies';
const CINEMA_SETTINGS_DOC = 'cinema_deploy';

export function AdminPage() {
  return (
    <>
      <SeoHead
        title="Admin Dashboard — ARNZO Cinema"
        description="Editorial CMS for ARNZO Cinema."
        canonicalPath="/admin"
        noIndex
      />
      <AdminGuard>
        {({ user, onSignOut }) => (
          <AdminDashboardShell
            userEmail={user.email ?? ''}
            userUid={user.uid}
            onSignOut={onSignOut}
          />
        )}
      </AdminGuard>
    </>
  );
}

function AdminDashboardShell({
  userEmail,
  userUid,
  onSignOut,
}: {
  userEmail: string;
  userUid: string;
  onSignOut: () => Promise<void>;
}) {
  const [movies, setMovies] = useState<MovieGuide[]>([]);
  const [docIdBySlug, setDocIdBySlug] = useState<Record<string, string>>({});
  const [adminStatusWarning, setAdminStatusWarning] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('list');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | MovieStatus>('All');
  const [editingMovie, setEditingMovie] = useState<MovieGuide | null>(null);
  const [isNewMovie, setIsNewMovie] = useState(false);

  const [bulkJson, setBulkJson] = useState('');
  const [deployHookUrl, setDeployHookUrl] = useState(CLOUDFLARE_DEPLOY_HOOK_URL);
  const [showHookSettings, setShowHookSettings] = useState(false);
  const [deployStatus, setDeployStatus] = useState<'idle' | 'rebuilding' | 'success' | 'error'>(
    'idle'
  );

  const loadMovies = useCallback(async () => {
    const db = getFirestoreDb();
    if (!db) return;
    setLoading(true);
    setError(null);
    setAdminStatusWarning(null);
    try {
      const snap = await getDocs(collection(db, CINEMA_COLLECTION));
      const list: MovieGuide[] = [];
      const nextDocIds: Record<string, string> = {};
      snap.forEach((d) => {
        const data = d.data() as MovieGuide;
        if (data && data.slug && data.title) {
          list.push(data);
          nextDocIds[data.slug] = d.id;
        }
      });
      list.sort((a, b) => Date.parse(b.updatedAtIso || '') - Date.parse(a.updatedAtIso || ''));
      setMovies(list);
      setDocIdBySlug(nextDocIds);

      // Verify Firestore settings/admin doc matches current signed-in admin UID
      try {
        const adminSnap = await getDoc(doc(db, 'settings', 'admin'));
        if (!adminSnap.exists()) {
          setAdminStatusWarning(
            `Firestore admin doc missing: create settings/admin with adminUid = "${userUid}" in Firebase Console before deleting/saving.`
          );
        } else if (adminSnap.data()?.adminUid !== userUid) {
          setAdminStatusWarning(
            `Firestore settings/admin adminUid mismatch for current UID "${userUid}".`
          );
        }
      } catch {
        // Ignore read error if settings/admin is restricted
      }

      // Load optional deploy hook override from Firestore settings/cinema_deploy
      const settingsSnap = await getDoc(doc(db, 'settings', CINEMA_SETTINGS_DOC));
      if (settingsSnap.exists()) {
        const hook = settingsSnap.data()?.hookUrl;
        if (typeof hook === 'string' && hook.trim()) {
          setDeployHookUrl(hook.trim());
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load Firestore movies.');
    } finally {
      setLoading(false);
    }
  }, [userUid]);

  useEffect(() => {
    void loadMovies();
  }, [loadMovies]);

  const filteredMovies = useMemo(() => {
    const q = search.trim().toLowerCase();
    return movies.filter((m) => {
      if (statusFilter !== 'All' && m.status !== statusFilter) return false;
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        m.slug.toLowerCase().includes(q) ||
        m.genres.some((g) => g.toLowerCase().includes(q))
      );
    });
  }, [movies, search, statusFilter]);

  const triggerBackgroundDeploy = () => {
    const hook = deployHookUrl.trim();
    if (!hook) return;
    setDeployStatus('rebuilding');
    void fetch(hook, { method: 'POST' })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        setDeployStatus('success');
      })
      .catch(() => {
        setDeployStatus('error');
      });
  };

  const handleSaveMovie = async (movie: MovieGuide) => {
    const db = getFirestoreDb();
    if (!db) throw new Error('Firestore is not initialized.');
    setSaving(true);
    setNotice(null);
    try {
      await setDoc(doc(db, CINEMA_COLLECTION, movie.slug), movie);
      await loadMovies();
      setActiveTab('list');
      setEditingMovie(null);
      triggerBackgroundDeploy();
      setNotice(`Saved "${movie.title}" (${movie.slug}) to Firestore.`);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMovie = async (movie: MovieGuide) => {
    const db = getFirestoreDb();
    if (!db) return;
    if (!window.confirm(`Delete "${movie.title}" (${movie.slug}) from Firestore?`)) {
      return;
    }
    setError(null);
    try {
      const targetDocId = docIdBySlug[movie.slug] || movie.slug;
      await deleteDoc(doc(db, CINEMA_COLLECTION, targetDocId));
      setMovies((prev) => prev.filter((m) => m.slug !== movie.slug));
      setDocIdBySlug((prev) => {
        const next = { ...prev };
        delete next[movie.slug];
        return next;
      });
      triggerBackgroundDeploy();
      setNotice(`Deleted "${movie.title}" from Firestore.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleDuplicateMovie = (movie: MovieGuide) => {
    const copy = structuredClone(movie);
    copy.slug = `${movie.slug}-copy`;
    copy.id = copy.slug;
    copy.title = `${movie.title} (Copy)`;
    copy.heroSlot = undefined;
    setEditingMovie(copy);
    setIsNewMovie(true);
    setActiveTab('editor');
  };

  const handleSeedMockMovies = async () => {
    const db = getFirestoreDb();
    if (!db) return;
    setSaving(true);
    setError(null);
    try {
      const batch = writeBatch(db);
      for (const movie of MOCK_MOVIES) {
        batch.set(doc(db, CINEMA_COLLECTION, movie.slug), movie);
      }
      await batch.commit();
      await loadMovies();
      setNotice(`Seeded ${MOCK_MOVIES.length} verified movie guides into Firestore.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Seed batch failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleBulkImport = async () => {
    const db = getFirestoreDb();
    if (!db) return;
    setError(null);
    setNotice(null);
    try {
      const parsed = JSON.parse(bulkJson);
      if (!Array.isArray(parsed)) {
        throw new Error('JSON must be an array of MovieGuide objects.');
      }
      const batch = writeBatch(db);
      let count = 0;
      for (const item of parsed) {
        if (!item || typeof item !== 'object' || !item.slug || !item.title) {
          throw new Error('Every item must include at least "slug" and "title".');
        }
        batch.set(doc(db, CINEMA_COLLECTION, String(item.slug)), {
          ...item,
          id: String(item.slug),
          updatedAtIso: item.updatedAtIso || new Date().toISOString(),
        });
        count += 1;
      }
      await batch.commit();
      await loadMovies();
      setNotice(`Batch upserted ${count} movie guides into Firestore.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bulk import failed.');
    }
  };

  const handleBulkFileUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setBulkJson(text);
  };

  const handleExportJson = () => {
    const data = JSON.stringify(movies, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `arnzo-movies-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveDeployHook = async () => {
    const db = getFirestoreDb();
    if (!db) return;
    await setDoc(doc(db, 'settings', CINEMA_SETTINGS_DOC), { hookUrl: deployHookUrl.trim() });
    setShowHookSettings(false);
    setNotice('Saved Cloudflare Deploy Hook URL to Firestore settings/cinema_deploy.');
  };

  const handleTriggerDeploy = async () => {
    if (!deployHookUrl.trim()) {
      setShowHookSettings(true);
      setError('Set your Cloudflare Deploy Hook URL first.');
      return;
    }
    setDeployStatus('rebuilding');
    setError(null);
    try {
      const res = await fetch(deployHookUrl.trim(), { method: 'POST' });
      if (!res.ok) {
        throw new Error(`Deploy hook returned HTTP ${res.status}`);
      }
      setDeployStatus('success');
      setNotice('Rebuilding static pages on Cloudflare Pages (~60 seconds)...');
    } catch (err) {
      setDeployStatus('error');
      setError(err instanceof Error ? err.message : 'Failed to trigger Cloudflare rebuild.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      {/* Admin Top Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white shadow-xs">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link to="/" className="inline-flex items-center gap-2 font-poster text-lg font-extrabold">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#DC2626] text-white">
                <Ticket className="w-4 h-4" />
              </span>
              <span>
                ARNZO CINEMA <span className="text-[#DC2626]">ADMIN</span>
              </span>
            </Link>
            <span className="hidden sm:inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
              {userEmail}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowHookSettings((s) => !s)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              title="Configure Cloudflare Deploy Hook URL"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={deployStatus === 'rebuilding'}
              onClick={handleTriggerDeploy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              <Rocket className="w-3.5 h-3.5" />
              <span>
                {deployStatus === 'rebuilding'
                  ? 'Rebuilding static pages...'
                  : 'Publish Changes (Trigger Cloudflare Rebuild)'}
              </span>
            </button>
            <Link
              to="/"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>View Site</span>
            </Link>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {showHookSettings && (
          <div className="border-t border-slate-200 bg-slate-50 px-4 py-3">
            <div className="mx-auto max-w-[1320px] flex flex-wrap items-center gap-2">
              <input
                type="url"
                value={deployHookUrl}
                onChange={(e) => setDeployHookUrl(e.target.value)}
                placeholder="https://api.cloudflare.com/client/v4/pages/webhooks/deploy_hooks/..."
                className="flex-1 min-w-[260px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono"
              />
              <button
                type="button"
                onClick={handleSaveDeployHook}
                className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white"
              >
                Save Deploy Hook
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 py-6 space-y-5">
        {adminStatusWarning && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
            {adminStatusWarning}
          </div>
        )}
        {/* Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('list')}
              className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors ${
                activeTab === 'list'
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-700'
              }`}
            >
              Movies ({movies.length})
            </button>
            {editingMovie && (
              <button
                type="button"
                onClick={() => setActiveTab('editor')}
                className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors ${
                  activeTab === 'editor'
                    ? 'bg-slate-900 text-white'
                    : 'bg-white border border-slate-200 text-slate-700'
                }`}
              >
                {isNewMovie ? 'New Guide' : `Editing: ${editingMovie.title}`}
              </button>
            )}
            <button
              type="button"
              onClick={() => setActiveTab('import-export')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors ${
                activeTab === 'import-export'
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-700'
              }`}
            >
              <FileJson className="w-3.5 h-3.5" />
              <span>Bulk JSON Import / Export</span>
            </button>
          </div>

          {activeTab === 'list' && (
            <div className="flex flex-wrap items-center gap-2">
              {movies.length === 0 && !loading && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSeedMockMovies}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
                >
                  <Database className="w-3.5 h-3.5 text-[#DC2626]" />
                  <span>Seed Initial 10 Movies</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setEditingMovie(createBlankMovieGuide());
                  setIsNewMovie(true);
                  setActiveTab('editor');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#DC2626] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#B91C1C]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Movie Guide</span>
              </button>
            </div>
          )}
        </div>

        {notice && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{notice}</span>
          </div>
        )}
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        {/* List View */}
        {activeTab === 'list' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by title, slug, or genre..."
                  className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'All' | MovieStatus)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="All">All Statuses</option>
                <option value="Streaming Now">Streaming Now</option>
                <option value="In Theaters">In Theaters</option>
                <option value="Coming Soon">Coming Soon</option>
              </select>
              <button
                type="button"
                onClick={loadMovies}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Refresh</span>
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-bold">Title / Slug</th>
                    <th className="px-4 py-3 font-bold">Status</th>
                    <th className="px-4 py-3 font-bold">Language &amp; OTT</th>
                    <th className="px-4 py-3 font-bold">Updated</th>
                    <th className="px-4 py-3 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                        Loading Firestore movies...
                      </td>
                    </tr>
                  ) : filteredMovies.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                        No movies found in Firestore. Click &ldquo;Seed Initial 10 Movies&rdquo; or
                        &ldquo;New Movie Guide&rdquo; to begin.
                      </td>
                    </tr>
                  ) : (
                    filteredMovies.map((movie) => (
                      <tr key={movie.slug} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                          <div className="font-bold text-slate-900 text-sm">{movie.title}</div>
                          <div className="font-mono text-[11px] text-slate-500">
                            /movie/{movie.slug}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-700">
                            {movie.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          <div className="font-semibold text-slate-800">{movie.primaryLanguage}</div>
                          <div>{movie.availability.primaryLabel}</div>
                        </td>
                        <td className="px-4 py-3 font-mono text-[11px] text-slate-500">
                          {movie.updatedAtIso}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingMovie(movie);
                                setIsNewMovie(false);
                                setActiveTab('editor');
                              }}
                              className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1 font-bold text-slate-700 hover:border-slate-400"
                            >
                              <Pencil className="w-3 h-3" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDuplicateMovie(movie)}
                              className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1 font-bold text-slate-700 hover:border-slate-400"
                              title="Duplicate"
                            >
                              <Copy className="w-3 h-3" />
                            </button>
                            <Link
                              to={`/movie/${movie.slug}`}
                              target="_blank"
                              className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1 font-bold text-slate-700 hover:border-slate-400"
                              title="Preview Live"
                            >
                              <ExternalLink className="w-3 h-3" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleDeleteMovie(movie)}
                              className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1 font-bold text-slate-500 hover:border-red-300 hover:text-[#DC2626]"
                              title="Delete"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Editor Tab */}
        {activeTab === 'editor' && editingMovie && (
          <AdminMovieEditor
            initialMovie={editingMovie}
            isNew={isNewMovie}
            saving={saving}
            onSave={handleSaveMovie}
            onCancel={() => {
              setActiveTab('list');
              setEditingMovie(null);
            }}
          />
        )}

        {/* Bulk JSON Import / Export Tab */}
        {activeTab === 'import-export' && (
          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Bulk JSON Import &amp; Backup Export
                </h2>
                <p className="text-xs text-slate-500">
                  Paste or upload a JSON array of <code>MovieGuide</code> objects to batch-upsert
                  into Firestore.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Load .json File</span>
                  <input
                    type="file"
                    accept="application/json,.json"
                    onChange={handleBulkFileUpload}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export All ({movies.length})</span>
                </button>
              </div>
            </div>

            <textarea
              rows={14}
              value={bulkJson}
              onChange={(e) => setBulkJson(e.target.value)}
              placeholder='[ { "slug": "example-movie", "title": "Example Movie", ... } ]'
              className="w-full rounded-lg border border-slate-300 p-3 font-mono text-xs"
            />

            <div className="flex justify-end">
              <button
                type="button"
                disabled={!bulkJson.trim()}
                onClick={handleBulkImport}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#DC2626] px-4 py-2 text-xs font-bold text-white hover:bg-[#B91C1C] disabled:opacity-50"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Batch Upsert to Firestore</span>
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
