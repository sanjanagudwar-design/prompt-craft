import { ArrowRight, Eraser, Mic, MicOff, Sparkles } from 'lucide-react';
import { LanguageSelector } from './LanguageSelector.jsx';

export function IdeaInputStep({
  language,
  langConfig,
  idea,
  onLanguageChange,
  onIdeaChange,
  onSubmit,
  isLoading,
  speech,
}) {
  const { isSupported, isListening, interimTranscript, speechError, setSpeechError, start, stop } =
    speech;

  const handleToggleMic = () => {
    if (isListening) {
      stop();
    } else {
      start();
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (isListening) stop();
    onSubmit();
  };

  const charCount = idea.length;

  return (
    <form onSubmit={handleSubmit} className="animate-fadeIn space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft sm:p-7">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">
              {langConfig.ui.inputTitle}
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">{langConfig.ui.inputSubtitle}</p>
          </div>
          <LanguageSelector value={language} onChange={onLanguageChange} disabled={isLoading} />
        </div>

        <div className="relative">
          <textarea
            id="idea-input"
            value={idea}
            onChange={(e) => onIdeaChange(e.target.value)}
            placeholder={langConfig.placeholder}
            rows={6}
            maxLength={4000}
            disabled={isLoading}
            className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/70 p-4 pr-16 text-base leading-relaxed text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100 disabled:opacity-60"
          />

          {/* Prominent floating Mic button */}
          <div className="absolute bottom-3.5 right-3.5 flex flex-col items-center">
            <div className="relative">
              {isListening && (
                <span className="pointer-events-none absolute inset-0 rounded-full bg-rose-400 animate-pulseRing" />
              )}
              <button
                type="button"
                onClick={handleToggleMic}
                disabled={isLoading}
                aria-label={isListening ? 'Stop voice recording' : 'Start voice recording'}
                title={
                  isSupported
                    ? isListening
                      ? `Stop listening (${langConfig.speechLang})`
                      : `Speak in ${langConfig.englishName} (${langConfig.speechLang})`
                    : 'Voice input not supported in this browser — type instead'
                }
                className={`relative flex h-12 w-12 items-center justify-center rounded-full shadow-md transition focus:outline-none focus:ring-4 ${
                  isListening
                    ? 'bg-rose-600 text-white hover:bg-rose-700 focus:ring-rose-200'
                    : isSupported
                      ? 'bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-200'
                      : 'bg-slate-200 text-slate-500 hover:bg-slate-300 focus:ring-slate-100'
                }`}
              >
                {isListening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Live listening status / interim transcript */}
        {isListening && (
          <div className="mt-3 flex items-center gap-2 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
            <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-rose-500" />
            <span className="truncate">
              {interimTranscript ? `“${interimTranscript}”` : langConfig.ui.listening}
            </span>
          </div>
        )}

        {speechError && (
          <div className="mt-3 flex items-center justify-between gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
            <span>{speechError}</span>
            <button
              type="button"
              onClick={() => setSpeechError('')}
              className="font-semibold underline"
            >
              OK
            </button>
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <div className="flex items-center gap-3">
            <span>Voice: {langConfig.speechLang}</span>
            {!isSupported && (
              <span className="text-amber-700">
                Mic unavailable in this browser — typing works great.
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            {idea.trim() && (
              <button
                type="button"
                onClick={() => onIdeaChange('')}
                className="inline-flex items-center gap-1 font-medium text-slate-500 hover:text-slate-700"
              >
                <Eraser className="h-3.5 w-3.5" />
                Clear
              </button>
            )}
            <span>{charCount}/4000</span>
          </div>
        </div>

        {/* Example quick-fill pills */}
        <div className="mt-5 border-t border-slate-100 pt-4">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
            Try an example:
          </p>
          <div className="flex flex-wrap gap-2">
            {langConfig.examples.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => onIdeaChange(example)}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-left text-xs text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-800"
              >
                {example}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={isLoading || !idea.trim()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            <span>{langConfig.ui.continueBtn}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </form>
  );
}
