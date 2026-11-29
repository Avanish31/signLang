import { Camera, CameraOff, Loader2 } from 'lucide-react';

export default function WebcamView({
  videoRef,
  isCameraActive,
  isModelLoading,
  currentGesture,
  onStart,
  onStop,
}) {
  return (
    <div>
      <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-slate-900">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`h-full w-full -scale-x-100 object-cover ${
            isCameraActive ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {isCameraActive && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-red-600 px-2.5 py-1 text-xs font-bold tracking-wide text-white shadow">
            <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
            LIVE
          </span>
        )}

        {isCameraActive && currentGesture && !isModelLoading && (
          <div className="absolute bottom-3 left-3 rounded-lg bg-blue-600/95 px-3 py-1.5 text-sm font-semibold text-white shadow-lg backdrop-blur">
            Detected: {currentGesture}
          </div>
        )}

        {isModelLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-900/80 text-white">
            <Loader2 className="h-8 w-8 animate-spin text-blue-400" />
            <p className="text-sm font-medium">Loading hand-pose recognition model...</p>
          </div>
        )}

        {!isCameraActive && !isModelLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-900 text-slate-300">
            <CameraOff className="h-10 w-10 text-slate-500" />
            <p className="text-sm font-medium text-slate-400">Camera is off</p>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={isCameraActive ? onStop : onStart}
        disabled={isModelLoading}
        className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-sm transition disabled:cursor-not-allowed disabled:opacity-60 ${
          isCameraActive ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'
        }`}
      >
        {isCameraActive ? (
          <>
            <CameraOff className="h-4 w-4" />
            Stop Camera
          </>
        ) : (
          <>
            <Camera className="h-4 w-4" />
            Enable Camera
          </>
        )}
      </button>
    </div>
  );
}
