import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { getAllMovies } from '../data/movieRepository';
import {
  getFirebaseAuth,
  getFirestoreDb,
  googleAuthProvider,
  isFirebaseConfigured,
} from '../lib/firebase';
import { LanguageFilter, MovieGuide } from '../types/movie';

const SEARCH_HISTORY_STORAGE_KEY = 'arnzo_cinema_search_history_v1';
const MAX_SEARCH_HISTORY_ITEMS = 6;

interface SiteContextValue {
  movies: MovieGuide[];
  moviesLoading: boolean;
  language: LanguageFilter;
  setLanguage: (language: LanguageFilter) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  searchHistory: string[];
  addSearchHistory: (query: string) => void;
  removeSearchHistoryItem: (query: string) => void;
  clearSearchHistory: () => void;
  currentUser: User | null;
  authPromptReason: string | null;
  authError: string | null;
  authBusy: boolean;
  openAuthPrompt: (reason: string) => void;
  closeAuthPrompt: () => void;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  watchlistSlugs: string[];
  toggleWatchlist: (slug: string) => Promise<void>;
  isInWatchlist: (slug: string) => boolean;
}

const SiteContext = createContext<SiteContextValue | undefined>(undefined);

function readStoredSearchHistory(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SEARCH_HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
      .slice(0, MAX_SEARCH_HISTORY_ITEMS);
  } catch {
    return [];
  }
}

function writeStoredSearchHistory(history: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    if (history.length === 0) {
      window.localStorage.removeItem(SEARCH_HISTORY_STORAGE_KEY);
    } else {
      window.localStorage.setItem(SEARCH_HISTORY_STORAGE_KEY, JSON.stringify(history));
    }
  } catch {
    // Ignore storage quota or restricted-iframe errors
  }
}

export function SiteProvider({ children }: { children: ReactNode }) {
  const [movies, setMovies] = useState<MovieGuide[]>(() => getAllMovies());
  const [moviesLoading, setMoviesLoading] = useState<boolean>(() => isFirebaseConfigured());
  const [language, setLanguage] = useState<LanguageFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [historyHydrated, setHistoryHydrated] = useState(false);

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authPromptReason, setAuthPromptReason] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [watchlistSlugs, setWatchlistSlugs] = useState<string[]>([]);

  useEffect(() => {
    setSearchHistory(readStoredSearchHistory());
    setHistoryHydrated(true);
  }, []);

  useEffect(() => {
    if (!historyHydrated) return;
    writeStoredSearchHistory(searchHistory);
  }, [historyHydrated, searchHistory]);

  // Live-sync public cinema_movies catalog from Firestore
  useEffect(() => {
    const db = getFirestoreDb();
    if (!db) return;

    const unsubscribe = onSnapshot(
      collection(db, 'cinema_movies'),
      (snap) => {
        const liveList: MovieGuide[] = [];
        snap.forEach((d) => {
          const data = d.data() as MovieGuide;
          if (data && data.slug && data.title && data.availability?.primaryPlatformId) {
            liveList.push(data);
          }
        });
        liveList.sort(
          (a, b) => Date.parse(b.updatedAtIso || '') - Date.parse(a.updatedAtIso || '')
        );
        setMovies(liveList);
        setMoviesLoading(false);
      },
      () => {
        setMoviesLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Subscribe to Firebase Auth state
  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) return;

    getRedirectResult(auth).catch((err) => {
      if (err instanceof Error) {
        setAuthError(err.message);
      }
    });

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      if (user) {
        setAuthPromptReason(null);
        setAuthError(null);
      }
    });
    return () => unsubscribe();
  }, []);

  // Subscribe to authenticated user's Firestore cinema_watchlist
  useEffect(() => {
    const db = getFirestoreDb();
    if (!db || !currentUser) {
      setWatchlistSlugs([]);
      return;
    }

    const colRef = collection(db, 'users', currentUser.uid, 'cinema_watchlist');
    const unsubscribe = onSnapshot(
      colRef,
      (snap) => {
        const slugs: string[] = [];
        snap.forEach((d) => slugs.push(d.id));
        setWatchlistSlugs(slugs);
      },
      () => setWatchlistSlugs([])
    );

    return () => unsubscribe();
  }, [currentUser]);

  const addSearchHistory = useCallback((query: string) => {
    const normalized = query.trim();
    if (normalized.length < 2) return;

    setSearchHistory((prev) => {
      const deduped = prev.filter(
        (existing) => existing.toLowerCase() !== normalized.toLowerCase()
      );
      return [normalized, ...deduped].slice(0, MAX_SEARCH_HISTORY_ITEMS);
    });
  }, []);

  const removeSearchHistoryItem = useCallback((query: string) => {
    setSearchHistory((prev) =>
      prev.filter((existing) => existing.toLowerCase() !== query.toLowerCase())
    );
  }, []);

  const clearSearchHistory = useCallback(() => {
    setSearchHistory([]);
  }, []);

  const openAuthPrompt = useCallback((reason: string) => {
    setAuthError(null);
    setAuthPromptReason(reason);
  }, []);

  const closeAuthPrompt = useCallback(() => {
    setAuthError(null);
    setAuthPromptReason(null);
  }, []);

  const signInWithGoogle = useCallback(async () => {
    if (!isFirebaseConfigured()) {
      setAuthError('Firebase is not configured in this environment.');
      return;
    }
    const auth = getFirebaseAuth();
    if (!auth) return;

    setAuthBusy(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleAuthProvider);
      setAuthPromptReason(null);
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment'
      ) {
        await signInWithRedirect(auth, googleAuthProvider);
        return;
      }
      setAuthError(err instanceof Error ? err.message : 'Google Sign-In failed.');
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    const auth = getFirebaseAuth();
    if (auth) {
      await signOut(auth);
    }
  }, []);

  const toggleWatchlist = useCallback(
    async (slug: string) => {
      if (!currentUser) {
        openAuthPrompt('Sign in with Google to save guides to your personal Watchlist.');
        return;
      }
      const db = getFirestoreDb();
      if (!db) return;

      const docRef = doc(db, 'users', currentUser.uid, 'cinema_watchlist', slug);
      if (watchlistSlugs.includes(slug)) {
        await deleteDoc(docRef);
      } else {
        await setDoc(docRef, {
          slug,
          savedAt: serverTimestamp(),
        });
      }
    },
    [currentUser, openAuthPrompt, watchlistSlugs]
  );

  const isInWatchlist = useCallback(
    (slug: string) => watchlistSlugs.includes(slug),
    [watchlistSlugs]
  );

  return (
    <SiteContext.Provider
      value={{
        movies,
        moviesLoading,
        language,
        setLanguage,
        searchQuery,
        setSearchQuery,
        searchHistory,
        addSearchHistory,
        removeSearchHistoryItem,
        clearSearchHistory,
        currentUser,
        authPromptReason,
        authError,
        authBusy,
        openAuthPrompt,
        closeAuthPrompt,
        signInWithGoogle,
        signOutUser,
        watchlistSlugs,
        toggleWatchlist,
        isInWatchlist,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) {
    throw new Error('useSite must be used inside SiteProvider');
  }
  return ctx;
}
