import { useCallback, useEffect, useRef, useState } from 'react';

function getSpeechRecognitionConstructor() {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

export function useSpeechRecognition() {
  const isSupported = Boolean(getSpeechRecognitionConstructor());
  const [isListening, setIsListening] = useState(false);
  const [finalTranscript, setFinalTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState(null);

  const recognitionRef = useRef(null);
  const shouldBeListeningRef = useRef(false);
  const restartTimeoutRef = useRef(null);

  const cleanupRecognition = useCallback(() => {
    if (restartTimeoutRef.current) {
      clearTimeout(restartTimeoutRef.current);
      restartTimeoutRef.current = null;
    }
    if (recognitionRef.current) {
      const rec = recognitionRef.current;
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      rec.onstart = null;
      try {
        rec.stop();
      } catch {
        try {
          rec.abort();
        } catch {
          // Ignore cleanup errors
        }
      }
      recognitionRef.current = null;
    }
  }, []);

  const stopListening = useCallback(() => {
    shouldBeListeningRef.current = false;
    cleanupRecognition();
    setIsListening(false);
    setInterimTranscript('');
  }, [cleanupRecognition]);

  const startListening = useCallback(() => {
    const SpeechRecognition = getSpeechRecognitionConstructor();
    if (!SpeechRecognition) {
      setError('Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari.');
      return;
    }

    setError(null);
    cleanupRecognition();
    shouldBeListeningRef.current = true;

    const createAndStart = () => {
      if (!shouldBeListeningRef.current) return;

      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event) => {
        let newFinal = '';
        let currentInterim = '';

        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const result = event.results[i];
          const text = result[0]?.transcript ?? '';
          if (result.isFinal) {
            newFinal += text;
          } else {
            currentInterim += text;
          }
        }

        if (newFinal) {
          setFinalTranscript((prev) => {
            const trimmedNew = newFinal.trim();
            if (!trimmedNew) return prev;
            return prev ? `${prev} ${trimmedNew}` : trimmedNew;
          });
        }
        setInterimTranscript(currentInterim.trim());
      };

      recognition.onerror = (event) => {
        const code = event?.error;
        if (code === 'no-speech' || code === 'aborted') {
          return;
        }
        if (code === 'not-allowed' || code === 'service-not-allowed') {
          setError('Microphone access was denied. Please allow microphone permissions in your browser settings.');
          shouldBeListeningRef.current = false;
          setIsListening(false);
          return;
        }
        if (code === 'audio-capture') {
          setError('No microphone device was found. Please connect a microphone and try again.');
          shouldBeListeningRef.current = false;
          setIsListening(false);
          return;
        }
        if (code === 'network') {
          setError('Speech recognition encountered a network error. Please check your connection.');
          shouldBeListeningRef.current = false;
          setIsListening(false);
          return;
        }
        setError(`Speech recognition error: ${code || 'Unknown error'}.`);
      };

      recognition.onend = () => {
        setInterimTranscript('');
        if (shouldBeListeningRef.current) {
          restartTimeoutRef.current = setTimeout(() => {
            createAndStart();
          }, 150);
        } else {
          setIsListening(false);
        }
      };

      recognitionRef.current = recognition;
      try {
        recognition.start();
      } catch (err) {
        setError(err?.message || 'Unable to start speech recognition.');
        shouldBeListeningRef.current = false;
        setIsListening(false);
      }
    };

    createAndStart();
  }, [cleanupRecognition]);

  const clearTranscript = useCallback(() => {
    setFinalTranscript('');
    setInterimTranscript('');
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  useEffect(() => {
    return () => {
      shouldBeListeningRef.current = false;
      cleanupRecognition();
    };
  }, [cleanupRecognition]);

  return {
    isSupported,
    isListening,
    finalTranscript,
    interimTranscript,
    error,
    startListening,
    stopListening,
    clearTranscript,
    clearError,
  };
}
