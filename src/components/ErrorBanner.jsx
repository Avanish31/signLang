import { AlertCircle, AlertTriangle, X } from 'lucide-react';

export default function ErrorBanner({ message, variant = 'error', onDismiss }) {
  if (!message) return null;

  const isWarning = variant === 'warning';
  const containerClasses = isWarning
    ? 'border-amber-200 bg-amber-50 text-amber-900'
    : 'border-red-200 bg-red-50 text-red-900';
  const Icon = isWarning ? AlertTriangle : AlertCircle;
  const iconColor = isWarning ? 'text-amber-600' : 'text-red-600';

  return (
    <div
      role="alert"
      className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${containerClasses}`}
    >
      <div className="flex items-start gap-2.5">
        <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`} />
        <span>{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss alert"
          className="rounded-md p-0.5 opacity-70 transition hover:opacity-100"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
