import React from 'react';
import { useApp } from '../context/AppContext.jsx';
import Icon from './Icons.jsx';
import { NAV_ITEMS, SETTINGS_ITEM } from '../data/nav.js';

export default function SideNav({ page, onNavigate }) {
  const { t, settings } = useApp();

  return (
    <aside className="sidenav" aria-label="Main navigation">
      <nav className="sidenav__list">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`nav-item ${page === item.id ? 'is-active' : ''}`}
            onClick={() => onNavigate(item.id)}
            aria-current={page === item.id ? 'page' : undefined}
          >
            <span className="nav-item__icon">
              <Icon name={item.icon} size={21} />
            </span>
            <span className="nav-item__label">{t(item.key)}</span>
            {page === item.id && <span className="nav-item__dot" aria-hidden="true" />}
          </button>
        ))}
      </nav>

      <div className="sidenav__footer">
        <div className="offline-card">
          <span className="offline-card__icon">
            <Icon name="shield" size={19} />
          </span>
          <div>
            <strong>{t('app.offline')}</strong>
            <p>{t('app.private')}</p>
          </div>
        </div>

        <button
          type="button"
          className={`nav-item nav-item--soft ${page === 'settings' ? 'is-active' : ''}`}
          onClick={() => onNavigate('settings')}
          aria-current={page === 'settings' ? 'page' : undefined}
        >
          <span className="nav-item__icon">
            <Icon name={SETTINGS_ITEM.icon} size={21} />
          </span>
          <span className="nav-item__label">{t(SETTINGS_ITEM.key)}</span>
        </button>

        <p className="sidenav__version">
          {t('app.version')}
          {settings.theme === 'contrast' && <span aria-hidden="true"> · ◐</span>}
        </p>
      </div>
    </aside>
  );
}
