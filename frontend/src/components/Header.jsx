import React, { useState } from 'react';
import { LANGUAGES } from '../utils/language.js';

export default function Header({ currentLanguage, onLanguageChange }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const currentLang = LANGUAGES.find((l) => l.code === currentLanguage) || LANGUAGES[0];

  return (
    <header className="app-header">
      {/* ── Top accent bar ── */}
      <div className="header-accent-bar" />

      <div className="header-inner">
        {/* ── LEFT: Brand ── */}
        <div className="header-brand">
          <div className="brand-logo-wrap">
            <div className="brand-logo-bg" />
            <span className="brand-logo-emoji">🎙️</span>
            <div className="brand-logo-rings">
              <span /><span /><span />
            </div>
          </div>
          <div className="brand-info">
            <div className="brand-name">VoiceBridge</div>
            <div className="brand-tagline">Every Voice Deserves to Be Heard</div>
            <div className="brand-team">⚡ Tech Titans</div>
          </div>
        </div>

        {/* ── CENTER: Nav pills ── */}
        <div className="header-center">
          <div className="header-pill">🏆 Hackathon 2024</div>
          <div className="header-pill powered">✨ Powered by Gemini AI</div>
        </div>

        {/* ── RIGHT: Language selector ── */}
        <div className="header-right">
          <div className="lang-label">🌐 Language</div>

          {/* Desktop — 3 big buttons always visible */}
          <div className="lang-pills">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                className={`lang-pill ${currentLanguage === lang.code ? 'active' : ''}`}
                onClick={() => onLanguageChange(lang.code)}
                aria-label={`Switch to ${lang.label}`}
              >
                <span className="lp-flag">{lang.flag}</span>
                <span className="lp-native">{lang.nativeLabel}</span>
                <span className="lp-english">{lang.label}</span>
              </button>
            ))}
          </div>

          {/* Mobile — compact dropdown */}
          <div className="lang-dropdown-wrap">
            <button
              className="lang-mobile-btn"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Select language"
            >
              <span>{currentLang.flag}</span>
              <span className="lmb-text">{currentLang.nativeLabel}</span>
              <span className="lmb-caret">{menuOpen ? '▲' : '▼'}</span>
            </button>
            {menuOpen && (
              <div className="lang-menu" role="menu">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    className={`lang-menu-item ${currentLanguage === lang.code ? 'active' : ''}`}
                    onClick={() => { onLanguageChange(lang.code); setMenuOpen(false); }}
                    role="menuitem"
                  >
                    <span className="lmi-flag">{lang.flag}</span>
                    <span className="lmi-native">{lang.nativeLabel}</span>
                    <span className="lmi-english">{lang.label}</span>
                    {currentLanguage === lang.code && <span className="lmi-check">✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
