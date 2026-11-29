import { Power, Trash2 } from 'lucide-react';
import CaptionDisplay from '../components/CaptionDisplay';
import ErrorBanner from '../components/ErrorBanner';
import GestureLog from '../components/GestureLog';
import StatusBadge from '../components/StatusBadge';
import WebcamView from '../components/WebcamView';
import { useCamera } from '../hooks/useCamera';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';

export default function ClassroomPage() {
  const {
    isSupported: isSpeechSupported,
    isListening,
    finalTranscript,
    interimTranscript,
    error: speechError,
    startListening,
    stopListening,
    clearTranscript,
    clearError: clearSpeechError,
  } = useSpeechRecognition();

  const {
    videoRef,
    isCameraActive,
    isModelLoading,
    gestures,
    currentGesture,
    error: cameraError,
    startCamera,
    stopCamera,
    clearGestures,
    clearError: clearCameraError,
  } = useCamera();

  const isSessionActive = isListening || isCameraActive;

  const handleClearAll = () => {
    clearTranscript();
    clearGestures();
  };

  const handleEndSession = () => {
    stopListening();
    stopCamera();
    clearTranscript();
    clearGestures();
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header Bar */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Classroom Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Real-time speech captioning and classroom sign gesture recognition.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <StatusBadge label={isListening ? 'Mic Active' : 'Mic Off'} active={isListening} />
          <StatusBadge
            label={isCameraActive ? 'Camera Active' : 'Camera Off'}
            active={isCameraActive}
          />
          <button
            type="button"
            onClick={handleClearAll}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear All
          </button>
        </div>
      </div>

      {/* Active Session Strip */}
      {isSessionActive && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3">
          <div className="flex items-center gap-2.5 text-sm font-medium text-blue-900">
            <span className="h-2.5 w-2.5 rounded-full bg-blue-600 animate-pulse" />
            <span>
              Classroom session in progress
              {isListening && isCameraActive
                ? ' (Microphone & Camera active)'
                : isListening
                  ? ' (Microphone active)'
                  : ' (Camera active)'}
            </span>
          </div>
          <button
            type="button"
            onClick={handleEndSession}
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-red-700"
          >
            <Power className="h-3.5 w-3.5" />
            End Session
          </button>
        </div>
      )}

      {/* Alerts */}
      <div className="mb-6 space-y-3">
        {!isSpeechSupported && (
          <ErrorBanner
            variant="warning"
            message="Web Speech API is not supported in this browser. Speech-to-text captions require Google Chrome, Microsoft Edge, or Safari."
          />
        )}
        {speechError && (
          <ErrorBanner message={speechError} onDismiss={clearSpeechError} />
        )}
        {cameraError && (
          <ErrorBanner message={cameraError} onDismiss={clearCameraError} />
        )}
      </div>

      {/* Main Two-Column Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        <CaptionDisplay
          isSupported={isSpeechSupported}
          isListening={isListening}
          finalTranscript={finalTranscript}
          interimTranscript={interimTranscript}
          onStart={startListening}
          onStop={stopListening}
          onClear={clearTranscript}
        />

        <section className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Sign Recognition</h2>
            {isCameraActive && (
              <span className="text-xs font-medium text-emerald-700">Model ready</span>
            )}
          </div>

          <WebcamView
            videoRef={videoRef}
            isCameraActive={isCameraActive}
            isModelLoading={isModelLoading}
            currentGesture={currentGesture}
            onStart={startCamera}
            onStop={stopCamera}
          />

          <GestureLog gestures={gestures} onClear={clearGestures} />
        </section>
      </div>
    </main>
  );
}
