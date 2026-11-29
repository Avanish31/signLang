import { useCallback, useEffect, useRef, useState } from 'react';
import { classifyHandGesture } from '../utils/gestureClassifier';

const INFERENCE_INTERVAL_MS = 100;
const REQUIRED_CONSECUTIVE_FRAMES = 3;
const GESTURE_COOLDOWN_MS = 1800;

export function useCamera() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const detectorRef = useRef(null);
  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const isActiveRef = useRef(false);
  const lastInferenceTimeRef = useRef(0);
  const consecutiveRef = useRef({ label: null, count: 0 });
  const lastEmittedRef = useRef({});

  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isModelLoading, setIsModelLoading] = useState(false);
  const [gestures, setGestures] = useState([]);
  const [currentGesture, setCurrentGesture] = useState(null);
  const [error, setError] = useState(null);

  const stopCamera = useCallback(() => {
    isActiveRef.current = false;

    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    consecutiveRef.current = { label: null, count: 0 };
    setCurrentGesture(null);
    setIsCameraActive(false);
    setIsModelLoading(false);
  }, []);

  const loadDetector = useCallback(async () => {
    if (detectorRef.current) {
      return detectorRef.current;
    }

    const tf = await import('@tensorflow/tfjs');
    await tf.ready();
    const handPoseDetection = await import('@tensorflow-models/hand-pose-detection');

    const model = handPoseDetection.SupportedModels.MediaPipeHands;
    const detector = await handPoseDetection.createDetector(model, {
      runtime: 'tfjs',
      modelType: 'lite',
      maxHands: 1,
    });

    detectorRef.current = detector;
    return detector;
  }, []);

  const runDetectionLoop = useCallback(() => {
    const loop = async (timestamp) => {
      if (!isActiveRef.current) return;

      const video = videoRef.current;
      const detector = detectorRef.current;

      if (
        video &&
        detector &&
        video.readyState >= 2 &&
        video.videoWidth > 0 &&
        video.videoHeight > 0 &&
        timestamp - lastInferenceTimeRef.current >= INFERENCE_INTERVAL_MS
      ) {
        lastInferenceTimeRef.current = timestamp;

        if (!canvasRef.current) {
          canvasRef.current = document.createElement('canvas');
        }
        const canvas = canvasRef.current;
        if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
        }

        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

          try {
            const hands = await detector.estimateHands(canvas, { flipHorizontal: true });
            const keypoints = hands?.[0]?.keypoints;
            const detected = classifyHandGesture(keypoints);

            if (detected) {
              if (consecutiveRef.current.label === detected) {
                consecutiveRef.current.count += 1;
              } else {
                consecutiveRef.current = { label: detected, count: 1 };
              }

              if (consecutiveRef.current.count >= REQUIRED_CONSECUTIVE_FRAMES) {
                setCurrentGesture(detected);
                const now = Date.now();
                const lastTime = lastEmittedRef.current[detected] || 0;
                if (now - lastTime >= GESTURE_COOLDOWN_MS) {
                  lastEmittedRef.current[detected] = now;
                  const entry = {
                    id: `${now}-${Math.random().toString(36).slice(2, 7)}`,
                    label: detected,
                    timestamp: new Date(now).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    }),
                  };
                  setGestures((prev) => [entry, ...prev].slice(0, 50));
                }
              }
            } else {
              consecutiveRef.current = { label: null, count: 0 };
              setCurrentGesture(null);
            }
          } catch {
            // Skip single-frame inference errors cleanly
          }
        }
      }

      if (isActiveRef.current) {
        rafRef.current = requestAnimationFrame(loop);
      }
    };

    rafRef.current = requestAnimationFrame(loop);
  }, []);

  const startCamera = useCallback(async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setError('Camera access is not supported in this browser.');
      return;
    }

    setError(null);
    setIsModelLoading(true);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      streamRef.current = stream;
      isActiveRef.current = true;
      setIsCameraActive(true);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }

      await loadDetector();

      if (isActiveRef.current) {
        setIsModelLoading(false);
        runDetectionLoop();
      }
    } catch (err) {
      stopCamera();
      const name = err?.name || '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setError('Camera access was denied. Please allow camera permissions in your browser settings.');
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        setError('No camera device was found. Please connect a webcam and try again.');
      } else if (name === 'NotReadableError' || name === 'TrackStartError') {
        setError('Your camera is currently in use by another application.');
      } else {
        setError(err?.message || 'Unable to start camera or load sign recognition model.');
      }
    }
  }, [loadDetector, runDetectionLoop, stopCamera]);

  const clearGestures = useCallback(() => {
    setGestures([]);
    setCurrentGesture(null);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
      if (detectorRef.current?.dispose) {
        try {
          detectorRef.current.dispose();
        } catch {
          // Ignore dispose errors
        }
        detectorRef.current = null;
      }
    };
  }, [stopCamera]);

  return {
    videoRef,
    isCameraActive,
    isModelLoading,
    gestures,
    currentGesture,
    error,
    startCamera,
    stopCamera,
    clearGestures,
    clearError,
  };
}
