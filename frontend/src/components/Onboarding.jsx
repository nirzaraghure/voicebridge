import React, { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import Icon from './Icons.jsx';

const THEMES = [
  { id: 'calm', key: 'settings.theme.calm', swatch: ['#f7f3ea', '#0f766e', '#e07a5f'] },
  { id: 'midnight', key: 'settings.theme.midnight', swatch: ['#111827', '#5eead4', '#f0a98a'] },
  { id: 'contrast', key: 'settings.theme.contrast', swatch: ['#000000', '#ffe600', '#ffffff'] },
];

const SIZES = [
  { id: 'compact', key: 'settings.size.compact' },
  { id: 'normal', key: 'settings.size.normal' },
  { id: 'large', key: 'settings.size.large' },
  { id: 'xl', key: 'settings.size.xl' },
];

export default function Onboarding() {
  const {
    t,
    languages,
    language,
    setLanguage,
    settings,
    updateSetting,
    setVoiceForLanguage,
    voices,
    play,
    onboarding,
  } = useApp();
  const [step, setStep] = useState(0);

  const activeLanguage = languages.find((l) => l.code === language) || languages[0];
  const langVoices = voices.filter((voice) =>
    voice.lang?.toLowerCase().startsWith(activeLanguage.locale.slice(0, 2).toLowerCase())
  );
  const voiceValue = settings.voiceByLang?.[language] || '';

  const finish = () => onboarding.complete();

  return (
    <div className="modal-backdrop onboarding-backdrop">
      <div
        className="modal modal--lg onboarding"
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-title"
      >
        <div className="onboarding__body">
          {step === 0 && (
            <div className="onboarding__step">
              <div className="onboarding__hero">
                <div className="onboarding__logo" aria-hidden="true">
                  <span className="onboarding__ring" />
                  <span className="onboarding__ring onboarding__ring--two" />
                  <Icon name="speaker" size={38} strokeWidth={2} />
                </div>
                <span className="eyebrow">{t('app.freeForever')}</span>
                <h1 id="onboarding-title">{t('onboarding.welcome')}</h1>
                <p>{t('onboarding.intro')}</p>
              </div>

              <ul className="onboarding__features">
                <li>
                  <span className="feature-icon feature-icon--teal">
                    <Icon name="talk" size={19} />
                  </span>
                  <span>{t('onboarding.feature1')}</span>
                </li>
                <li>
                  <span className="feature-icon feature-icon--coral">
                    <Icon name="globe" size={19} />
                  </span>
                  <span>{t('onboarding.feature2')}</span>
                </li>
                <li>
                  <span className="feature-icon feature-icon--violet">
                    <Icon name="shield" size={19} />
                  </span>
                  <span>{t('onboarding.feature3')}</span>
                </li>
              </ul>
            </div>
          )}

          {step === 1 && (
            <div className="onboarding__step">
              <div className="onboarding__heading">
                <span className="eyebrow">{t('onboarding.step2')}</span>
                <h1 id="onboarding-title">{t('onboarding.chooseLanguage')}</h1>
                <p>{t('onboarding.languageHint')}</p>
              </div>

              <div className="language-grid">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    className={`language-card ${lang.code === language ? 'is-active' : ''}`}
                    onClick={() => setLanguage(lang.code)}
                    aria-pressed={lang.code === language}
                  >
                    <span className="language-card__flag" aria-hidden="true">
                      {lang.flag}
                    </span>
                    <span className="language-card__native">{lang.nativeLabel}</span>
                    <span className="language-card__label">{lang.label}</span>
                    {lang.code === language && (
                      <span className="language-card__check">
                        <Icon name="check" size={15} strokeWidth={2.7} />
                      </span>
                    )}
                  </button>
                ))}
              </div>

              <div className="onboarding__voice">
                <label htmlFor="onboarding-voice">
                  <span className="field-label">{t('onboarding.voice')}</span>
                  <select
                    id="onboarding-voice"
                    className="select"
                    value={voiceValue}
                    onChange={(event) => setVoiceForLanguage(language, event.target.value)}
                  >
                    <option value="">{t('settings.voiceDefault')}</option>
                    {langVoices.map((voice) => (
                      <option key={voice.voiceURI} value={voice.voiceURI}>
                        {voice.name} ({voice.lang})
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  type="button"
                  className="btn btn--soft"
                  onClick={() => play(activeLanguage.sample, language, { source: 'preview' })}
                >
                  <Icon name="speaker" size={18} />
                  {t('onboarding.testVoice')}
                </button>
                <p className="field-hint">{t('onboarding.voiceHint')}</p>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="onboarding__step">
              <div className="onboarding__heading">
                <span className="eyebrow">{t('onboarding.step3')}</span>
                <h1 id="onboarding-title">{t('onboarding.comfort')}</h1>
                <p>{t('onboarding.comfortIntro')}</p>
              </div>

              <div className="onboarding__group">
                <span className="field-label">{t('settings.theme')}</span>
                <div className="theme-grid">
                  {THEMES.map((theme) => (
                    <button
                      key={theme.id}
                      type="button"
                      className={`theme-card ${settings.theme === theme.id ? 'is-active' : ''}`}
                      onClick={() => updateSetting('theme', theme.id)}
                      aria-pressed={settings.theme === theme.id}
                    >
                      <span className="theme-card__preview" aria-hidden="true">
                        {theme.swatch.map((color) => (
                          <span key={color} style={{ background: color }} />
                        ))}
                      </span>
                      <span>{t(theme.key)}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="onboarding__group">
                <span className="field-label">{t('settings.textSize')}</span>
                <div className="segmented">
                  {SIZES.map((size) => (
                    <button
                      key={size.id}
                      type="button"
                      className={`segmented__btn ${settings.textSize === size.id ? 'is-active' : ''}`}
                      onClick={() => updateSetting('textSize', size.id)}
                      aria-pressed={settings.textSize === size.id}
                    >
                      {t(size.key)}
                    </button>
                  ))}
                </div>
              </div>

              <p className="onboarding__note">
                <Icon name="info" size={17} />
                {t('settings.dataHint')}
              </p>
            </div>
          )}
        </div>

        <div className="onboarding__footer">
          <div className="onboarding__dots" aria-hidden="true">
            {[0, 1, 2].map((dot) => (
              <span key={dot} className={dot === step ? 'is-active' : ''} />
            ))}
          </div>

          <div className="onboarding__actions">
            {step === 0 ? (
              <button type="button" className="btn btn--ghost" onClick={finish}>
                {t('onboarding.skip')}
              </button>
            ) : (
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => setStep((value) => Math.max(0, value - 1))}
              >
                <Icon name="arrowLeft" size={17} />
                {t('onboarding.back')}
              </button>
            )}

            {step < 2 ? (
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => setStep((value) => value + 1)}
                data-autofocus
              >
                {t('onboarding.next')}
                <Icon name="arrowRight" size={17} />
              </button>
            ) : (
              <button type="button" className="btn btn--primary" onClick={finish} data-autofocus>
                <Icon name="speaker" size={18} />
                {t('onboarding.start')}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
