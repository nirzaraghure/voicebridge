import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import {
  BOARD_CATEGORIES,
  TILES,
  getTile,
  tileLabel,
  tileText,
} from '../data/board.js';
import { hexToRgba } from '../utils/storage.js';
import Icon from '../components/Icons.jsx';
import MoodTracker from '../components/MoodTracker.jsx';
import SentenceStarter from '../components/SentenceStarter.jsx';
import QuickPhrases from '../components/QuickPhrases.jsx';

const CORE_IDS = ['yes', 'no', 'more', 'stop', 'help', 'thanks'];

function greetingKey() {
  const h = new Date().getHours();
  if (h < 12) return 'home.morning';
  if (h < 17) return 'home.afternoon';
  return 'home.evening';
}

export default function TalkPage() {
  const { t, language, say, history, speech, phrases } = useApp();
  const [query,    setQuery]    = useState('');
  const [category, setCategory] = useState('all');
  const [section,  setSection]  = useState('board'); // board | mood | starters | phrases

  const needle = query.trim().toLowerCase();

  const filtered = useMemo(() => {
    return TILES.filter((tile) => {
      if (category !== 'all' && tile.category !== category) return false;
      if (!needle) return true;
      const haystack = [
        tile.label.en, tile.label.hi, tile.label.mr,
        tile.message.en, tile.message.hi, tile.message.mr,
        ...tile.keywords,
      ].join(' ').toLowerCase();
      return haystack.includes(needle);
    });
  }, [category, needle]);

  const recent = useMemo(() => {
    const seen  = new Set();
    const items = [];
    for (const entry of history) {
      if (!entry.text || seen.has(entry.text)) continue;
      seen.add(entry.text);
      items.push(entry);
      if (items.length >= 4) break;
    }
    return items;
  }, [history]);

  const coreTiles = CORE_IDS.map((id) => getTile(id)).filter(Boolean);
  const hasPhrases = phrases.some((p) => p.lang === language || p.lang === 'en');

  const speakTile = (tile) =>
    say(tileText(tile, language), {
      source: 'board',
      tileId: tile.id,
      icon:   tile.emoji,
      label:  tileLabel(tile, language),
      forceSpeak: true,
    });

  const activeText =
    speech.status === 'speaking' || speech.status === 'paused' ? speech.text : '';

  const SECTION_TABS = [
    { id: 'board',    emoji: '🖼️', label: { en: 'Picture Board', hi: 'चित्र बोर्ड', mr: 'चित्र बोर्ड' } },
    { id: 'starters', emoji: '⚡', label: { en: 'Quick Sentences', hi: 'तुरंत वाक्य', mr: 'त्वरित वाक्ये' } },
    { id: 'mood',     emoji: '🌈', label: { en: 'How I Feel', hi: 'मैं कैसा हूँ', mr: 'मला कसे वाटते' } },
    ...(hasPhrases
      ? [{ id: 'phrases', emoji: '💬', label: { en: 'My Phrases', hi: 'मेरे वाक्य', mr: 'माझी वाक्ये' } }]
      : []),
  ];

  return (
    <div className="page-stack">

      {/* ── Hero ── */}
      <section className="talk-hero">
        <div className="talk-hero__content">
          <span className="eyebrow eyebrow--dot">
            <span className="eyebrow__dot" />
            {t('home.badge')}
          </span>
          <h1 className="talk-hero__title">
            {t(greetingKey())}
            <span className="talk-hero__accent">.</span>
            <span className="talk-hero__soft"> {t('home.readyTitle')}</span>
          </h1>
          <p className="talk-hero__subtitle">{t('home.subtitle')}</p>
          <div className="talk-hero__meta">
            <span><Icon name="wifi"   size={14} /> {t('app.offline')}</span>
            <span><Icon name="shield" size={14} /> {t('app.free')}</span>
          </div>
        </div>
        <div className="voice-orb" aria-hidden="true">
          <span className="voice-orb__ring" />
          <span className="voice-orb__ring voice-orb__ring--2" />
          <span className="voice-orb__ring voice-orb__ring--3" />
          <div className="voice-orb__bars">
            {[0,1,2,3,4,5,6].map((i) => (
              <span key={i} style={{ animationDelay: `${i * 0.09}s` }} />
            ))}
          </div>
        </div>
      </section>

      {/* ── Core quick-answer row ── */}
      <section className="surface surface--tight">
        <div className="quick-row" aria-label={t('home.quickAnswers')}>
          <span className="quick-row__label">{t('home.quickAnswers')}</span>
          <div className="quick-row__buttons">
            {coreTiles.map((tile) => (
              <button
                key={tile.id}
                type="button"
                className={`quick-btn ${activeText === tileText(tile, language) ? 'is-active' : ''}`}
                style={{ '--tile': tile.color, '--tile-soft': hexToRgba(tile.color, 0.12) }}
                onClick={() => speakTile(tile)}
              >
                <span className="quick-btn__emoji" aria-hidden="true">{tile.emoji}</span>
                <span>{tileLabel(tile, language)}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Recent messages ── */}
      {recent.length > 0 && (
        <section className="surface surface--tight">
          <div className="section-line">
            <h2 className="section-title">{t('home.recent')}</h2>
            <span className="section-hint">{t('home.tapHint')}</span>
          </div>
          <div className="recent-row">
            {recent.map((entry) => (
              <button
                key={entry.id}
                type="button"
                className="recent-chip"
                onClick={() =>
                  say(entry.text, {
                    source: 'repeat',
                    language: entry.lang,
                    icon: entry.icon,
                    forceSpeak: true,
                  })
                }
              >
                <span className="recent-chip__icon" aria-hidden="true">
                  {entry.icon || '🔁'}
                </span>
                <span className="recent-chip__text">{entry.text}</span>
                <Icon name="speaker" size={14} />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* ── Feature section tabs ── */}
      <div className="feature-tabs" role="tablist" aria-label="Communication features">
        {SECTION_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={section === tab.id}
            className={`feature-tab ${section === tab.id ? 'is-active' : ''}`}
            onClick={() => setSection(tab.id)}
          >
            <span className="feature-tab__emoji">{tab.emoji}</span>
            <span className="feature-tab__label">{tab.label[language] || tab.label.en}</span>
          </button>
        ))}
      </div>

      {/* ── Tab panels ── */}
      <div className="feature-panel" key={section}>

        {section === 'board' && (
          <>
            <div className="board-toolbar">
              <div className="search-field">
                <Icon name="search" size={18} className="search-field__icon" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t('home.searchPlaceholder')}
                  aria-label={t('common.search')}
                />
                {query && (
                  <button
                    type="button"
                    className="search-field__clear"
                    onClick={() => setQuery('')}
                    aria-label={t('home.clearSearch')}
                  >
                    <Icon name="close" size={14} />
                  </button>
                )}
              </div>
              <div className="category-row" role="group">
                {BOARD_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    className={`category-chip ${category === cat.id ? 'is-active' : ''}`}
                    onClick={() => setCategory(cat.id)}
                    aria-pressed={category === cat.id}
                  >
                    <span aria-hidden="true">{cat.icon}</span>
                    {t(cat.labelKey)}
                  </button>
                ))}
              </div>
            </div>

            {filtered.length ? (
              <div className="tile-grid">
                {filtered.map((tile) => {
                  const text = tileText(tile, language);
                  return (
                    <button
                      key={tile.id}
                      type="button"
                      className={`tile ${activeText === text ? 'is-active' : ''}`}
                      style={{ '--tile': tile.color, '--tile-soft': hexToRgba(tile.color, 0.11) }}
                      onClick={() => speakTile(tile)}
                      aria-label={`${tileLabel(tile, language)} — ${text}`}
                    >
                      <span className="tile__emoji" aria-hidden="true">{tile.emoji}</span>
                      <span className="tile__label">{tileLabel(tile, language)}</span>
                      <span className="tile__speak" aria-hidden="true">
                        <Icon name="speaker" size={14} />
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="empty-state">
                <span className="empty-state__icon">🔍</span>
                <h2>{t('home.noResults')}</h2>
                <button type="button" className="btn btn--soft" onClick={() => setQuery('')}>
                  {t('home.clearSearch')}
                </button>
              </div>
            )}
          </>
        )}

        {section === 'starters' && <SentenceStarter />}
        {section === 'mood'     && <MoodTracker />}
        {section === 'phrases'  && <QuickPhrases />}
      </div>

    </div>
  );
}
