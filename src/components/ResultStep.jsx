import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Pencil,
  Plus,
  RefreshCw,
} from 'lucide-react';

export function ResultStep({
  language,
  langConfig,
  promptEn,
  promptLocal,
  improvements,
  onPromptEnChange,
  onPromptLocalChange,
  onRegenerate,
  onBack,
  onStartOver,
  isLoading,
}) {
  const [activeTab, setActiveTab] = useState('en');
  const [isEditing, setIsEditing] = useState(false);
  const [copied, setCopied] = useState(false);

  const showLanguageToggle = language !== 'en' && promptLocal && promptLocal !== promptEn;
  const activeText = activeTab === 'local' && showLanguageToggle ? promptLocal : promptEn;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback copy method for older browsers
      const textarea = document.createElement('textarea');
      textarea.value = activeText;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleTextChange = (value) => {
    if (activeTab === 'local' && showLanguageToggle) {
      onPromptLocalChange(value);
    } else {
      onPromptEnChange(value);
    }
  };

  return (
    <div className="animate-fadeIn space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft sm:p-6">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">
              {langConfig.ui.resultHeading}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
              Paste this directly into Claude, ChatGPT, or Gemini.
            </p>
          </div>

          {showLanguageToggle && (
            <div className="inline-flex rounded-full border border-slate-200 bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('en');
                  setIsEditing(false);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  activeTab === 'en'
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {langConfig.ui.englishTab}
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('local');
                  setIsEditing(false);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  activeTab === 'local'
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {langConfig.ui.localTab}
              </button>
            </div>
          )}
        </div>

        {/* Prompt display / inline editor */}
        {isEditing ? (
          <textarea
            value={activeText}
            onChange={(e) => handleTextChange(e.target.value)}
            rows={10}
            aria-label="Edit final prompt"
            className="w-full rounded-xl border border-indigo-300 bg-white p-4 text-sm leading-relaxed text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-100 sm:text-base"
          />
        ) : (
          <div className="max-h-[420px] overflow-y-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-800 sm:p-5 sm:text-[15px]">
            {activeText}
          </div>
        )}

        {/* Action buttons: Copy, Edit, Regenerate */}
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold shadow-sm transition sm:flex-none ${
              copied
                ? 'bg-emerald-600 text-white'
                : 'bg-indigo-600 text-white hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200'
            }`}
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? langConfig.ui.copiedBtn : langConfig.ui.copyBtn}
          </button>

          <button
            type="button"
            onClick={() => setIsEditing((prev) => !prev)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <Pencil className="h-4 w-4" />
            {isEditing ? langConfig.ui.doneEditingBtn : langConfig.ui.editBtn}
          </button>

          <button
            type="button"
            onClick={onRegenerate}
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            {langConfig.ui.regenerateBtn}
          </button>
        </div>
      </div>

      {/* What was improved */}
      {Array.isArray(improvements) && improvements.length > 0 && (
        <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/50 p-5 sm:p-6">
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-emerald-800">
            {langConfig.ui.improvedHeading}
          </h3>
          <ul className="space-y-2.5">
            {improvements.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-emerald-950">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Footer navigation */}
      <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Edit answers
        </button>

        <button
          type="button"
          onClick={onStartOver}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          <Plus className="h-4 w-4" />
          {langConfig.ui.startOverBtn}
        </button>
      </div>
    </div>
  );
}
