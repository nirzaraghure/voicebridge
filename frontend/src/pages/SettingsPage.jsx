import React, { useRef, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import Icon from '../components/Icons.jsx';
import Switch from '../components/Switch.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { downloadBackup, readBackupFile } from '../utils/backup.js';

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

export default function SettingsPage() {
  const {
    t,
    language,
    setLanguage,
    languages,
    settings,
    updateSetting,
    setVoiceForLanguage,
    resetSettings,
    voices,
    play,
    history,
    clearHistory,
    exportData,
    importData,
    toast,
  } = useApp();

  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef(null);

  const activeLanguage = languages.find((item) => item.code === language) || languages[0];
  const base = activeLanguage.locale.slice(0, 2).toLowerCase();
  const langVoices = voices.filter((voice) =>
    voice.lang?.toLowerCase().startsWith(base)
  );
  const voiceValue = settings.voiceByLang?.[language] || '';

  const ratePercent = ((settings.rate - 0.6) / 0.8) * 100;
  const pitchPercent = ((settings.pitch - 0.8) / 0.4) * 100;

  const handleExport = () => {
    downloadBackup(exportData());
    toast.show(t('toast.exported'));
  };

  const handleImport = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const data = await readBackupFile(file);
      const ok = importData(data);
      if (!ok) toast.show(t('toast.invalid'));
    } catch (_) {
      toast.show(t('toast.invalid'));
    }
  };

  return (
    <div className="page-stack">
      <header className="page-head">
        <div>
          <span className="eyebrow eyebrow--dot">
            <Icon name="settings" size={14} />
            {t('app.version')}
          </span>
          <h1>{t('settings.title')}</h1>
          <p>{t('settings.subtitle')}</p>
        </div>
        <div className="page-head__aside">
          <span className="soft-pill">
            <Icon name="shield" size={15} />
            {t('settings.privacy')}
          </span>
        </div>
      </header>

      <div className="settings-grid">
        <section className="surface settings-section">
          <div className="settings-section__head">
            <span className="settings-icon settings-icon--teal">
              <Icon name="globe" size={19} />
            </span>
            <div>
              <h2>{t('settings.language')}</h2>
              <p>{t('settings.langHint')}</p>
            </div>
          </div>

          <div className="language-grid language-grid--compact">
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
        </section>

        <section className="surface settings-section">
          <div className="settings-section__head">
            <span className="settings-icon settings-icon--coral">
              <Icon name="speaker" size={19} />
            </span>
            <div>
              <h2>{t('settings.voice')}</h2>
              <p>{t('settings.voiceHint')}</p>
            </div>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="voice-select">
              {t('settings.voice')}
            </label>
            <select
              id="voice-select"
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
            {!langVoices.length && <p className="field-hint">{t('settings.noVoice')}</p>}
          </div>

          <button
            type="button"
            className="btn btn--soft btn--block"
            onClick={() => play(t('settings.sampleSentence'), language, { source: 'preview' })}
          >
            <Icon name="speaker" size={18} />
            {t('settings.testVoice')}
          </button>

          <div className="range-field">
            <div className="range-field__top">
              <span className="field-label">{t('settings.rate')}</span>
              <strong>{Math.round(settings.rate * 100)}%</strong>
            </div>
            <input
              type="range"
              min="0.6"
              max="1.4"
              step="0.05"
              value={settings.rate}
              onChange={(event) => updateSetting('rate', Number(event.target.value))}
              style={{ '--level': `${ratePercent}%` }}
              aria-label={t('settings.rate')}
            />
          </div>

          <div className="range-field">
            <div className="range-field__top">
              <span className="field-label">{t('settings.pitch')}</span>
              <strong>{Number(settings.pitch || 1).toFixed(2)}</strong>
            </div>
            <input
              type="range"
              min="0.8"
              max="1.2"
              step="0.05"
              value={settings.pitch}
              onChange={(event) => updateSetting('pitch', Number(event.target.value))}
              style={{ '--level': `${pitchPercent}%` }}
              aria-label={t('settings.pitch')}
            />
          </div>

          <div className="setting-row">
            <div>
              <strong>{t('settings.autoSpeak')}</strong>
              <p>{t('settings.autoSpeakHint')}</p>
            </div>
            <Switch
              checked={settings.autoSpeak}
              onChange={(value) => updateSetting('autoSpeak', value)}
              label={t('settings.autoSpeak')}
            />
          </div>

          <div className="setting-row">
            <div>
              <strong>{t('settings.highlight')}</strong>
              <p>{t('settings.highlightHint')}</p>
            </div>
            <Switch
              checked={settings.highlight}
              onChange={(value) => updateSetting('highlight', value)}
              label={t('settings.highlight')}
            />
          </div>
        </section>

        <section className="surface settings-section">
          <div className="settings-section__head">
            <span className="settings-icon settings-icon--violet">
              <Icon name="sparkles" size={19} />
            </span>
            <div>
              <h2>{t('settings.appearance')}</h2>
              <p>{t('settings.appearanceHint')}</p>
            </div>
          </div>

          <div className="field">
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

          <div className="field">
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

          <div className="setting-row">
            <div>
              <strong>{t('settings.motion')}</strong>
              <p>{t('settings.motionHint')}</p>
            </div>
            <Switch
              checked={settings.reduceMotion}
              onChange={(value) => updateSetting('reduceMotion', value)}
              label={t('settings.motion')}
            />
          </div>

          <div className="setting-row">
            <div>
              <strong>{t('settings.dwell')}</strong>
              <p>{t('settings.dwellHint')}</p>
            </div>
            <Switch
              checked={settings.dwell}
              onChange={(value) => updateSetting('dwell', value)}
              label={t('settings.dwell')}
            />
          </div>

          {/* ── Accessibility extras ── */}
          <div className="setting-row setting-row--highlight">
            <div>
              <strong>🔡 Large Buttons</strong>
              <p>Makes all picture buttons and tiles extra large — easier to tap.</p>
            </div>
            <Switch
              checked={!!settings.largeButtons}
              onChange={(value) => updateSetting('largeButtons', value)}
              label="Large Buttons"
            />
          </div>

          <div className="setting-row setting-row--highlight">
            <div>
              <strong>⚡ High Contrast</strong>
              <p>Bold borders and bright text — easier to see in any lighting.</p>
            </div>
            <Switch
              checked={!!settings.highContrast}
              onChange={(value) => updateSetting('highContrast', value)}
              label="High Contrast"
            />
          </div>
        </section>

        <section className="surface settings-section">
          <div className="settings-section__head">
            <span className="settings-icon settings-icon--amber">
              <Icon name="shield" size={19} />
            </span>
            <div>
              <h2>{t('settings.data')}</h2>
              <p>{t('settings.dataHint')}</p>
            </div>
          </div>

          <div className="data-actions">
            <button type="button" className="btn btn--soft" onClick={handleExport}>
              <Icon name="download" size={17} />
              {t('settings.export')}
            </button>
            <button type="button" className="btn btn--soft" onClick={() => fileRef.current?.click()}>
              <Icon name="upload" size={17} />
              {t('settings.import')}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImport}
              hidden
            />
          </div>

          <div className="danger-zone">
            <button
              type="button"
              className="btn btn--ghost btn--danger-text"
              onClick={() => setConfirmClear(true)}
              disabled={!history.length}
            >
              <Icon name="trash" size={16} />
              {t('settings.clearHistory')}
            </button>
            <button
              type="button"
              className="btn btn--ghost btn--danger-text"
              onClick={() => setConfirmReset(true)}
            >
              <Icon name="repeat" size={16} />
              {t('settings.reset')}
            </button>
          </div>
        </section>

        <section className="surface settings-section settings-section--about">
          <div className="about-card">
            <span className="about-card__mark" aria-hidden="true">
              <Icon name="speaker" size={26} />
            </span>
            <div className="about-card__text">
              <h2>{t('app.name')}</h2>
              <p>{t('app.tagline')}</p>
            </div>
            <span className="mini-badge">{t('app.version')}</span>
          </div>

          <ul className="about-facts">
            <li>
              <Icon name="shield" size={17} />
              <span>{t('settings.offlineNote')}</span>
            </li>
            <li>
              <Icon name="users" size={17} />
              <span>{t('settings.madeBy')}</span>
            </li>
            <li>
              <Icon name="download" size={17} />
              <span>{t('settings.installHint')}</span>
            </li>
          </ul>
        </section>
      </div>

      {confirmClear && (
        <ConfirmDialog
          title={t('confirm.clearHistory')}
          message={t('history.clearConfirm')}
          confirmLabel={t('history.clearAll')}
          onCancel={() => setConfirmClear(false)}
          onConfirm={() => {
            clearHistory();
            setConfirmClear(false);
          }}
        />
      )}

      {confirmReset && (
        <ConfirmDialog
          title={t('confirm.reset')}
          message={t('settings.resetConfirm')}
          confirmLabel={t('settings.reset')}
          onCancel={() => setConfirmReset(false)}
          onConfirm={() => {
            resetSettings();
            setConfirmReset(false);
          }}
        />
      )}
    </div>
  );
}
