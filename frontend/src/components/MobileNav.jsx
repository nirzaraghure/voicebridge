import React from 'react';
import { useApp } from '../context/AppContext.jsx';
import Icon from './Icons.jsx';
import { NAV_ITEMS, SETTINGS_ITEM } from '../data/nav.js';

const ALL_ITEMS = [...NAV_ITEMS, SETTINGS_ITEM];

export default function MobileNav({ page, onNavigate }) {
  const { t } = useApp();

  return (
    <nav className="mobile-nav" aria-label="Main navigation">
      {ALL_ITEMS.map((item) => (
        <button
          key={item.id}
          type="button"
          className={`mobile-nav__item ${page === item.id ? 'is-active' : ''}`}
          onClick={() => onNavigate(item.id)}
          aria-current={page === item.id ? 'page' : undefined}
        >
          <span className="mobile-nav__icon">
            <Icon name={item.icon} size={21} />
          </span>
          <span className="mobile-nav__label">{t(item.key)}</span>
        </button>
      ))}
    </nav>
  );
}
