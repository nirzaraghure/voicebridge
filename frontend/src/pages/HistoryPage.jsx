import React, { useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import Icon from '../components/Icons.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { getLanguage } from '../utils/language.js';
import { downloadBackup, readBackupFile } from '../utils/backup.js';

const GROUPS = [
  { id: 'today', key: 'common.today' },
  { id: 'yesterday', key: 'common.yesterday' },
  { id: 'earlier', key: 'common.earlier' },
];

function dayGroup(at) {
  const date = new Date(at || Date.now());
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  const sameDay = (a, b) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  if (sameDay(date, today)) return 'today';
  if (sameDay(date, yesterday)) return 'yesterday';
  return 'earlier';
}

export default function HistoryPage() {
  const {
    t,
    language,
    languages,
    history,
    say,
    copyText,
    deleteHistory,
    toggleStar,
    clearHistory,
    exportData,
    importData,
    toast,
  } = useApp();
  const [query, setQuery] = useState('');
  const [starredOnly, setStarredOnly] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const fileRef = useRef(null);

  const needle = query.trim().toLowerCase();

  const filtered = useMemo(() => {
    return history.filter((entry) => {
      if (starredOnly && !entry.starred) return false;
      if (!needle) return true;
      return [entry.text, entry.label, entry.icon].join(' ').toLowerCase().includes(needle);
    });
  }, [history, needle, starredOnly]);

  const grouped = useMemo(() => {
    const buckets = { today: [], yesterday: [], earlier: [] };
    for (const entry of filtered) {
      buckets[dayGroup(entry.at)].push(entry);
    }
    return buckets;
  }, [filtered]);

  const timeFormat = useMemo(
    () =>
      new Intl.DateTimeFormat(getLanguage(language).locale, {
        hour: '2-digit',
        minute: '2-digit',
      }),
    [language]
  );

  const langLabel = (code) =>
    (languages.find((item) => item.code === code) || languages[0]).nativeLabel;

  const target = history.find((item) => item.id === deleteId);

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
            <Icon name="history" size={14} />
            {t('history.badge')}
          </span>
          <h1>{t('history.title')}</h1>
          <p>{t('history.subtitle')}</p>
        </div>
        <div className="page-head__aside page-head__aside--wrap">
          <button type="button" className="btn btn--soft" onClick={handleExport}>
            <Icon name="download" size={17} />
            {t('history.export')}
          </button>
          <button type="button" className="btn btn--soft" onClick={() => fileRef.current?.click()}>
            <Icon name="upload" size={17} />
            {t('history.import')}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImport}
            hidden
          />
        </div>
      </header>

      <section className="surface surface--tight">
        <div className="list-toolbar">
          <div className="search-field">
            <Icon name="search" size={19} className="search-field__icon" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('history.search')}
              aria-label={t('common.search')}
            />
            {query && (
              <button
                type="button"
                className="search-field__clear"
                onClick={() => setQuery('')}
                aria-label={t('home.clearSearch')}
              >
                <Icon name="close" size={15} />
              </button>
            )}
          </div>

          <div className="list-toolbar__actions">
            <button
              type="button"
              className={`filter-chip ${starredOnly ? 'is-active' : ''}`}
              onClick={() => setStarredOnly((value) => !value)}
              aria-pressed={starredOnly}
            >
              <Icon name="star" size={15} filled={starredOnly} />
              {t('history.starred')}
            </button>
            <span className="count-pill">
              {history.length} {t('history.count')}
            </span>
            <button
              type="button"
              className="btn btn--ghost btn--danger-text"
              onClick={() => setConfirmClear(true)}
              disabled={!history.length}
            >
              <Icon name="trash" size={16} />
              {t('history.clearAll')}
            </button>
          </div>
        </div>
      </section>

      {filtered.length ? (
        <div className="history-list">
          {GROUPS.map((group) => {
            const entries = grouped[group.id];
            if (!entries.length) return null;
            return (
              <section key={group.id} className="history-group">
                <h2 className="history-group__title">{t(group.key)}</h2>
                <div className="history-group__items">
                  {entries.map((entry) => (
                    <article
                      className={`history-item ${entry.starred ? 'is-starred' : ''}`}
                      key={entry.id}
                    >
                      <span className="history-item__icon" aria-hidden="true">
                        {entry.icon || '💬'}
                      </span>

                      <div className="history-item__body">
                        <p className="history-item__text">{entry.text}</p>
                        <div className="history-item__meta">
                          <span>{timeFormat.format(new Date(entry.at || Date.now()))}</span>
                          <span className="history-item__sep" aria-hidden="true">
                            ·
                          </span>
                          <span>{langLabel(entry.lang)}</span>
                          {entry.label && (
                            <>
                              <span className="history-item__sep" aria-hidden="true">
                                ·
                              </span>
                              <span className="history-item__label">{entry.label}</span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="history-item__actions">
                        <button
                          type="button"
                          className="icon-btn icon-btn--ghost icon-btn--sm"
                          onClick={() =>
                            say(entry.text, {
                              source: 'history',
                              language: entry.lang,
                              icon: entry.icon,
                              forceSpeak: true,
                            })
                          }
                          aria-label={t('history.replay')}
                          title={t('history.replay')}
                        >
                          <Icon name="play" size={15} filled />
                        </button>
                        <button
                          type="button"
                          className={`icon-btn icon-btn--ghost icon-btn--sm ${entry.starred ? 'is-starred' : ''}`}
                          onClick={() => toggleStar(entry.id)}
                          aria-label={entry.starred ? t('history.unstar') : t('history.star')}
                          title={entry.starred ? t('history.unstar') : t('history.star')}
                        >
                          <Icon name="star" size={16} filled={entry.starred} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn icon-btn--ghost icon-btn--sm"
                          onClick={() => copyText(entry.text)}
                          aria-label={t('common.copy')}
                          title={t('common.copy')}
                        >
                          <Icon name="copy" size={15} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn icon-btn--ghost icon-btn--sm icon-btn--danger"
                          onClick={() => setDeleteId(entry.id)}
                          aria-label={t('common.delete')}
                          title={t('common.delete')}
                        >
                          <Icon name="trash" size={15} />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : history.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state__icon" aria-hidden="true">
            🕘
          </span>
          <h2>{t('history.empty')}</h2>
          <p>{t('history.emptyHint')}</p>
        </div>
      ) : (
        <div className="empty-state">
          <span className="empty-state__icon" aria-hidden="true">
            ⭐
          </span>
          <h2>{t('history.noStarred')}</h2>
          <button
            type="button"
            className="btn btn--soft"
            onClick={() => {
              setStarredOnly(false);
              setQuery('');
            }}
          >
            {t('common.all')}
          </button>
        </div>
      )}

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

      {deleteId && (
        <ConfirmDialog
          title={t('confirm.messageDelete')}
          message={target ? `“${target.text}” — ${t('history.deleteConfirm')}` : t('history.deleteConfirm')}
          confirmLabel={t('common.delete')}
          onCancel={() => setDeleteId(null)}
          onConfirm={() => {
            deleteHistory(deleteId);
            setDeleteId(null);
          }}
        />
      )}
    </div>
  );
}
