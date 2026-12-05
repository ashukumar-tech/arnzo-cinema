import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  ChevronDown,
  Clock,
  Compass,
  History,
  LogIn,
  LogOut,
  Menu,
  Search,
  Shield,
  Tag,
  Ticket,
  TrendingUp,
  User,
  X,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { getPopularSearchSuggestions } from '../data/movieRepository';
import { isAuthorizedAdmin } from '../lib/firebase';
import { LanguageToggle } from './RegionToggle';

const NAV_LINKS = [
  { label: 'Cinema', to: '/' },
  { label: 'OTT Releases', to: '/ott-releases' },
  { label: 'Ending Explained', to: '/ending-explained' },
  { label: 'Box Office', to: '/box-office' },
  { label: 'Coming Soon', to: '/coming-soon' },
] as const;

export function Navbar() {
  const {
    movies,
    language,
    setLanguage,
    searchQuery,
    setSearchQuery,
    searchHistory,
    addSearchHistory,
    removeSearchHistoryItem,
    clearSearchHistory,
    currentUser,
    openAuthPrompt,
    signOutUser,
  } = useSite();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [desktopDropdownOpen, setDesktopDropdownOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const desktopSearchRef = useRef<HTMLDivElement | null>(null);
  const desktopInputRef = useRef<HTMLInputElement | null>(null);
  const mobileInputRef = useRef<HTMLInputElement | null>(null);
  const accountMenuRef = useRef<HTMLDivElement | null>(null);

  const { trendingSearches, popularGenres, categoryShortcuts } = useMemo(
    () => getPopularSearchSuggestions(movies),
    [movies]
  );

  // Debounce saving typed queries so partial keystrokes do not clutter history
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) return;

    const timer = window.setTimeout(() => {
      addSearchHistory(trimmed);
    }, 900);

    return () => window.clearTimeout(timer);
  }, [searchQuery, addSearchHistory]);

  // Close desktop search dropdown on outside click or Escape
  useEffect(() => {
    if (!desktopDropdownOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        desktopSearchRef.current &&
        !desktopSearchRef.current.contains(event.target as Node)
      ) {
        setDesktopDropdownOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDesktopDropdownOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [desktopDropdownOpen]);

  // Global '/' keyboard shortcut to focus desktop search, and close account menu on outside click/Escape
  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === '/' &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        !(document.activeElement as HTMLElement | null)?.isContentEditable
      ) {
        if (desktopInputRef.current && window.innerWidth >= 768) {
          event.preventDefault();
          desktopInputRef.current.focus();
          setDesktopDropdownOpen(true);
        }
      } else if (event.key === 'Escape') {
        setAccountMenuOpen(false);
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target as Node)) {
        setAccountMenuOpen(false);
      }
    };

    document.addEventListener('keydown', handleGlobalKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleGlobalKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, []);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchingHistory = useMemo(() => {
    if (!normalizedQuery) return searchHistory;
    return searchHistory.filter((item) => item.toLowerCase().includes(normalizedQuery));
  }, [searchHistory, normalizedQuery]);

  const matchingTrending = useMemo(() => {
    if (!normalizedQuery) return trendingSearches;
    return trendingSearches.filter(
      (item) =>
        item.query.toLowerCase().includes(normalizedQuery) ||
        item.subtitle.toLowerCase().includes(normalizedQuery)
    );
  }, [trendingSearches, normalizedQuery]);

  const matchingGenres = useMemo(() => {
    if (!normalizedQuery) return popularGenres;
    return popularGenres.filter((item) =>
      item.genre.toLowerCase().includes(normalizedQuery)
    );
  }, [popularGenres, normalizedQuery]);

  const matchingCategories = useMemo(() => {
    if (!normalizedQuery) return categoryShortcuts;
    return categoryShortcuts.filter((item) =>
      item.label.toLowerCase().includes(normalizedQuery)
    );
  }, [categoryShortcuts, normalizedQuery]);

  const hasDesktopSuggestions =
    matchingHistory.length > 0 ||
    matchingTrending.length > 0 ||
    matchingGenres.length > 0 ||
    matchingCategories.length > 0;

  const handleLinkClick = () => {
    setSearchQuery('');
    setMobileMenuOpen(false);
    setMobileSearchOpen(false);
    setDesktopDropdownOpen(false);
  };

  const handleSearchInput = (value: string) => {
    setSearchQuery(value);
    if (value.trim() && location.pathname !== '/') {
      navigate('/');
    }
  };

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    addSearchHistory(trimmed);
    setDesktopDropdownOpen(false);
    mobileInputRef.current?.blur();
    if (location.pathname !== '/') {
      navigate('/');
    }
  };

  const handleSelectQuery = (query: string) => {
    setSearchQuery(query);
    addSearchHistory(query);
    setDesktopDropdownOpen(false);
    setMobileSearchOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-amber-200/70 bg-white/95 backdrop-blur-xs shadow-xs">
      <div className="h-1 w-full bg-gradient-to-r from-[#EA580C] via-[#F59E0B] to-[#1E1B4B]" />
      <div className="mx-auto max-w-[1320px] px-3 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-2 sm:gap-4 xl:gap-8">
          {/* Brand Logo Link */}
          <Link
            to="/"
            onClick={handleLinkClick}
            className="inline-flex items-center gap-2 sm:gap-2.5 whitespace-nowrap shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EA580C]"
          >
            <span className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg bg-[#EA580C] text-white shadow-xs">
              <Ticket className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
            </span>
            <span className="font-poster text-lg sm:text-2xl font-extrabold tracking-tight text-[#1E1B4B]">
              ARNZO <span className="text-[#EA580C]">CINEMA</span>
            </span>
          </Link>

          {/* Primary Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-4 xl:gap-6 text-sm font-semibold"
          >
            {NAV_LINKS.map((item) => {
              const isActive = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={handleLinkClick}
                  aria-current={isActive ? 'page' : undefined}
                  className={`whitespace-nowrap shrink-0 py-5 -my-5 border-b-2 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] ${
                    isActive
                      ? 'border-[#DC2626] text-slate-900'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Instant Search Bar & US/UK Region Toggle */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div ref={desktopSearchRef} className="relative hidden md:block w-48 xl:w-60">
              <form onSubmit={handleSearchSubmit} role="search">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500"
                  aria-hidden="true"
                />
                <input
                  ref={desktopInputRef}
                  type="search"
                  value={searchQuery}
                  onFocus={() => setDesktopDropdownOpen(true)}
                  onClick={() => setDesktopDropdownOpen(true)}
                  onChange={(e) => {
                    handleSearchInput(e.target.value);
                    setDesktopDropdownOpen(true);
                  }}
                  placeholder="Search movies, genres..."
                  aria-label="Search movies by title or genre"
                  aria-expanded={desktopDropdownOpen && hasDesktopSuggestions}
                  aria-controls="desktop-search-dropdown"
                  className="w-full rounded-full border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-500 focus:border-slate-400 focus:bg-white focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setDesktopDropdownOpen(true);
                    }}
                    aria-label="Clear search"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-7 w-7 items-center justify-center rounded-full text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </form>

              {/* Desktop Search Discovery Dropdown: Recent, Trending, Genres & Categories */}
              {desktopDropdownOpen && hasDesktopSuggestions && (
                <div
                  id="desktop-search-dropdown"
                  role="region"
                  aria-label="Search suggestions and trending keywords"
                  className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white shadow-lg py-2.5 z-50 space-y-2.5"
                >
                  {matchingHistory.length > 0 && (
                    <div>
                      <div className="flex items-center justify-between px-3.5 pb-1">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          <History className="w-3.5 h-3.5 text-[#DC2626]" aria-hidden="true" />
                          <span>Recent Searches</span>
                        </span>
                        <button
                          type="button"
                          onClick={clearSearchHistory}
                          className="text-[11px] font-semibold text-slate-500 hover:text-[#DC2626] transition-colors focus-visible:outline-none focus-visible:underline"
                        >
                          Clear all
                        </button>
                      </div>

                      <ul className="divide-y divide-slate-50">
                        {matchingHistory.map((item) => (
                          <li key={item} className="flex items-center justify-between gap-1 px-2 py-0.5">
                            <button
                              type="button"
                              onClick={() => handleSelectQuery(item)}
                              className="flex flex-1 items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
                            >
                              <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                              <span className="truncate">{item}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => removeSearchHistoryItem(item)}
                              aria-label={`Remove "${item}" from search history`}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
                            >
                              <X className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {matchingTrending.length > 0 && (
                    <div className={matchingHistory.length > 0 ? 'pt-2 border-t border-slate-100' : ''}>
                      <p className="px-3.5 pb-1 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        <TrendingUp className="w-3.5 h-3.5 text-[#DC2626]" aria-hidden="true" />
                        <span>Trending Searches</span>
                      </p>
                      <ul>
                        {matchingTrending.map((item) => (
                          <li key={item.id} className="px-2 py-0.5">
                            <button
                              type="button"
                              onClick={() => handleSelectQuery(item.query)}
                              className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-xs hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
                            >
                              <span className="font-semibold text-slate-800 truncate">
                                {item.query}
                              </span>
                              <span className="font-mono-tabular text-[11px] font-medium text-slate-500 shrink-0">
                                {item.subtitle}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {matchingGenres.length > 0 && (
                    <div className="pt-2 border-t border-slate-100 px-3.5">
                      <p className="pb-1.5 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        <Tag className="w-3.5 h-3.5 text-[#DC2626]" aria-hidden="true" />
                        <span>Popular Genres</span>
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {matchingGenres.map((item) => (
                          <button
                            key={item.genre}
                            type="button"
                            onClick={() => handleSelectQuery(item.genre)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#DC2626] hover:bg-red-50/60 hover:text-[#DC2626] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
                          >
                            <span>{item.genre}</span>
                            <span className="font-mono-tabular text-[10px] text-slate-500">
                              {item.count}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {matchingCategories.length > 0 && (
                    <div className="pt-2 border-t border-slate-100 px-3.5">
                      <p className="pb-1.5 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        <Compass className="w-3.5 h-3.5 text-[#DC2626]" aria-hidden="true" />
                        <span>Browse Categories</span>
                      </p>
                      <div className="grid grid-cols-2 gap-1.5">
                        {matchingCategories.map((cat) => (
                          <Link
                            key={cat.to}
                            to={cat.to}
                            onClick={handleLinkClick}
                            className="inline-flex items-center justify-between gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-slate-300 hover:text-[#DC2626] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
                          >
                            <span className="truncate">{cat.label}</span>
                            <ArrowUpRight className="w-3 h-3 shrink-0 text-slate-400" aria-hidden="true" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <LanguageToggle language={language} onChange={setLanguage} />

            {/* Compact Account / Sign In Control */}
            <div ref={accountMenuRef} className="relative hidden sm:block">
              {currentUser ? (
                <>
                  <button
                    type="button"
                    onClick={() => setAccountMenuOpen((prev) => !prev)}
                    aria-expanded={accountMenuOpen}
                    aria-label="Account menu"
                    className="inline-flex h-10 items-center gap-2 rounded-full border border-slate-200 bg-slate-50 pl-1.5 pr-2.5 text-xs font-semibold text-slate-800 hover:border-slate-300 hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
                  >
                    {currentUser.photoURL ? (
                      <img
                        src={currentUser.photoURL}
                        alt=""
                        width={26}
                        height={26}
                        className="h-[26px] w-[26px] rounded-full object-cover"
                      />
                    ) : (
                      <span className="inline-flex h-[26px] w-[26px] items-center justify-center rounded-full bg-slate-900 text-[11px] font-bold text-white">
                        {(currentUser.displayName || currentUser.email || 'U')[0].toUpperCase()}
                      </span>
                    )}
                    <span className="max-w-[84px] truncate">
                      {(currentUser.displayName || 'Account').split(' ')[0]}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                  </button>

                  {accountMenuOpen && (
                    <div className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl z-50">
                      <div className="px-2.5 py-2 border-b border-slate-100">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {currentUser.displayName || 'Signed in'}
                        </p>
                        {currentUser.email && (
                          <p className="text-[11px] text-slate-500 truncate">{currentUser.email}</p>
                        )}
                      </div>
                      {isAuthorizedAdmin(currentUser.uid) && (
                        <Link
                          to="/admin"
                          onClick={() => setAccountMenuOpen(false)}
                          className="mt-1 flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Shield className="w-3.5 h-3.5 text-[#DC2626]" aria-hidden="true" />
                          Admin Console
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          void signOutUser();
                        }}
                        className="mt-1 flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-[#DC2626]"
                      >
                        <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                        Sign out
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => openAuthPrompt('Sign in with Google to vote on guides and sync your watchlist.')}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-800 hover:border-slate-300 hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
                >
                  <LogIn className="w-3.5 h-3.5 text-[#DC2626]" aria-hidden="true" />
                  <span>Sign in</span>
                </button>
              )}
            </div>

            {/* Accessible Mobile Search Toggle */}
            <button
              type="button"
              onClick={() => {
                setMobileSearchOpen((prev) => !prev);
                setMobileMenuOpen(false);
              }}
              aria-expanded={mobileSearchOpen}
              aria-label="Toggle movie search"
              className={`md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EA580C] ${
                mobileSearchOpen || searchQuery
                  ? 'border-[#EA580C] bg-orange-50 text-[#EA580C]'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {mobileSearchOpen ? (
                <X className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Search className="w-4 h-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen((prev) => !prev);
                setMobileSearchOpen(false);
              }}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
              className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EA580C]"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Menu className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Dedicated Mobile Search Drawer: Input, Recent Searches, Trending & Categories */}
        {mobileSearchOpen && (
          <div className="md:hidden border-t border-slate-200 py-3 bg-white space-y-3 max-h-[75vh] overflow-y-auto">
            <form onSubmit={handleSearchSubmit} role="search" className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500"
                aria-hidden="true"
              />
              <input
                ref={mobileInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => handleSearchInput(e.target.value)}
                placeholder="Search movies, genres, directors..."
                aria-label="Search movies by title, genre, or director"
                autoFocus
                className="w-full rounded-full border border-slate-300 bg-slate-50 py-2 pl-9 pr-10 text-sm text-slate-900 placeholder:text-slate-500 focus:border-slate-500 focus:bg-white focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear mobile search"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-200/70 hover:text-slate-900"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </form>

            {matchingHistory.length > 0 && (
              <div aria-label="Recent movie searches" className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <History className="w-3 h-3 text-[#DC2626]" aria-hidden="true" />
                    <span>Recent Searches</span>
                  </span>
                  <button
                    type="button"
                    onClick={clearSearchHistory}
                    className="text-[11px] font-semibold text-slate-500 hover:text-[#DC2626]"
                  >
                    Clear
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {matchingHistory.map((item) => (
                    <div
                      key={item}
                      className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700"
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectQuery(item)}
                        className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1.5 hover:text-[#DC2626] transition-colors"
                      >
                        <Clock className="w-3 h-3 text-slate-400 shrink-0" aria-hidden="true" />
                        <span>{item}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeSearchHistoryItem(item)}
                        aria-label={`Remove "${item}" from search history`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:text-slate-800"
                      >
                        <X className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {matchingTrending.length > 0 && (
              <div className="space-y-1.5">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <TrendingUp className="w-3 h-3 text-[#DC2626]" aria-hidden="true" />
                  <span>Trending Searches</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {matchingTrending.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectQuery(item.query)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-[#DC2626] hover:text-[#DC2626]"
                    >
                      <span>{item.query}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {matchingGenres.length > 0 && (
              <div className="space-y-1.5">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <Tag className="w-3 h-3 text-[#DC2626]" aria-hidden="true" />
                  <span>Popular Genres</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {matchingGenres.map((item) => (
                    <button
                      key={item.genre}
                      type="button"
                      onClick={() => handleSelectQuery(item.genre)}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#DC2626] hover:text-[#DC2626]"
                    >
                      <span>{item.genre}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {matchingCategories.length > 0 && (
              <div className="space-y-1.5">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <Compass className="w-3 h-3 text-[#DC2626]" aria-hidden="true" />
                  <span>Browse Categories</span>
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {matchingCategories.map((cat) => (
                    <Link
                      key={cat.to}
                      to={cat.to}
                      onClick={handleLinkClick}
                      className="inline-flex items-center justify-between gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 hover:text-[#DC2626]"
                    >
                      <span className="truncate">{cat.label}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 py-3 bg-white">
            <nav aria-label="Mobile navigation" className="grid grid-cols-2 gap-2">
              {NAV_LINKS.map((item) => {
                const isActive = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={handleLinkClick}
                    aria-current={isActive ? 'page' : undefined}
                    className={`rounded-lg border px-3.5 py-2.5 min-h-[44px] inline-flex items-center justify-center text-xs font-semibold whitespace-nowrap ${
                      isActive
                        ? 'border-[#EA580C] bg-[#EA580C] text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:text-slate-900'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              {currentUser ? (
                <>
                  <div className="flex items-center gap-2 min-w-0">
                    <User className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                    <span className="text-xs font-semibold text-slate-800 truncate">
                      {currentUser.displayName || currentUser.email}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {isAuthorizedAdmin(currentUser.uid) && (
                      <Link
                        to="/admin"
                        onClick={handleLinkClick}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700"
                      >
                        <Shield className="w-3.5 h-3.5 text-[#DC2626]" aria-hidden="true" />
                        Admin
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        void signOutUser();
                      }}
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:text-[#DC2626]"
                    >
                      <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                      Sign out
                    </button>
                  </div>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuthPrompt('Sign in with Google to vote on guides and sync your watchlist.');
                  }}
                  className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 text-xs font-bold text-slate-800 hover:bg-slate-100"
                >
                  <LogIn className="w-3.5 h-3.5 text-[#DC2626]" aria-hidden="true" />
                  Sign in with Google
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
