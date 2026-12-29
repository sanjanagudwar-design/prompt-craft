import { Globe } from 'lucide-react';
import { LANGUAGES } from '../lib/languages.js';

export function LanguageSelector({ value, onChange, disabled = false }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
        <Globe className="h-3.5 w-3.5" />
        Language
      </span>
      <div
        role="radiogroup"
        aria-label="Choose your language"
        className="inline-flex rounded-full border border-slate-200 bg-slate-100/80 p-1"
      >
        {LANGUAGES.map((lang) => {
          const isSelected = lang.code === value;
          return (
            <button
              key={lang.code}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={disabled}
              onClick={() => onChange(lang.code)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm ${
                isSelected
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              } disabled:cursor-not-allowed disabled:opacity-60`}
            >
              {lang.label}
              {lang.code !== 'en' && (
                <span className="ml-1 hidden text-[11px] font-normal text-slate-400 sm:inline">
                  {lang.englishName}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
