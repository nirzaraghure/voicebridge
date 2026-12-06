import React from 'react';
import { useApp } from '../context/AppContext.jsx';
import Icon from './Icons.jsx';

export default function QuickPhrases() {
  const { language, say, phrases, t } = useApp();

  const pinned = phrases
    .filter((p) => p.pinned && (p.lang === language || p.lang === 'en'))
    .slice(0, 6);

  const recent = phrases
    .filter((p) => !p.pinned && (p.lang === language || p.lang === 'en'))
    .slice(0, 6);

  const display = [...pinned, ...recent].slice(0, 8);

  if (!display.length) return null;

  return (
    <div className="quick-phrases">
      <div className="quick-phrases__header">
        <span className="quick-phrases__icon">💬</span>
        <div>
          <h2 className="quick-phrases__title">
            {{ en: 'My Phrases', hi: 'मेरे वाक्य', mr: 'माझी वाक्ये' }[language] || 'My Phrases'}
          </h2>
          <p className="quick-phrases__sub">
            {{ en: 'Your saved shortcuts', hi: 'आपके सेव किए शॉर्टकट', mr: 'तुमचे जतन केलेले शॉर्टकट' }[language] || 'Your saved shortcuts'}
          </p>
        </div>
      </div>

      <div className="quick-phrases__list">
        {display.map((phrase) => (
          <button
            key={phrase.id}
            type="button"
            className="phrase-quick-btn"
            onClick={() =>
              say(phrase.text, {
                source: 'phrase',
                icon: phrase.emoji || '💬',
                label: phrase.label || phrase.text,
                language: phrase.lang || language,
                forceSpeak: true,
              })
            }
            aria-label={`${phrase.label || phrase.text}: ${phrase.text}`}
          >
            <span className="phrase-quick-btn__emoji" aria-hidden="true">
              {phrase.emoji || '💬'}
            </span>
            <div className="phrase-quick-btn__body">
              <span className="phrase-quick-btn__label">{phrase.label || phrase.text}</span>
              <span className="phrase-quick-btn__text">{phrase.text}</span>
            </div>
            {phrase.pinned && (
              <span className="phrase-quick-btn__pin" aria-label="Pinned">📌</span>
            )}
            <span className="phrase-quick-btn__play" aria-hidden="true">
              <Icon name="speaker" size={16} />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
