import { AlertCircle, Loader2, X } from 'lucide-react';

export function ErrorBanner({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="animate-fadeIn mb-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
      <p className="flex-1">{message}</p>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="rounded-md p-0.5 text-red-500 transition hover:bg-red-100 hover:text-red-700"
          aria-label="Dismiss error"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

export function LoadingOverlay({ label = 'Working on it…' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-fadeIn flex items-center justify-center gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/70 px-5 py-6 text-sm font-medium text-indigo-800"
    >
      <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
      <span>{label}</span>
    </div>
  );
}
