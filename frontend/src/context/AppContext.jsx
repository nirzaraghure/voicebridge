import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { LANGUAGES, getSavedLanguage, saveLanguage } from '../utils/language';
import { translate } from '../utils/i18n';
import * as tts from '../utils/tts';
import { loadFlag, loadJSON, saveFlag, saveJSON, uid } from '../utils/storage';
import { useDwell } from '../hooks/useDwell';

const SETTINGS_KEY = 'voicebridge_settings_v2';
const HISTORY_KEY = 'voicebridge_history_v2';
const PHRASES_KEY = 'voicebridge_phrases_v2';
const ONBOARDED_KEY = 'voicebridge_onboarded_v2';

export const DEFAULT_SETTINGS = {
  theme: 'calm',
  textSize: 'normal',
  reduceMotion: false,
  dwell: false,
  rate: 0.95,
  pitch: 1,
  autoSpeak: true,
  highlight: true,
  voiceByLang: {},
  largeButtons: false,
  highContrast: false,
};

const SEED_PHRASES = [
  {
    id: 'seed-thanks-en',
    text: 'Thank you for helping me.',
    label: 'Thank you',
    emoji: '🙏',
    lang: 'en',
    pinned: true,
    sample: true,
    createdAt: 1,
  },
  {
    id: 'seed-love-en',
    text: 'I love you.',
    label: 'I love you',
    emoji: '❤️',
    lang: 'en',
    pinned: false,
    sample: true,
    createdAt: 2,
  },
  {
    id: 'seed-thanks-hi',
    text: 'मेरी मदद के लिए धन्यवाद।',
    label: 'धन्यवाद',
    emoji: '🙏',
    lang: 'hi',
    pinned: true,
    sample: true,
    createdAt: 3,
  },
  {
    id: 'seed-love-hi',
    text: 'मुझे आपसे बहुत प्यार है।',
    label: 'प्यार',
    emoji: '❤️',
    lang: 'hi',
    pinned: false,
    sample: true,
    createdAt: 4,
  },
  {
    id: 'seed-thanks-mr',
    text: 'माझी मदत केल्याबद्दल धन्यवाद.',
    label: 'धन्यवाद',
    emoji: '🙏',
    lang: 'mr',
    pinned: true,
    sample: true,
    createdAt: 5,
  },
  {
    id: 'seed-love-mr',
    text: 'मला तुमच्यावर खूप प्रेम आहे.',
    label: 'प्रेम',
    emoji: '❤️',
    lang: 'mr',
    pinned: false,
    sample: true,
    createdAt: 6,
  },
];

function initialSettings() {
  const saved = loadJSON(SETTINGS_KEY, null);
  if (saved && typeof saved === 'object') {
    return { ...DEFAULT_SETTINGS, ...saved };
  }
  return { ...DEFAULT_SETTINGS };
}

function initialPhrases() {
  const saved = loadJSON(PHRASES_KEY, null);
  if (Array.isArray(saved)) return saved;
  saveJSON(PHRASES_KEY, SEED_PHRASES);
  return SEED_PHRASES;
}

