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
    <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 shrink-0">
      <Languages className="w-3.5 h-3.5 text-[#DC2626] shrink-0" aria-hidden="true" />
      <label htmlFor="arnzo-language-select" className="sr-only">
        Filter by Indian language
      </label>
      <select
        id="arnzo-language-select"
        value={language}
        onChange={(e) => onChange(e.target.value as LanguageFilter)}
        aria-label="Filter movies by language"
        className="bg-transparent text-xs font-bold text-slate-900 focus:outline-none cursor-pointer pr-1"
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
