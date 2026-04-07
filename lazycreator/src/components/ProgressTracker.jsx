import React from 'react';

const stepIcons = {
  done: (
    <div className="w-7 h-7 rounded-full bg-emerald-500/20 border border-emerald-500 flex items-center justify-center flex-shrink-0">
      <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
      </svg>
    </div>
  ),
  active: (
    <div className="w-7 h-7 rounded-full bg-violet-500/20 border border-violet-500 flex items-center justify-center flex-shrink-0">
      <div className="w-2.5 h-2.5 rounded-full bg-violet-400 animate-pulse" />
    </div>
  ),
  pending: (
    <div className="w-7 h-7 rounded-full bg-dark-600 border border-dark-500 flex items-center justify-center flex-shrink-0">
      <div className="w-2.5 h-2.5 rounded-full bg-slate-600" />
    </div>
  ),
  error: (
    <div className="w-7 h-7 rounded-full bg-red-500/20 border border-red-500 flex items-center justify-center flex-shrink-0">
      <svg className="w-4 h-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
      </svg>
    </div>
  ),
};

export default function ProgressTracker({ steps, currentStep, error }) {
  const totalDone = steps.filter(s => s.status === 'done').length;
  const progress = Math.round((totalDone / steps.length) * 100);

  return (
    <div className="space-y-4">
      {/* Progress bar */}
      <div>
        <div className="flex justify-between text-xs text-slate-500 mb-2">
          <span>Progreso</span>
          <span>{progress}%</span>
        </div>
        <div className="h-2 bg-dark-600 rounded-full overflow-hidden">
          <div
            className="h-full progress-bar rounded-full transition-all duration-700"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Steps */}
      <div className="space-y-3">
        {steps.map((step, idx) => {
          const isActive = idx === currentStep;
          const status = error && isActive ? 'error' : step.status;

          return (
            <div key={step.id} className={`flex items-center gap-3 transition-opacity duration-300 ${status === 'pending' ? 'opacity-40' : 'opacity-100'}`}>
              {stepIcons[status] || stepIcons.pending}
              <div className="flex-1">
                <p className={`text-sm font-medium ${
                  status === 'done' ? 'text-emerald-400' :
                  status === 'active' ? 'text-white' :
                  status === 'error' ? 'text-red-400' :
                  'text-slate-500'
                }`}>
                  {step.label}
                </p>
                {status === 'active' && !error && (
                  <p className="text-xs text-slate-500 mt-0.5 animate-pulse">En proceso...</p>
                )}
                {status === 'error' && error && (
                  <p className="text-xs text-red-400/80 mt-0.5">{error}</p>
                )}
              </div>
              {status === 'done' && step.detail && (
                <span className="text-xs text-slate-500">{step.detail}</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
