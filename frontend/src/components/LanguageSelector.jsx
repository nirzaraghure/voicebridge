import React from 'react';
import { LANGUAGES } from '../utils/language.js';

export default function LanguageSelector({ currentLanguage, onLanguageChange }) {
  return (
    <div className="lang-selector">
      {LANGUAGES.map((lang) => (
        <button
          key={lang.code}
          className={`lang-btn ${currentLanguage === lang.code ? 'active' : ''}`}
          onClick={() => onLanguageChange(lang.code)}
          aria-label={`Switch to ${lang.label}`}
          aria-pressed={currentLanguage === lang.code}
        >
          <span className="lang-flag">{lang.flag}</span>
          <span className="lang-native">{lang.nativeLabel}</span>
          <span className="lang-english">{lang.label}</span>
        </button>
      ))}
    </div>
  );
}
