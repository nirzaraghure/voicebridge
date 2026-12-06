import { useCallback, useEffect, useRef, useState } from 'react';
import { getLanguage } from '../utils/language';

/**
 * Web Speech API microphone input.
 * Returns live transcript, listening state and friendly error codes.
 */
export function useSpeechRecognition(language = 'en') {
  const [transcript, setTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState(null);
  const recognitionRef = useRef(null);

  const isSupported =
    typeof window !== 'undefined' &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  const stop = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch (_) {
      /* ignore */
    }
    setIsListening(false);
  }, []);

  const start = useCallback(() => {
    if (!isSupported) {
      setError('unsupported');
      return;
    }
    if (isListening) return;

    setError(null);
    setTranscript('');

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = getLanguage(language).locale;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;

    recognition.onstart = () => {
      setError(null);
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      let finalText = '';
      let interimText = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const text = result[0]?.transcript || '';
        if (result.isFinal) finalText += text;
        else interimText += text;
      }
      setTranscript((finalText || interimText).trim());
    };

    recognition.onerror = (event) => {
      setIsListening(false);
      if (event.error === 'no-speech') setError('no-speech');
      else if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setError('not-allowed');
      } else if (event.error !== 'aborted') {
        setError('speech-error');
      }
    };

    recognition.onend = () => setIsListening(false);

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch (_) {
      setError('speech-error');
    }
  }, [isSupported, isListening, language]);

  useEffect(
    () => () => {
      try {
        recognitionRef.current?.abort();
      } catch (_) {
        /* ignore */
      }
    },
    []
  );

  return {
    transcript,
    isListening,
    error,
    start,
    stop,
    resetError: () => setError(null),
    isSupported,
  };
}
