import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import { LanguageFilter } from '../types/movie';

const SEARCH_HISTORY_STORAGE_KEY = 'arnzo_cinema_search_history_v1';
const MAX_SEARCH_HISTORY_ITEMS = 6;

interface SiteContextValue {
  language: LanguageFilter;
  setLanguage: (language: LanguageFilter) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  searchHistory: string[];
  addSearchHistory: (query: string) => void;
  removeSearchHistoryItem: (query: string) => void;
  clearSearchHistory: () => void;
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
  const [language, setLanguage] = useState<LanguageFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [historyHydrated, setHistoryHydrated] = useState(false);

  useEffect(() => {
    setSearchHistory(readStoredSearchHistory());
    setHistoryHydrated(true);
  }, []);

  useEffect(() => {
    if (!historyHydrated) return;
    writeStoredSearchHistory(searchHistory);
  }, [historyHydrated, searchHistory]);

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

  return (
    <SiteContext.Provider
      value={{
        language,
        setLanguage,
        searchQuery,
        setSearchQuery,
        searchHistory,
        addSearchHistory,
        removeSearchHistoryItem,
        clearSearchHistory,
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
