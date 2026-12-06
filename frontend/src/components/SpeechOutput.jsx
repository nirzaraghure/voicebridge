import React, { useState, useEffect } from 'react';
import { speak, stop } from '../utils/tts.js';

export default function SpeechOutput({ text, language, onClear, autoSpeak = false }) {
  const [speaking, setSpeaking] = useState(false);

  // Auto-speak as soon as the sentence arrives
  useEffect(() => {
    if (autoSpeak && text) {
      setSpeaking(true);
      speak(text, language, {
        onStart: () => setSpeaking(true),
        onEnd:   () => setSpeaking(false),
        onError: () => setSpeaking(false),
      });
    }
    // Stop speech when component unmounts or text changes
    return () => stop();
  }, [text]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSpeak = () => {
    if (speaking) {
      stop();
      setSpeaking(false);
      return;
    }
    speak(text, language, {
      onStart: () => setSpeaking(true),
      onEnd:   () => setSpeaking(false),
      onError: () => setSpeaking(false),
    });
  };

  if (!text) return null;

  return (
    <div className="speech-output">
      <div className="output-text">
        <div className="output-quote-mark">"</div>
        <p>{text}</p>
        <div className="output-quote-mark close">"</div>
      </div>
      <div className="output-actions">
        <button
          className={`speak-btn ${speaking ? 'speaking' : ''}`}
          onClick={handleSpeak}
          aria-label={speaking ? 'Stop speaking' : 'Speak again'}
        >
          {speaking ? (
            <>
              <span className="speak-icon">⏹️</span>
              <span>Stop</span>
              <span className="sound-wave">
                <span /><span /><span /><span /><span />
              </span>
            </>
          ) : (
            <>
              <span className="speak-icon">🔊</span>
              <span>Speak Again</span>
            </>
          )}
        </button>
        {onClear && (
          <button className="clear-btn" onClick={onClear} aria-label="Clear result">
            ✕ Clear
          </button>
        )}
      </div>
    </div>
  );
}
