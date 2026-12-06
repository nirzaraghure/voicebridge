// ---------------------------------------------------------------------------
// Language metadata + persisted preference.
// English, Hindi and Marathi all speak through the browser's free voices.
// ---------------------------------------------------------------------------

const STORAGE_KEY = 'voicebridge_language';

export const LANGUAGES = [
  {
    code: 'en',
    label: 'English',
    nativeLabel: 'English',
    flag: '🇬🇧',
    locale: 'en-US',
    sample: 'Hello, this is my voice.',
  },
  {
    code: 'hi',
    label: 'Hindi',
    nativeLabel: 'हिन्दी',
    flag: '🇮🇳',
    locale: 'hi-IN',
    sample: 'नमस्ते, यह मेरी आवाज़ है।',
  },
  {
    code: 'mr',
    label: 'Marathi',
    nativeLabel: 'मराठी',
    flag: '🇮🇳',
    locale: 'mr-IN',
    sample: 'नमस्कार, हा माझा आवाज आहे.',
  },
];

export const LANG_CODES = LANGUAGES.map((l) => l.code);

export function getLanguage(code) {
  return LANGUAGES.find((l) => l.code === code) || LANGUAGES[0];
}

export function getSavedLanguage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && LANGUAGES.some((l) => l.code === saved)) return saved;
  } catch (_) {
    /* ignore */
  }
  return 'en';
}

export function saveLanguage(code) {
  try {
    localStorage.setItem(STORAGE_KEY, code);
  } catch (_) {
    /* ignore */
  }
}

export function getLanguageLabel(code) {
  return getLanguage(code).label;
}

export function localeFor(code) {
  return getLanguage(code).locale;
}
