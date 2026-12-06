import React, { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';

export default function FloatingRepeat() {
  const { speech, settings, repeatLast, stopSpeech, updateSetting } = useApp();
  const [showSpeed, setShowSpeed] = useState(false);

  const isSpeaking = speech.status === 'speaking';
  const hasText    = Boolean(speech.text);

  if (!hasText) return null;

  const setRate = (next) =>
    updateSetting('rate', Math.min(1.4, Math.max(0.6, Math.round(next * 20) / 20)));

  return (
    <div className={`float-repeat ${isSpeaking ? 'is-speaking' : ''}`} aria-label="Speech controls">
      {/* Speaking animation ring */}
      {isSpeaking && <span className="float-repeat__ring" aria-hidden="true" />}

      {/* Speed popover */}
      {showSpeed && (
        <div className="float-speed-pop" role="group" aria-label="Speech speed">
          <button
            type="button"
            className="float-speed-btn"
            onClick={() => setRate(settings.rate - 0.1)}
            aria-label="Slower"
          >
            🐢
          </button>
          <span className="float-speed-val">{Math.round(settings.rate * 100)}%</span>
          <button
            type="button"
            className="float-speed-btn"
            onClick={() => setRate(settings.rate + 0.1)}
            aria-label="Faster"
          >
            🐇
          </button>
        </div>
      )}

      <div className="float-repeat__btns">
        {/* Speed toggle */}
        <button
          type="button"
          className={`float-btn float-btn--speed ${showSpeed ? 'is-open' : ''}`}
          onClick={() => setShowSpeed((v) => !v)}
          aria-label="Adjust speed"
          aria-expanded={showSpeed}
        >
          🎚️
        </button>

        {/* Stop (only while speaking) */}
        {isSpeaking && (
          <button
            type="button"
            className="float-btn float-btn--stop"
            onClick={stopSpeech}
            aria-label="Stop speaking"
          >
            ⏹️
          </button>
        )}

        {/* Repeat last */}
        <button
          type="button"
          className="float-btn float-btn--repeat"
          onClick={repeatLast}
          aria-label="Repeat last message"
          title="Repeat"
        >
          🔁
        </button>
      </div>
    </div>
  );
}
