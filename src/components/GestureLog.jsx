import { Hand, Info, Trash2 } from 'lucide-react';
import { SUPPORTED_GESTURES } from '../utils/gestureClassifier';

export default function GestureLog({ gestures, onClear }) {
  return (
    <div className="mt-5 space-y-4">
      <div>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-800">Detected Gestures</h3>
          <button
            type="button"
            onClick={onClear}
            disabled={gestures.length === 0}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 className="h-3 w-3" />
            Clear
          </button>
        </div>

        <div className="max-h-36 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-3">
          {gestures.length === 0 ? (
            <p className="text-xs text-slate-400">
              No gestures detected yet. Enable your camera and hold a supported sign steadily.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {gestures.map((item) => (
                <span
                  key={item.id}
                  className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700"
                >
                  <Hand className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                  <span className="font-normal text-blue-500">{item.timestamp}</span>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
        <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-slate-800">
          <Info className="h-3.5 w-3.5 text-blue-600" />
          <span>Supported Classroom Gestures</span>
        </div>
        <p className="mb-2 text-slate-500">
          Recognizes a focused set of 7 classroom gestures for quick student communication — not full
          sign-language translation:
        </p>
        <div className="flex flex-wrap gap-1.5">
          {SUPPORTED_GESTURES.map((g) => (
            <span
              key={g.label}
              title={g.description}
              className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-medium text-slate-700"
            >
              {g.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
