import { useEffect, useRef } from 'react';
import { Mic, MicOff, Trash2 } from 'lucide-react';

export default function CaptionDisplay({
  isSupported,
  isListening,
  finalTranscript,
  interimTranscript,
  onStart,
  onStop,
  onClear,
}) {
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [finalTranscript, interimTranscript]);

  const hasText = Boolean(finalTranscript || interimTranscript);

  return (
    <section className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-bold text-slate-900">Speech Captions</h2>
          {isListening && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700">
              <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
              Listening
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onClear}
          disabled={!hasText}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear
        </button>
      </div>

      <div
        ref={scrollRef}
        aria-live="polite"
        aria-label="Live speech captions"
        className="mb-5 h-72 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-5 text-lg leading-relaxed sm:h-80 sm:text-xl"
      >
        {!hasText ? (
          <p className="text-base text-slate-400">
            {isListening
              ? 'Listening for speech... Start speaking clearly into your microphone.'
              : 'Press "Start Listening" below to transcribe spoken lecture audio in real time.'}
          </p>
        ) : (
          <p className="whitespace-pre-wrap break-words">
            {finalTranscript && <span className="text-slate-900">{finalTranscript}</span>}
            {finalTranscript && interimTranscript && ' '}
            {interimTranscript && <span className="text-blue-600">{interimTranscript}</span>}
            {isListening && (
              <span
                aria-hidden="true"
                className="ml-1 inline-block h-5 w-0.5 align-middle bg-blue-600 animate-blink-cursor"
              />
            )}
          </p>
        )}
      </div>

      <div className="mt-auto flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={!isSupported}
          onClick={isListening ? onStop : onStart}
          className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-sm transition disabled:cursor-not-allowed disabled:opacity-50 ${
            isListening ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'
          }`}
        >
          {isListening ? (
            <>
              <MicOff className="h-4 w-4" />
              Stop Listening
            </>
          ) : (
            <>
              <Mic className="h-4 w-4" />
              Start Listening
            </>
          )}
        </button>
      </div>
    </section>
  );
}
