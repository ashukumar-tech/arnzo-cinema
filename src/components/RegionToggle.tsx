import { Languages } from 'lucide-react';
import { LanguageFilter } from '../types/movie';

interface LanguageToggleProps {
  language: LanguageFilter;
  onChange: (language: LanguageFilter) => void;
}

const LANGUAGES: LanguageFilter[] = [
  'All',
  'Hindi',
  'Bhojpuri',
  'Tamil',
  'Telugu',
  'Malayalam',
];

export function LanguageToggle({ language, onChange }: LanguageToggleProps) {
  return (
    <div className="inline-flex items-center gap-1 sm:gap-1.5 rounded-full border border-amber-200/80 bg-amber-50/70 px-2 sm:px-2.5 py-1 shrink-0">
      <Languages className="w-3.5 h-3.5 text-[#EA580C] shrink-0" aria-hidden="true" />
      <label htmlFor="arnzo-language-select" className="sr-only">
        Filter by Indian language
      </label>
      <select
        id="arnzo-language-select"
        value={language}
        onChange={(e) => onChange(e.target.value as LanguageFilter)}
        aria-label="Filter movies by language"
        className="bg-transparent text-[11px] sm:text-xs font-bold text-slate-900 focus:outline-none cursor-pointer pr-0.5 sm:pr-1 max-w-[92px] sm:max-w-none"
      >
        {LANGUAGES.map((lang) => (
          <option key={lang} value={lang}>
            {lang === 'All' ? 'All Languages' : lang}
          </option>
        ))}
      </select>
    </div>
  );
}
