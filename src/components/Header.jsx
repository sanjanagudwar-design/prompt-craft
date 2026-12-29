import { RotateCcw, Sparkles } from 'lucide-react';

export function Header({ apiMode, showReset, onReset }) {
  const isLive = apiMode === 'live';

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <button
          type="button"
          onClick={onReset}
          className="flex items-center gap-2.5 text-left focus:outline-none"
          aria-label="Prompt Craft Home"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm">
            <Sparkles className="h-5 w-5" />
          </span>
          <span className="min-w-0">
            <span className="block text-base font-bold tracking-tight text-slate-900 sm:text-lg">
              Prompt Craft
            </span>
            <span className="block truncate text-xs text-slate-500">
              Speak your idea. Craft your prompt.
            </span>
          </span>
        </button>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
              isLive
                ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                : 'bg-amber-50 text-amber-800 ring-amber-200'
            }`}
            title={
              isLive
                ? 'Connected to live Claude API via Netlify Functions'
                : 'No API key detected — using built-in sample responses'
            }
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${isLive ? 'bg-emerald-500' : 'bg-amber-500'}`}
            />
            <span className="hidden sm:inline">{isLive ? 'Live Claude API' : 'Sample Mode'}</span>
            <span className="sm:hidden">{isLive ? 'Live' : 'Sample'}</span>
          </span>

          {showReset && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Start over</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
