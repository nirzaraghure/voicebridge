import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import Icon from './Icons.jsx';

export default function TopBar({ onOpenSettings }) {
  const { t, language, setLanguage, languages, online } = useApp();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const activeLanguage = languages.find((l) => l.code === language) || languages[0];

  return (
    <header className="topbar">
      <div className="topbar__inner">
        <a className="brand" href="#main" aria-label={t('app.name')}>
          <span className="brand-mark" aria-hidden="true">
            <span className="brand-mark__ring" />
            <span className="brand-mark__ring brand-mark__ring--two" />
            <Icon name="speaker" size={19} strokeWidth={2.1} />
          </span>
          <span className="brand-text">
            <span className="brand-name">{t('app.name')}</span>
            <span className="brand-tagline">{t('app.tagline')}</span>
          </span>
        </a>

        <div className="topbar__actions">
          <span className="status-pill" title={online ? t('header.online') : t('app.offline')}>
            <span className={`status-dot ${online ? 'is-online' : ''}`} />
            <span className="status-pill__text">
              {online ? t('header.online') : t('header.offline')}
            </span>
          </span>

          <div className="lang-menu" ref={menuRef}>
            <button
              type="button"
              className="lang-trigger"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-haspopup="listbox"
              aria-label={t('header.language')}
            >
              <span className="lang-trigger__flag" aria-hidden="true">
                {activeLanguage.flag}
              </span>
              <span className="lang-trigger__text">{activeLanguage.nativeLabel}</span>
              <Icon name="chevronDown" size={15} className={open ? 'rotate-180' : ''} />
            </button>

            {open && (
              <div className="lang-menu__pop" role="listbox" aria-label={t('header.language')}>
                <p className="lang-menu__title">{t('header.language')}</p>
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    role="option"
                    aria-selected={lang.code === language}
                    className={`lang-option ${lang.code === language ? 'is-active' : ''}`}
                    onClick={() => {
                      setLanguage(lang.code);
                      setOpen(false);
                    }}
                  >
                    <span className="lang-option__flag" aria-hidden="true">
                      {lang.flag}
                    </span>
                    <span className="lang-option__labels">
                      <strong>{lang.nativeLabel}</strong>
                      <small>{lang.label}</small>
                    </span>
                    {lang.code === language && (
                      <span className="lang-option__check">
                        <Icon name="check" size={15} strokeWidth={2.6} />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={onOpenSettings}
            aria-label={t('header.settings')}
            title={t('common.settings')}
          >
            <Icon name="settings" size={21} />
          </button>
        </div>
      </div>
    </header>
  );
}
