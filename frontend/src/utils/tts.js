// ---------------------------------------------------------------------------
// Text-to-speech using the browser's built-in SpeechSynthesis API.
// Completely free and works offline (when the device has offline voices).
// ---------------------------------------------------------------------------

const LANG_CODES = {
  en: 'en-US',
  hi: 'hi-IN',
  mr: 'mr-IN',
};

const LANG_FALLBACKS = {
  en: ['en-US', 'en-GB', 'en-AU', 'en'],
  hi: ['hi-IN', 'hi'],
  mr: ['mr-IN', 'mr', 'hi-IN', 'hi'],
};

let voicesCache = [];

const synth = () =>
  typeof window !== 'undefined' && 'speechSynthesis' in window
    ? window.speechSynthesis
    : null;

export function isSpeechSupported() {
  return Boolean(synth());
}

export function getVoices() {
  const s = synth();
  if (!s) return [];
  try {
    const voices = s.getVoices() || [];
    if (voices.length) voicesCache = voices;
  } catch (_) {
    /* ignore */
  }
  return voicesCache;
}

export function onVoicesChanged(callback) {
  const s = synth();
  if (!s) return () => {};
  const handler = () => {
    try {
      voicesCache = s.getVoices() || [];
      callback(voicesCache);
    } catch (_) {
      /* ignore */
    }
  };
  s.addEventListener('voiceschanged', handler);
  return () => s.removeEventListener('voiceschanged', handler);
}

export function resolveVoice(language, voiceURI) {
  const voices = getVoices();
  if (!voices.length) return null;

  if (voiceURI) {
    const chosen = voices.find((v) => v.voiceURI === voiceURI);
    if (chosen) return chosen;
  }

  const fallbacks = LANG_FALLBACKS[language] || LANG_FALLBACKS.en;
  for (const locale of fallbacks) {
    const exact = voices.find((v) => v.lang === locale);
    if (exact) return exact;
    const prefix = voices.find((v) => v.lang?.toLowerCase().startsWith(locale.toLowerCase()));
    if (prefix) return prefix;
  }
  return null;
}

/**
 * Speak one message.
 * options: { rate, pitch, voiceURI, onStart, onBoundary, onEnd, onError }
 */
export function speak(text, language = 'en', options = {}) {
  const s = synth();
  if (!s) {
    options.onError?.('unsupported');
    return;
  }

  const clean = String(text || '').trim();
  if (!clean) {
    options.onEnd?.();
    return;
  }

  try {
    s.cancel();
    if (s.paused) s.resume();
  } catch (_) {
    /* ignore */
  }

  const utterance = new SpeechSynthesisUtterance(clean);
  utterance.lang = LANG_CODES[language] || 'en-US';
  utterance.rate = Math.min(2, Math.max(0.5, options.rate ?? 0.95));
  utterance.pitch = Math.min(2, Math.max(0.5, options.pitch ?? 1));
  utterance.volume = 1;

  const voice = resolveVoice(language, options.voiceURI);
  if (voice) utterance.voice = voice;

  utterance.onstart = () => options.onStart?.();

  utterance.onboundary = (event) => {
    if (typeof event.charIndex === 'number') {
      options.onBoundary?.(event.charIndex, event.charLength || 0);
    }
  };

  utterance.onend = () => options.onEnd?.();

  utterance.onerror = (event) => {
    const reason = event?.error || 'error';
    if (reason === 'interrupted' || reason === 'canceled') {
      options.onEnd?.();
      return;
    }
    options.onError?.(reason);
  };

  // Chrome occasionally needs a tick after cancel() before speaking again.
  setTimeout(() => {
    try {
      s.speak(utterance);
    } catch (err) {
      options.onError?.(err?.message || 'error');
    }
  }, 35);
}

export function pause() {
  try {
    synth()?.pause();
  } catch (_) {
    /* ignore */
  }
}

export function resume() {
  try {
    synth()?.resume();
  } catch (_) {
    /* ignore */
  }
}

export function cancel() {
  try {
    synth()?.cancel();
  } catch (_) {
    /* ignore */
  }
}

export function preloadVoices() {
  const s = synth();
  if (!s) return;
  getVoices();
  onVoicesChanged(() => {});
}
