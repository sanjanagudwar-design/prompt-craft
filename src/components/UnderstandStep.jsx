import { ArrowLeft, MessageSquareText, Sparkles, Wand2 } from 'lucide-react';

export function UnderstandStep({
  langConfig,
  understood,
  onUnderstoodChange,
  questions,
  answers,
  onAnswerChange,
  onBack,
  onSkip,
  onCraft,
  isLoading,
}) {
  const handleSubmit = (event) => {
    event.preventDefault();
    onCraft();
  };

  return (
    <form onSubmit={handleSubmit} className="animate-fadeIn space-y-5">
      {/* Editable "This is what I understood" card */}
      <div className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-soft sm:p-6">
        <div className="mb-3 flex items-start gap-2.5">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
            <MessageSquareText className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
              {langConfig.ui.understoodHeading}
            </h2>
            <p className="text-xs text-slate-500 sm:text-sm">{langConfig.ui.understoodHint}</p>
          </div>
        </div>

        <textarea
          value={understood}
          onChange={(e) => onUnderstoodChange(e.target.value)}
          rows={3}
          disabled={isLoading}
          aria-label="Edit what the app understood"
          className="w-full rounded-xl border border-indigo-100 bg-indigo-50/40 p-3.5 text-sm leading-relaxed text-slate-900 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100 sm:text-base"
        />
      </div>

      {/* 2-3 short skippable clarifying questions */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-1.5 text-base font-semibold text-slate-900">
              <Sparkles className="h-4 w-4 text-indigo-600" />
              {langConfig.ui.questionsHeading}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
              {langConfig.ui.questionsHint}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">
            Optional
          </span>
        </div>

        <div className="space-y-4">
          {questions.map((q) => {
            const currentVal = answers[q.id] || '';
            return (
              <div key={q.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                <label
                  htmlFor={`q-${q.id}`}
                  className="block text-sm font-semibold text-slate-800"
                >
                  {q.label}
                  <span className="ml-1.5 font-normal text-slate-500">— {q.question}</span>
                </label>

                <input
                  id={`q-${q.id}`}
                  type="text"
                  value={currentVal}
                  onChange={(e) => onAnswerChange(q.id, e.target.value)}
                  placeholder={q.placeholder}
                  disabled={isLoading}
                  className="mt-2.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:outline-none focus:ring-3 focus:ring-indigo-100"
                />

                {Array.isArray(q.suggestions) && q.suggestions.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {q.suggestions.map((suggestion) => {
                      const active = currentVal === suggestion;
                      return (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() => onAnswerChange(q.id, active ? '' : suggestion)}
                          className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                            active
                              ? 'bg-indigo-600 text-white'
                              : 'border border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-700'
                          }`}
                        >
                          {suggestion}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={onBack}
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            {langConfig.ui.backBtn}
          </button>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={onSkip}
              disabled={isLoading}
              className="inline-flex items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100 disabled:opacity-50"
            >
              {langConfig.ui.skipBtn}
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:opacity-50"
            >
              <Wand2 className="h-4 w-4" />
              {langConfig.ui.craftBtn}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
