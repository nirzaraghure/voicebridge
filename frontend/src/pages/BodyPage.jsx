import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import {
  BACK_REGIONS,
  BODY_REGIONS,
  DURATIONS,
  FRONT_REGIONS,
  buildPainSentence,
} from '../data/body.js';
import { getTile, tileText } from '../data/board.js';
import Icon from '../components/Icons.jsx';

function shapeRegion(shape, side) {
  if (side !== 'back') return shape;
  if (shape === 'chest') return 'upperBack';
  if (shape === 'stomach') return 'lowerBack';
  return shape;
}

export default function BodyPage() {
  const { t, language, say, toast } = useApp();
  const [side, setSide] = useState('front');
  const [region, setRegion] = useState(null);
  const [level, setLevel] = useState(5);
  const [duration, setDuration] = useState('today');

  const regions = side === 'back' ? BACK_REGIONS : FRONT_REGIONS;

  const message = useMemo(() => {
    if (!region && level > 0) return '';
    return buildPainSentence({
      language,
      regionLabel: region ? t(`region.${region}`) : '',
      level,
      duration,
      t,
    });
  }, [duration, language, level, region, t]);

  const speakMessage = () => {
    if (!message) {
      toast.show(t('body.empty'));
      return;
    }
    say(message, { source: 'body', icon: '🩺', label: region ? t(`region.${region}`) : 'pain' });
  };

  const speakCare = (id) => {
    const tile = getTile(id);
    if (!tile) return;
    say(tileText(tile, language), {
      source: 'body',
      icon: tile.emoji,
      label: t(`region.${region || 'head'}`),
      forceSpeak: true,
    });
  };

  const regionProps = (shape) => {
    const id = shapeRegion(shape, side);
    return {
      className: `body-region ${region === id ? 'is-selected' : ''}`,
      onClick: () => setRegion(id),
      onKeyDown: (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          setRegion(id);
        }
      },
      role: 'button',
      tabIndex: 0,
      'aria-label': t(`region.${id}`),
      'aria-pressed': region === id,
    };
  };

  const sliderStyle = { '--level': `${(level / 10) * 100}%` };

  return (
    <div className="page-stack">
      <header className="page-head">
        <div>
          <span className="eyebrow eyebrow--dot">
            <Icon name="body" size={14} />
            {t('body.where')}
          </span>
          <h1>{t('body.title')}</h1>
          <p>{t('body.subtitle')}</p>
        </div>
        <div className="page-head__aside">
          <span className="soft-pill">
            <Icon name="shield" size={15} />
            {t('settings.privacy')}
          </span>
        </div>
      </header>

      <div className="body-grid">
        <section className="surface body-map-card">
          <div className="body-map-card__top">
            <div className="segmented segmented--sm">
              <button
                type="button"
                className={`segmented__btn ${side === 'front' ? 'is-active' : ''}`}
                onClick={() => {
                  setSide('front');
                  setRegion(null);
                }}
                aria-pressed={side === 'front'}
              >
                {t('body.front')}
              </button>
              <button
                type="button"
                className={`segmented__btn ${side === 'back' ? 'is-active' : ''}`}
                onClick={() => {
                  setSide('back');
                  setRegion(null);
                }}
                aria-pressed={side === 'back'}
              >
                {t('body.back')}
              </button>
            </div>
            <span className="section-hint">{t('body.sideHint')}</span>
          </div>

          <div className="body-stage">
            <svg
              viewBox="0 0 260 430"
              className={`body-svg ${side === 'back' ? 'is-back' : ''}`}
              role="group"
              aria-label={t('body.where')}
            >
              <ellipse className="body-shadow" cx="130" cy="416" rx="70" ry="10" />

              <circle {...regionProps('head')} cx="130" cy="54" r="33">
                <title>{t('region.head')}</title>
              </circle>

              <rect {...regionProps('neck')} x="115" y="85" width="30" height="24" rx="9">
                <title>{t('region.neck')}</title>
              </rect>

              <path
                {...regionProps('chest')}
                d="M78 112 Q130 96 182 112 L190 192 Q130 208 70 192 Z"
              >
                <title>{t(side === 'back' ? 'region.upperBack' : 'region.chest')}</title>
              </path>

              <path
                {...regionProps('stomach')}
                d="M72 196 Q130 212 188 196 L180 254 Q130 270 80 254 Z"
              >
                <title>{t(side === 'back' ? 'region.lowerBack' : 'region.stomach')}</title>
              </path>

              <path
                {...regionProps('leftArm')}
                d="M74 116 Q55 124 51 147 L38 231 Q35 250 51 252 Q65 254 68 235 L83 162 Z"
              >
                <title>{t('region.leftArm')}</title>
              </path>

              <path
                {...regionProps('rightArm')}
                d="M186 116 Q205 124 209 147 L222 231 Q225 250 209 252 Q195 254 192 235 L177 162 Z"
              >
                <title>{t('region.rightArm')}</title>
              </path>

              <ellipse {...regionProps('leftHand')} cx="54" cy="268" rx="17" ry="22">
                <title>{t('region.leftHand')}</title>
              </ellipse>

              <ellipse {...regionProps('rightHand')} cx="206" cy="268" rx="17" ry="22">
                <title>{t('region.rightHand')}</title>
              </ellipse>

              <path
                {...regionProps('leftLeg')}
                d="M97 256 Q94 312 92 361 Q91 381 108 381 Q122 381 122 361 L124 260 Z"
              >
                <title>{t('region.leftLeg')}</title>
              </path>

              <path
                {...regionProps('rightLeg')}
                d="M163 256 Q166 312 168 361 Q169 381 152 381 Q138 381 138 361 L136 260 Z"
              >
                <title>{t('region.rightLeg')}</title>
              </path>

              <ellipse {...regionProps('leftFoot')} cx="104" cy="398" rx="25" ry="13">
                <title>{t('region.leftFoot')}</title>
              </ellipse>

              <ellipse {...regionProps('rightFoot')} cx="156" cy="398" rx="25" ry="13">
                <title>{t('region.rightFoot')}</title>
              </ellipse>

              {side === 'back' && (
                <path className="body-detail" d="M130 118v132 M112 142q18 14 36 0" />
              )}
            </svg>

            <div className="body-selected" aria-live="polite">
              {region ? (
                <>
                  <span className="body-selected__icon" aria-hidden="true">
                    {BODY_REGIONS[region]?.icon || '📍'}
                  </span>
                  <span>{t(`region.${region}`)}</span>
                </>
              ) : (
                <span className="muted">{t('body.where')}</span>
              )}
            </div>
          </div>

          <div className="region-grid">
            {regions.map((id) => (
              <button
                key={id}
                type="button"
                className={`region-chip ${region === id ? 'is-active' : ''}`}
                onClick={() => setRegion(id)}
                aria-pressed={region === id}
              >
                <span aria-hidden="true">{BODY_REGIONS[id]?.icon}</span>
                {t(`region.${id}`)}
              </button>
            ))}
          </div>
        </section>

        <section className="surface body-controls">
          <div className="pain-control">
            <div className="section-line">
              <h2 className="section-title">{t('body.painLevel')}</h2>
              <span className="pain-value">{level}/10</span>
            </div>
            <input
              type="range"
              min="0"
              max="10"
              step="1"
              value={level}
              onChange={(event) => setLevel(Number(event.target.value))}
              style={sliderStyle}
              aria-label={t('body.painLevel')}
              className="pain-slider"
            />
            <div className="pain-scale">
              <span>{t('body.none')}</span>
              <span>{t('body.worst')}</span>
            </div>
          </div>

          <div className="duration-control">
            <span className="field-label">{t('body.duration')}</span>
            <div className="duration-grid">
              {DURATIONS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`duration-chip ${duration === item.id ? 'is-active' : ''}`}
                  onClick={() => setDuration(item.id)}
                  aria-pressed={duration === item.id}
                >
                  {t(item.key)}
                </button>
              ))}
            </div>
          </div>

          <div className={`preview-card ${message ? 'has-message' : ''}`}>
            <div className="preview-card__head">
              <span className="result-card__label">{t('body.preview')}</span>
              {region && <span className="soft-pill">{t(`region.${region}`)}</span>}
            </div>
            {message ? (
              <p className="preview-card__text">{message}</p>
            ) : (
              <p className="preview-card__text muted">{t('body.empty')}</p>
            )}
          </div>

          <div className="body-actions">
            <button
              type="button"
              className="btn btn--primary"
              onClick={speakMessage}
              disabled={!message}
            >
              <Icon name="speaker" size={18} />
              {t('body.speak')}
            </button>
            <button type="button" className="btn btn--soft" onClick={() => speakCare('doctor')}>
              <span aria-hidden="true">🩺</span>
              {t('body.needDoctor')}
            </button>
            <button type="button" className="btn btn--soft" onClick={() => speakCare('medicine')}>
              <span aria-hidden="true">💊</span>
              {t('body.needMedicine')}
            </button>
          </div>

          <p className="field-hint">
            <Icon name="info" size={15} /> {t('body.subtitle')}
          </p>
        </section>
      </div>
    </div>
  );
}