function initialHistory() {
  const saved = loadJSON(HISTORY_KEY, []);
  return Array.isArray(saved) ? saved : [];
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [language, setLanguageState] = useState(getSavedLanguage);
  const [settings, setSettings] = useState(initialSettings);
  const [phrases, setPhrases] = useState(initialPhrases);
  const [history, setHistory] = useState(initialHistory);
  const [onboarded, setOnboarded] = useState(() => loadFlag(ONBOARDED_KEY));
  const [voices, setVoices] = useState(() => tts.getVoices());
  const [online, setOnline] = useState(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine
  );
  const [speech, setSpeech] = useState({
    status: 'idle',
    text: '',
    lang: language,
    charIndex: -1,
    source: null,
    updatedAt: 0,
  });
  const [toastState, setToastState] = useState(null);

  const sessionRef = useRef(0);
  const toastTimerRef = useRef(null);

  useDwell(settings.dwell);

  // -------------------------------------------------------------------------
  // Translation
  // -------------------------------------------------------------------------
  const t = useCallback((key) => translate(language, key), [language]);

  const showToast = useCallback((message) => {
    if (!message) return;
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastState({ id: uid('toast'), message });
    toastTimerRef.current = setTimeout(() => setToastState(null), 2800);
  }, []);

  // -------------------------------------------------------------------------
  // Speech output
  // -------------------------------------------------------------------------
  const play = useCallback(
    (text, lang = language, options = {}) => {
      const clean = String(text || '').trim();
      if (!clean) return;
      if (!tts.isSpeechSupported()) {
        showToast(t('toast.speechUnsupported'));
        return;
      }

      const session = sessionRef.current + 1;
      sessionRef.current = session;

      setSpeech({
        status: 'speaking',
        text: clean,
        lang,
        charIndex: -1,
        source: options.source || 'manual',
        updatedAt: Date.now(),
      });

      tts.speak(clean, lang, {
        rate: settings.rate,
        pitch: settings.pitch,
        voiceURI: settings.voiceByLang?.[lang],
        onStart: () => {
          if (sessionRef.current !== session) return;
          setSpeech((prev) => ({ ...prev, status: 'speaking' }));
        },
        onBoundary: (charIndex) => {
          if (sessionRef.current !== session) return;
          setSpeech((prev) =>
            prev.status === 'speaking' ? { ...prev, charIndex } : prev
          );
        },
        onEnd: () => {
          if (sessionRef.current !== session) return;
          setSpeech((prev) => ({ ...prev, status: 'idle', charIndex: -1 }));
        },
        onError: (error) => {
          if (sessionRef.current !== session) return;
          setSpeech((prev) => ({ ...prev, status: 'idle', charIndex: -1 }));
          if (error === 'unsupported') showToast(t('toast.speechUnsupported'));
        },
      });
    },
    [language, settings.rate, settings.pitch, settings.voiceByLang, showToast, t]
  );

  const stopSpeech = useCallback(() => {
    sessionRef.current += 1;
    tts.cancel();
    setSpeech((prev) => ({ ...prev, status: 'idle', charIndex: -1 }));
  }, []);

  const pauseSpeech = useCallback(() => {
    tts.pause();
    setSpeech((prev) =>
      prev.status === 'speaking' ? { ...prev, status: 'paused' } : prev
    );
  }, []);

  const resumeSpeech = useCallback(() => {
    tts.resume();
    setSpeech((prev) =>
      prev.status === 'paused' ? { ...prev, status: 'speaking' } : prev
    );
  }, []);

  const dismissSpeech = useCallback(() => {
    stopSpeech();
    setSpeech({
      status: 'idle',
      text: '',
      lang: language,
      charIndex: -1,
      source: null,
      updatedAt: Date.now(),
    });
  }, [language, stopSpeech]);

  // -------------------------------------------------------------------------
  // History
  // -------------------------------------------------------------------------
  const addHistory = useCallback((entry) => {
    setHistory((prev) => {
      const last = prev[0];
      // Merge repeated taps of the same message within a few seconds.
      if (
        last &&
        last.text === entry.text &&
        last.lang === entry.lang &&
        Date.now() - last.at < 4000
      ) {
        const merged = { ...last, at: Date.now() };
        return [merged, ...prev.slice(1)];
      }
      return [entry, ...prev].slice(0, 400);
    });
  }, []);

  const say = useCallback(
    (text, options = {}) => {
      const clean = String(text || '').trim();
      if (!clean) {
        showToast(t('toast.cannotSpeak'));
        return null;
      }

      const lang = options.language || language;
      const forceSpeak =
        options.forceSpeak !== undefined ? options.forceSpeak : settings.autoSpeak;

      const entry = {
        id: uid('msg'),
        text: clean,
        lang,
        at: Date.now(),
        source: options.source || 'custom',
        icon: options.icon || '',
        label: options.label || '',
        tileId: options.tileId || null,
        starred: false,
      };

      addHistory(entry);

      if (forceSpeak) {
        play(clean, lang, { source: options.source });
      } else {
        sessionRef.current += 1;
        tts.cancel();
        setSpeech({
          status: 'idle',
          text: clean,
          lang,
          charIndex: -1,
          source: options.source || 'custom',
          updatedAt: Date.now(),
        });
      }

      return entry;
    },
    [addHistory, language, play, settings.autoSpeak, showToast, t]
  );

  const repeatLast = useCallback(() => {
    if (speech.text) {
      play(speech.text, speech.lang, { source: speech.source });
      return;
    }
    const last = history[0];
    if (last) {
      play(last.text, last.lang, { source: last.source });
    } else {
      showToast(t('toast.cannotSpeak'));
    }
  }, [history, play, showToast, speech.lang, speech.source, speech.text, t]);

  const deleteHistory = useCallback((id) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toggleStar = useCallback((id) => {
    setHistory((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, starred: !item.starred } : item
      )
    );
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    showToast(translate(language, 'toast.historyCleared'));
  }, [language, showToast]);

  // -------------------------------------------------------------------------
  // Phrases
  // -------------------------------------------------------------------------
  const addPhrase = useCallback(
    (data) => {
      const text = String(data?.text || '').trim();
      if (!text) return null;
      const entry = {
        id: uid('phrase'),
        text,
        label: String(data.label || text).trim(),
        emoji: data.emoji || '💬',
        lang: data.lang || language,
        pinned: Boolean(data.pinned),
        sample: false,
        createdAt: Date.now(),
      };
      setPhrases((prev) => [entry, ...prev]);
      showToast(t('toast.phraseSaved'));
      return entry;
    },
    [language, showToast, t]
  );

  const updatePhrase = useCallback((id, patch) => {
    setPhrases((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  }, []);

  const deletePhrase = useCallback(
    (id) => {
      setPhrases((prev) => prev.filter((item) => item.id !== id));
      showToast(t('toast.deleted'));
    },
    [showToast, t]
  );

  // -------------------------------------------------------------------------
  // Settings / language
  // -------------------------------------------------------------------------
  const updateSetting = useCallback((key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }, []);

  const setVoiceForLanguage = useCallback((lang, voiceURI) => {
    setSettings((prev) => ({
      ...prev,
      voiceByLang: { ...prev.voiceByLang, [lang]: voiceURI || '' },
    }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings({ ...DEFAULT_SETTINGS });
    showToast(t('toast.reset'));
  }, [showToast, t]);

  const setLanguage = useCallback((code) => {
    if (!LANGUAGES.some((l) => l.code === code)) return;
    setLanguageState(code);
    saveLanguage(code);
    sessionRef.current += 1;
    tts.cancel();
    setSpeech((prev) => ({ ...prev, status: 'idle', charIndex: -1 }));
  }, []);

  const completeOnboarding = useCallback(() => {
    saveFlag(ONBOARDED_KEY, true);
    setOnboarded(true);
  }, []);

  // -------------------------------------------------------------------------
  // Backup / restore
  // -------------------------------------------------------------------------
  const copyText = useCallback(
    async (text) => {
      const value = String(text || '');
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        showToast(t('toast.copied'));
        return;
      } catch (_) {
        /* fall back below */
      }
      try {
        const area = document.createElement('textarea');
        area.value = value;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
        showToast(t('toast.copied'));
      } catch (_) {
        showToast(t('toast.invalid'));
      }
    },
    [showToast, t]
  );

  const exportData = useCallback(
    () => ({
      app: 'VoiceBridge',
      version: 2,
      exportedAt: new Date().toISOString(),
      language,
      settings,
      phrases,
      history,
    }),
    [history, language, phrases, settings]
  );

  const importData = useCallback(
    (data) => {
      if (!data || typeof data !== 'object') return false;
      if (!Array.isArray(data.phrases) || !Array.isArray(data.history)) return false;

      if (data.settings && typeof data.settings === 'object') {
        setSettings({ ...DEFAULT_SETTINGS, ...data.settings });
      }
      if (typeof data.language === 'string' && LANGUAGES.some((l) => l.code === data.language)) {
        setLanguageState(data.language);
        saveLanguage(data.language);
      }

      setPhrases(
        data.phrases
          .filter((p) => p && typeof p.text === 'string')
          .slice(0, 500)
          .map((p) => ({ ...p, id: p.id || uid('phrase') }))
      );
      setHistory(
        data.history
          .filter((h) => h && typeof h.text === 'string')
          .slice(0, 400)
          .map((h) => ({ ...h, id: h.id || uid('msg') }))
      );

      showToast(t('toast.imported'));
      return true;
    },
    [showToast, t]
  );

  // -------------------------------------------------------------------------
  // Effects
  // -------------------------------------------------------------------------
  useEffect(() => {
    tts.preloadVoices();
    const unsubscribe = tts.onVoicesChanged(setVoices);
    const timer = setTimeout(() => setVoices(tts.getVoices()), 500);
    return () => {
      unsubscribe();
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme    = settings.theme;
    root.dataset.text     = settings.textSize;
    root.dataset.motion   = settings.reduceMotion ? 'reduce' : 'full';
    root.dataset.large    = settings.largeButtons ? 'on' : 'off';
    root.dataset.contrast = settings.highContrast ? 'on' : 'off';
    root.lang = language;
    saveJSON(SETTINGS_KEY, settings);
  }, [language, settings]);

  useEffect(() => {
    saveJSON(HISTORY_KEY, history);
  }, [history]);

  useEffect(() => {
    saveJSON(PHRASES_KEY, phrases);
  }, [phrases]);

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(
    () => () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      tts.cancel();
    },
    []
  );

  const value = {
    languages: LANGUAGES,
    language,
    setLanguage,
    t,
    settings,
    updateSetting,
    setVoiceForLanguage,
    resetSettings,
    voices,
    online,
    speech,
    say,
    play,
    stopSpeech,
    pauseSpeech,
    resumeSpeech,
    repeatLast,
    dismissSpeech,
    history,
    addHistory,
    deleteHistory,
    toggleStar,
    clearHistory,
    phrases,
    addPhrase,
    updatePhrase,
    deletePhrase,
    copyText,
    exportData,
    importData,
    onboarding: {
      onboarded,
      complete: completeOnboarding,
    },
    toast: {
      state: toastState,
      show: showToast,
      clear: () => setToastState(null),
    },
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProvider');
  return context;
}
