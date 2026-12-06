import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext.jsx';
import Icon from './Icons.jsx';

function highlighted(text, charIndex) {
  if (charIndex === null || charIndex === undefined || charIndex < 0) return text;
  let start = charIndex;
  let end = charIndex;
  while (start > 0 && !/\s/.test(text[start - 1])) start -= 1;
  while (end < text.length && !/\s/.test(text[end])) end += 1;
  return (
    <>
      {text.slice(0, start)}
      <mark className="speech-mark">{text.slice(start, end)}</mark>
      {text.slice(end)}
    </>
  );
}

export default function SpeechDock() {
  const {
    t,
    speech,
    settings,
    updateSetting,
    pauseSpeech,
    resumeSpeech,
    stopSpeech,
    repeatLast,
    play,
    copyText,
    dismissSpeech,
    languages,
  } = useApp();

  const lang = languages.find((l) => l.code === speech.lang) || languages[0];
  const isActive = speech.status === 'speaking' || speech.status === 'paused';
  const statusLabel =
    speech.status === 'speaking'
      ? t('speech.speaking')
      : speech.status === 'paused'
        ? t('speech.paused')
        : t('speech.last');

  const rate = settings.rate;
  const body = useMemo(
    () => highlighted(speech.text, settings.highlight ? speech.charIndex : -1),
    [speech.text, speech.charIndex, settings.highlight]
  );

  if (!speech.text) return null;

  const setRate = (next) => updateSetting('rate', Math.min(1.4, Math.max(0.6, next)));

  return (
    <section
      className={`speech-dock ${isActive ? 'is-active' : ''}`}
      aria-label={t('speech.last')}
    >
      <div className="speech-dock__inner">
        <div className="speech-dock__top">
          <div className="speech-dock__status">
            <span className={`speech-dock__pulse ${isActive ? 'is-live' : ''}`} aria-hidden="true" />
            <span role="status">{statusLabel}</span>
            <span className="speech-dock__lang">
              {lang.flag} {lang.nativeLabel}
            </span>
          </div>

          <div className="speech-dock__top-actions">
            <button
              type="button"
              className="icon-btn icon-btn--ghost icon-btn--sm"
              onClick={() => copyText(speech.text)}
              aria-label={t('speech.copy')}
              title={t('common.copy')}
            >
              <Icon name="copy" size={16} />
            </button>
            <button
              type="button"
              className="icon-btn icon-btn--ghost icon-btn--sm"
              onClick={dismissSpeech}
              aria-label={t('common.dismiss')}
              title={t('common.dismiss')}
            >
              <Icon name="close" size={17} />
            </button>
          </div>
        </div>

        <p className="speech-dock__text">{body}</p>

        <div className="speech-dock__controls">
          <button
            type="button"
            className="dock-btn dock-btn--main"
            onClick={() => {
              if (speech.status === 'speaking') pauseSpeech();
              else if (speech.status === 'paused') resumeSpeech();
              else play(speech.text, speech.lang, { source: speech.source });
            }}
            aria-label={
              speech.status === 'speaking'
                ? t('common.pause')
                : speech.status === 'paused'
                  ? t('common.resume')
                  : t('common.play')
            }
          >
            <Icon
              name={speech.status === 'speaking' ? 'pause' : 'play'}
              size={18}
              filled={speech.status !== 'speaking'}
            />
            <span>
              {speech.status === 'speaking'
                ? t('common.pause')
                : speech.status === 'paused'
                  ? t('common.resume')
                  : t('common.play')}
            </span>
          </button>

          <button
            type="button"
            className="dock-btn"
            onClick={repeatLast}
            aria-label={t('speech.repeat')}
          >
            <Icon name="repeat" size={18} />
            <span>{t('common.repeat')}</span>
          </button>

          <button
            type="button"
            className="dock-btn"
            onClick={stopSpeech}
            disabled={!isActive}
            aria-label={t('common.stop')}
          >
            <Icon name="stop" size={17} filled />
            <span>{t('common.stop')}</span>
          </button>

          <div className="dock-speed" aria-label={t('speech.speed')}>
            <button
              type="button"
              className="dock-speed__btn"
              onClick={() => setRate(rate - 0.05)}
              aria-label={t('speech.slower')}
              title={t('speech.slower')}
            >
              <Icon name="minus" size={14} strokeWidth={2.4} />
            </button>
            <span className="dock-speed__value">{Math.round(rate * 100)}%</span>
            <button
              type="button"
              className="dock-speed__btn"
              onClick={() => setRate(rate + 0.05)}
              aria-label={t('speech.faster')}
              title={t('speech.faster')}
            >
              <Icon name="plus" size={14} strokeWidth={2.4} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
