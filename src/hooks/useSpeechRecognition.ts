import { useCallback, useEffect, useRef, useState } from 'react';
import type { SpeechLanguage } from '../types/nutrition';

export type SpeechStatus =
  | 'idle'
  | 'listening'
  | 'stopped'
  | 'permission-denied'
  | 'unsupported'
  | 'error';

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionResultList {
  length: number;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message?: string;
}

interface BrowserSpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
}

declare global {
  interface Window {
    SpeechRecognition?: new () => BrowserSpeechRecognition;
    webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
  }
}

interface UseSpeechRecognitionOptions {
  language: SpeechLanguage;
  onFinalTranscript: (chunk: string) => void;
}

export function useSpeechRecognition({ language, onFinalTranscript }: UseSpeechRecognitionOptions) {
  const SpeechCtor =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : undefined;

  const isSupported = Boolean(SpeechCtor);
  const [status, setStatus] = useState<SpeechStatus>(isSupported ? 'idle' : 'unsupported');
  const [interimText, setInterimText] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const onFinalRef = useRef(onFinalTranscript);
  onFinalRef.current = onFinalTranscript;

  const stopListening = useCallback(() => {
    const instance = recognitionRef.current;
    if (instance) {
      try {
        instance.stop();
      } catch {
        // Ignore stop errors if already ended
      }
    }
    setInterimText('');
  }, []);

  /** Ends the session at once and drops any transcript still on its way. */
  const cancelListening = useCallback(() => {
    const instance = recognitionRef.current;
    if (!instance) return;
    recognitionRef.current = null;
    try {
      instance.abort();
    } catch {
      // Ignore abort errors if already ended
    }
    setInterimText('');
    setStatus((prev) => (prev === 'listening' ? 'stopped' : prev));
  }, []);

  const startListening = useCallback(() => {
    if (!SpeechCtor) {
      setStatus('unsupported');
      setErrorMessage('Built-in voice recognition is not supported in this browser. Please type your meal below.');
      return;
    }

    // Stop any previous session cleanly
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // Ignore
      }
    }

    setErrorMessage(null);
    setInterimText('');

    const recognition = new SpeechCtor();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = language;
    recognitionRef.current = recognition;

    // Events from a replaced or cancelled session arrive late and must be ignored.
    const isStale = () => recognitionRef.current !== recognition;

    recognition.onstart = () => {
      if (isStale()) return;
      setStatus('listening');
      setErrorMessage(null);
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      if (isStale()) return;
      let interim = '';
      let finalChunk = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const transcript = result[0]?.transcript || '';
        if (result.isFinal) {
          finalChunk += `${transcript} `;
        } else {
          interim += transcript;
        }
      }

      setInterimText(interim.trim());
      if (finalChunk.trim()) {
        onFinalRef.current(finalChunk.trim());
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      if (isStale()) return;
      setInterimText('');
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setStatus('permission-denied');
        setErrorMessage(
          'Microphone permission was denied. Allow microphone access in your browser address bar, then tap Retry — or type your meal manually.'
        );
        return;
      }

      if (event.error === 'no-speech') {
        setStatus('error');
        setErrorMessage('No speech was detected. Tap Retry and speak clearly near your microphone.');
        return;
      }

      if (event.error === 'aborted') {
        setStatus('stopped');
        return;
      }

      setStatus('error');
      setErrorMessage(
        `Voice recognition encountered an issue (${event.error}). Tap Retry or type your meal below.`
      );
    };

    recognition.onend = () => {
      if (isStale()) return;
      setInterimText('');
      setStatus((prev) => (prev === 'listening' ? 'stopped' : prev));
    };

    try {
      recognition.start();
    } catch {
      setStatus('error');
      setErrorMessage('Could not start the microphone. Tap Retry or enter your meal manually.');
    }
  }, [SpeechCtor, language]);

  const resetSpeechState = useCallback(() => {
    setErrorMessage(null);
    setInterimText('');
    setStatus(isSupported ? 'idle' : 'unsupported');
  }, [isSupported]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // Ignore cleanup errors
        }
      }
    };
  }, []);

  return {
    isSupported,
    status,
    interimText,
    errorMessage,
    startListening,
    stopListening,
    cancelListening,
    resetSpeechState,
  };
}
