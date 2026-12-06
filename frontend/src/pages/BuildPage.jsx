import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import {
  WORD_GROUPS,
  WORDS,
  getSuggestions,
  getWord,
  joinTokens,
} from '../data/words.js';
import { buildSentence } from '../utils/sentenceEngine.js';
import { useSpeechRecognition } from '../hooks/useSpeech.js';
import Icon from '../components/Icons.jsx';

const EXAMPLES = {
  en: ['water plz', 'pain in stomach', 'call mummy', 'I want to go home', 'I am tired', 'thank you'],
  hi: ['पानी चाहिए', 'पेट में दर्द', 'मम्मी को बुलाओ', 'मुझे घर जाना है', 'मैं थका हूँ', 'धन्यवाद'],
  mr: ['पाणी हवे', 'पोटात वेदना', 'आईला बोलवा', 'मला घरी जायचे आहे', 'मला थकवा आहे', 'धन्यवाद'],
};

export default function BuildPage() {
  const { t, language, say, addPhrase, copyText, toast, settings } = useApp();
  const [tokens, setTokens] = useState([]);
  const [group, setGroup] = useState('core');
  const [input, setInput] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const {
    transcript,
    isListening,
    error,
    start,
    stop,
    resetError,
    isSupported,
  } = useSpeechRecognition(language);

  useEffect(() => {
    if (transcript) setInput(transcript);
  }, [transcript]);

  useEffect(() => {
    if (!error) return;
    const key =
      error === 'not-allowed'
        ? 'toast.micDenied'
        : error === 'no-speech'
          ? 'toast.micNoSpeech'
          : 'toast.micError';
    toast.show(t(key));
    resetError();
  }, [error, resetError, t, toast]);

  useEffect(() => {
    setResult(null);
  }, [language]);

  const words = useMemo(
    () => WORDS.filter((word) => word.group === group),
    [group]
  );

  const suggestions = useMemo(
    () => getSuggestions(tokens).map((id) => getWord(id)).filter(Boolean),
    [tokens]
  );

  const sentence = useMemo(() => joinTokens(tokens, language), [tokens, language]);

  const addToken = (id) => {
    setTokens((prev) => [...prev, id]);
  };

  const removeToken = (index) => {
    setTokens((prev) => prev.filter((_, i) => i !== index));
  };

  const speakTokens = () => {
    if (!tokens.length) {
      toast.show(t('build.needWords'));
      return;
    }
    say(sentence, {
      source: 'build',
      icon: '🧩',
      label: sentence.slice(0, 60),
      forceSpeak: true,
    });
  };

  const saveTokens = () => {
    if (!tokens.length) {
      toast.show(t('build.needWords'));
      return;
    }
    addPhrase({
      text: sentence,
      label: sentence.replace(/[.।]$/, '').slice(0, 60),
      emoji: '🧩',
      lang: language,
      pinned: false,
    });
  };

  const handleMic = () => {
    if (!isSupported) {
      toast.show(t('build.micUnsupported'));
      return;
    }
    if (isListening) stop();
    else start();
  };

  const makeSentence = async () => {
    const clean = input.trim();
    if (!clean) {
      toast.show(t('build.needWords'));
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const built = await buildSentence(clean, language);
      setResult(built);
      if (built.text) {
        say(built.text, {
          source: 'ai',
          icon: '✨',
          label: clean.slice(0, 60),
          forceSpeak: settings.autoSpeak,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const speakResult = () => {
    if (!result?.text) return;
    say(result.text, { source: 'ai', icon: '✨', forceSpeak: true });
  };

  const saveResult = () => {
    if (!result?.text) return;
    addPhrase({
      text: result.text,
      label: result.text.replace(/[.।]$/, '').slice(0, 60),
      emoji: '✨',
      lang: result.language,
      pinned: false,
    });
  };

  const examples = EXAMPLES[language] || EXAMPLES.en;
  const sourceLabel =
    result?.source === 'gemini' ? t('build.onlineAI') : t('build.offlineAI');

  return (
    <div className="page-stack">
      <header className="page-head">
        <div>
          <span className="eyebrow eyebrow--dot">
            <Icon name="sparkles" size={14} />
            {t('build.offlineAI')}
          </span>
          <h1>{t('build.title')}</h1>
          <p>{t('build.subtitle')}</p>
        </div>
        <div className="page-head__aside">
          <span className="soft-pill">
            <Icon name="wifi" size={15} />
            {t('app.offline')}
          </span>
        </div>
      </header>

      <section className="surface sentence-card">
        <div className="section-line">
          <h2 className="section-title">{t('build.yourSentence')}</h2>
          <span className="section-hint">{t('build.tapTokenHint')}</span>
        </div>

        {tokens.length ? (
          <div className="sentence-strip" aria-live="polite">
            {tokens.map((id, index) => {
              const word = getWord(id);
              if (!word) return null;
              return (
                <button
                  key={`${id}-${index}`}
                  type="button"
                  className="sentence-token"
                  onClick={() => removeToken(index)}
                  aria-label={`${word.label[language]} — ${t('common.remove')}`}
                >
                  {word.label[language] || word.label.en}
                  <span className="sentence-token__x" aria-hidden="true">
                    <Icon name="close" size={12} strokeWidth={2.4} />
                  </span>
                </button>
              );
            })}
            <span className="sentence-strip__end" aria-hidden="true">
              |
            </span>
          </div>
        ) : (
          <div className="sentence-strip sentence-strip--empty">
            <span className="sentence-strip__placeholder">{t('build.empty')}</span>
          </div>
        )}

        <div className="sentence-actions">
          <button
            type="button"
            className="btn btn--primary"
            onClick={speakTokens}
            disabled={!tokens.length}
          >
            <Icon name="speaker" size={18} />
            {t('build.speakIt')}
          </button>
          <button
            type="button"
            className="btn btn--soft"
            onClick={saveTokens}
            disabled={!tokens.length}
          >
            <Icon name="phrases" size={17} />
            {t('build.savePhrase')}
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => setTokens([])}
            disabled={!tokens.length}
          >
            <Icon name="close" size={16} />
            {t('build.clearStrip')}
          </button>
        </div>

        <p className="field-hint">{t('build.emptyHint')}</p>
      </section>

      <div className="build-grid">
        <section className="surface build-words">
          <div className="section-line">
            <h2 className="section-title">{t('build.wordBank')}</h2>
          </div>

          <div className="word-groups" role="group" aria-label={t('build.wordBank')}>
            {WORD_GROUPS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`category-chip ${group === item.id ? 'is-active' : ''}`}
                onClick={() => setGroup(item.id)}
                aria-pressed={group === item.id}
              >
                <span aria-hidden="true">{item.icon}</span>
                {t(item.labelKey)}
              </button>
            ))}
          </div>

          <div className="word-grid">
            {words.map((word) => (
              <button
                key={word.id}
                type="button"
                className="word-chip"
                onClick={() => addToken(word.id)}
              >
                <span>{word.label[language] || word.label.en}</span>
                <Icon name="plus" size={14} strokeWidth={2.4} />
              </button>
            ))}
          </div>

          <div className="suggest-row">
            <span className="suggest-row__label">{t('build.suggestions')}</span>
            <div className="suggest-chips">
              {suggestions.map((word) => (
                <button
                  key={word.id}
                  type="button"
                  className="suggest-chip"
                  onClick={() => addToken(word.id)}
                >
                  {word.label[language] || word.label.en}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="surface build-ai">
          <div className="section-line">
            <h2 className="section-title">{t('build.typeOrSpeak')}</h2>
            <span className="section-hint">{t('build.localNote')}</span>
          </div>

          <label className="sr-only" htmlFor="smart-input">
            {t('build.typeOrSpeak')}
          </label>
          <textarea
            id="smart-input"
            className="textarea"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={t('build.placeholder')}
            rows={3}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
                event.preventDefault();
                makeSentence();
              }
            }}
          />

          <div className="composer-actions">
            <button
              type="button"
              className={`mic-btn ${isListening ? 'is-listening' : ''}`}
              onClick={handleMic}
              aria-pressed={isListening}
            >
              <Icon name={isListening ? 'stop' : 'mic'} size={19} filled={isListening} />
              <span>{isListening ? t('build.listening') : t('build.voiceInput')}</span>
              {isListening && <span className="mic-btn__pulse" aria-hidden="true" />}
            </button>

            <button
              type="button"
              className="btn btn--primary"
              onClick={makeSentence}
              disabled={loading}
            >
              <Icon name="sparkles" size={18} />
              {loading ? t('build.thinking') : t('build.makeSentence')}
            </button>
          </div>

          {loading && (
            <div className="thinking-card" role="status">
              <span className="thinking-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
              {t('build.thinking')}
            </div>
          )}

          {result && !loading && (
            <div className="result-card">
              <div className="result-card__head">
                <span className="result-card__label">{t('build.resultTitle')}</span>
                <span className={`source-badge ${result.source === 'gemini' ? 'is-online' : ''}`}>
                  <Icon name={result.source === 'gemini' ? 'wifi' : 'shield'} size={13} />
                  {sourceLabel}
                </span>
              </div>

              <p className="result-card__text">{result.text}</p>

              {result.intents?.length > 0 && (
                <div className="intent-chips">
                  <span className="intent-chips__label">{t('build.understanding')}</span>
                  {result.intents.map((intent, index) => (
                    <span className="intent-chip" key={`${intent.label}-${index}`}>
                      <span aria-hidden="true">{intent.emoji}</span>
                      {intent.label}
                    </span>
                  ))}
                </div>
              )}

              <div className="confidence">
                <div className="confidence__top">
                  <span>{t('build.confidence')}</span>
                  <strong>{Math.round(result.confidence || 0)}%</strong>
                </div>
                <div className="confidence__track">
                  <span style={{ width: `${Math.round(result.confidence || 0)}%` }} />
                </div>
              </div>

              <div className="result-card__actions">
                <button type="button" className="btn btn--primary" onClick={speakResult}>
                  <Icon name="speaker" size={18} />
                  {t('build.speakResult')}
                </button>
                <button type="button" className="btn btn--soft" onClick={saveResult}>
                  <Icon name="phrases" size={17} />
                  {t('build.savePhrase')}
                </button>
                <button
                  type="button"
                  className="icon-btn icon-btn--ghost"
                  onClick={() => copyText(result.text)}
                  aria-label={t('common.copy')}
                  title={t('common.copy')}
                >
                  <Icon name="copy" size={18} />
                </button>
                <button
                  type="button"
                  className="icon-btn icon-btn--ghost"
                  onClick={() => {
                    setResult(null);
                    setInput('');
                  }}
                  aria-label={t('build.newSentence')}
                  title={t('build.newSentence')}
                >
                  <Icon name="close" size={18} />
                </button>
              </div>
            </div>
          )}

          {!result && !loading && (
            <div className="examples">
              <span className="examples__label">{t('build.examples')}</span>
              <div className="examples__chips">
                {examples.map((example) => (
                  <button
                    key={example}
                    type="button"
                    className="example-chip"
                    onClick={() => {
                      setInput(example);
                      setResult(null);
                    }}
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
