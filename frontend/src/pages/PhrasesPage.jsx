import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import Icon from '../components/Icons.jsx';
import Modal from '../components/Modal.jsx';
import Switch from '../components/Switch.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';

const EMOJIS = ['💬', '🙏', '❤️', '💧', '🍚', '💊', '🩺', '😊', '😢', '🛏️', '☎️', '🏠'];

function PhraseForm({ initial, onClose, onSave }) {
  const { t, language, languages } = useApp();
  const [text, setText] = useState(initial?.text || '');
  const [label, setLabel] = useState(initial?.label || '');
  const [emoji, setEmoji] = useState(initial?.emoji || '💬');
  const [lang, setLang] = useState(initial?.lang || language);
  const [pinned, setPinned] = useState(Boolean(initial?.pinned));

  const submit = () => {
    if (!text.trim()) return;
    onSave({
      text: text.trim(),
      label: label.trim() || text.trim(),
      emoji,
      lang,
      pinned,
    });
  };

  return (
    <Modal
      title={initial ? t('phrases.editTitle') : t('phrases.new')}
      subtitle={t('phrases.subtitle')}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            {t('common.cancel')}
          </button>
          <button
            type="submit"
            form="phrase-form"
            className="btn btn--primary"
            disabled={!text.trim()}
          >
            <Icon name="check" size={18} />
            {t('common.save')}
          </button>
        </>
      }
    >
      <form
        id="phrase-form"
        className="form-grid"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <label className="field field--full" htmlFor="phrase-text">
          <span className="field-label">{t('phrases.text')}</span>
          <textarea
            id="phrase-text"
            className="textarea"
            rows={3}
            value={text}
            data-autofocus
            onChange={(event) => setText(event.target.value)}
            placeholder={t('phrases.textPlaceholder')}
          />
        </label>

        <label className="field" htmlFor="phrase-label">
          <span className="field-label">{t('phrases.label')}</span>
          <input
            id="phrase-label"
            className="input"
            value={label}
            onChange={(event) => setLabel(event.target.value)}
            placeholder={t('phrases.labelPlaceholder')}
            maxLength={60}
          />
        </label>

        <label className="field" htmlFor="phrase-emoji">
          <span className="field-label">{t('phrases.emoji')}</span>
          <input
            id="phrase-emoji"
            className="input input--emoji"
            value={emoji}
            onChange={(event) => setEmoji(event.target.value)}
            maxLength={8}
            aria-label={t('phrases.emoji')}
          />
        </label>

        <label className="field" htmlFor="phrase-language">
          <span className="field-label">{t('phrases.language')}</span>
          <select
            id="phrase-language"
            className="select"
            value={lang}
            onChange={(event) => setLang(event.target.value)}
          >
            {languages.map((item) => (
              <option key={item.code} value={item.code}>
                {item.nativeLabel} — {item.label}
              </option>
            ))}
          </select>
        </label>

        <div className="field field--switch">
          <span className="field-label">{t('phrases.pin')}</span>
          <Switch checked={pinned} onChange={setPinned} label={t('phrases.pin')} />
        </div>

        <div className="field field--full">
          <span className="field-label">{t('phrases.emoji')}</span>
          <div className="emoji-row">
            {EMOJIS.map((item) => (
              <button
                key={item}
                type="button"
                className={`emoji-btn ${emoji === item ? 'is-active' : ''}`}
                onClick={() => setEmoji(item)}
                aria-label={`${t('phrases.emoji')} ${item}`}
                aria-pressed={emoji === item}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </form>
    </Modal>
  );
}

export default function PhrasesPage() {
  const {
    t,
    languages,
    phrases,
    addPhrase,
    updatePhrase,
    deletePhrase,
    say,
    toast,
  } = useApp();
  const [query, setQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const needle = query.trim().toLowerCase();

  const visible = useMemo(() => {
    return [...phrases]
      .sort((a, b) => {
        if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
        return (b.createdAt || 0) - (a.createdAt || 0);
      })
      .filter((phrase) => {
        if (!needle) return true;
        return [phrase.text, phrase.label, phrase.emoji]
          .join(' ')
          .toLowerCase()
          .includes(needle);
      });
  }, [needle, phrases]);

  const langLabel = (code) =>
    (languages.find((item) => item.code === code) || languages[0]).nativeLabel;

  const speakPhrase = (phrase) => {
    say(phrase.text, {
      source: 'phrase',
      language: phrase.lang,
      icon: phrase.emoji,
      label: phrase.label,
      forceSpeak: true,
    });
  };

  const openAdd = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (phrase) => {
    setEditing(phrase);
    setFormOpen(true);
  };

  const handleSave = (data) => {
    if (editing) {
      updatePhrase(editing.id, data);
      toast.show(t('phrases.saved'));
    } else {
      addPhrase(data);
    }
    setFormOpen(false);
    setEditing(null);
  };

  const target = phrases.find((item) => item.id === deleteId);

  return (
    <div className="page-stack">
      <header className="page-head">
        <div>
          <span className="eyebrow eyebrow--dot">
            <Icon name="phrases" size={14} />
            {t('phrases.badge')}
          </span>
          <h1>{t('phrases.title')}</h1>
          <p>{t('phrases.subtitle')}</p>
        </div>
        <div className="page-head__aside">
          <button type="button" className="btn btn--primary" onClick={openAdd}>
            <Icon name="plus" size={18} />
            {t('phrases.add')}
          </button>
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
              placeholder={t('phrases.searchPlaceholder')}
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
          <span className="count-pill">
            {phrases.length} {t('phrases.count')}
          </span>
        </div>
      </section>

      {visible.length ? (
        <div className="phrase-grid">
          {visible.map((phrase) => (
            <article className={`phrase-card ${phrase.pinned ? 'is-pinned' : ''}`} key={phrase.id}>
              <button
                type="button"
                className="phrase-card__main"
                onClick={() => speakPhrase(phrase)}
                aria-label={`${phrase.label} — ${phrase.text}`}
              >
                <span className="phrase-card__emoji" aria-hidden="true">
                  {phrase.emoji || '💬'}
                </span>
                <span className="phrase-card__body">
                  <span className="phrase-card__label">
                    {phrase.label}
                    {phrase.pinned && (
                      <span className="mini-badge">
                        <Icon name="pin" size={11} /> {t('phrases.pinned')}
                      </span>
                    )}
                    {phrase.sample && <span className="mini-badge mini-badge--soft">{t('phrases.sample')}</span>}
                  </span>
                  <span className="phrase-card__text">{phrase.text}</span>
                  <span className="phrase-card__meta">
                    <Icon name="globe" size={12} /> {langLabel(phrase.lang)} · {t('phrases.tapHint')}
                  </span>
                </span>
                <span className="phrase-card__play" aria-hidden="true">
                  <Icon name="speaker" size={17} />
                </span>
              </button>

              <div className="phrase-card__actions">
                <button
                  type="button"
                  className="icon-btn icon-btn--ghost icon-btn--sm"
                  onClick={() => updatePhrase(phrase.id, { pinned: !phrase.pinned })}
                  aria-label={phrase.pinned ? t('phrases.unpinAction') : t('phrases.pinAction')}
                  title={phrase.pinned ? t('phrases.unpinAction') : t('phrases.pinAction')}
                >
                  <Icon name="pin" size={16} filled={phrase.pinned} />
                </button>
                <button
                  type="button"
                  className="icon-btn icon-btn--ghost icon-btn--sm"
                  onClick={() => openEdit(phrase)}
                  aria-label={t('common.edit')}
                  title={t('common.edit')}
                >
                  <Icon name="edit" size={16} />
                </button>
                <button
                  type="button"
                  className="icon-btn icon-btn--ghost icon-btn--sm icon-btn--danger"
                  onClick={() => setDeleteId(phrase.id)}
                  aria-label={t('common.delete')}
                  title={t('common.delete')}
                >
                  <Icon name="trash" size={16} />
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : phrases.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state__icon" aria-hidden="true">
            💬
          </span>
          <h2>{t('phrases.empty')}</h2>
          <p>{t('phrases.emptyHint')}</p>
          <button type="button" className="btn btn--primary" onClick={openAdd}>
            <Icon name="plus" size={18} />
            {t('phrases.addFirst')}
          </button>
        </div>
      ) : (
        <div className="empty-state">
          <span className="empty-state__icon" aria-hidden="true">
            🔍
          </span>
          <h2>{t('home.noResults')}</h2>
          <button type="button" className="btn btn--soft" onClick={() => setQuery('')}>
            {t('home.clearSearch')}
          </button>
        </div>
      )}

      <p className="privacy-note">
        <Icon name="shield" size={16} />
        {t('settings.dataHint')}
      </p>

      {formOpen && (
        <PhraseForm
          initial={editing}
          onClose={() => {
            setFormOpen(false);
            setEditing(null);
          }}
          onSave={handleSave}
        />
      )}

      {deleteId && (
        <ConfirmDialog
          title={t('confirm.phraseDelete')}
          message={target ? `“${target.text}” — ${t('phrases.deleteConfirm')}` : t('phrases.deleteConfirm')}
          confirmLabel={t('common.delete')}
          onCancel={() => setDeleteId(null)}
          onConfirm={() => {
            deletePhrase(deleteId);
            setDeleteId(null);
          }}
        />
      )}
    </div>
  );
}
