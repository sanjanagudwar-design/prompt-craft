import { Check } from 'lucide-react';

const STEPS = [
  { id: 1, label: 'Your Idea' },
  { id: 2, label: 'Confirm & Refine' },
  { id: 3, label: 'Final Prompt' },
];

export function StepIndicator({ currentStep }) {
  return (
    <nav aria-label="Progress" className="mb-6">
      <ol className="flex items-center justify-between gap-2">
        {STEPS.map((step, index) => {
          const isComplete = currentStep > step.id;
          const isActive = currentStep === step.id;

          return (
            <li key={step.id} className="flex flex-1 items-center gap-2 last:flex-none">
              <div className="flex items-center gap-2">
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition ${
                    isComplete
                      ? 'bg-indigo-600 text-white'
                      : isActive
                        ? 'bg-indigo-600 text-white ring-4 ring-indigo-100'
                        : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {isComplete ? <Check className="h-4 w-4" /> : step.id}
                </span>
                <span
                  className={`text-xs font-medium sm:text-sm ${
                    isActive ? 'text-slate-900' : isComplete ? 'text-indigo-700' : 'text-slate-400'
                  }`}
                >
                  {step.label}
                </span>
              </div>

              {index < STEPS.length - 1 && (
                <div className="mx-1 hidden h-0.5 flex-1 rounded-full bg-slate-200 sm:block">
                  <div
                    className={`h-full rounded-full bg-indigo-600 transition-all duration-300 ${
                      isComplete ? 'w-full' : 'w-0'
                    }`}
                  />
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
