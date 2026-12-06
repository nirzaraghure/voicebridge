import React, { useState, useEffect, useRef } from 'react';
import { processWithGemini } from '../utils/gemini.js';
import { useSpeechRecognition } from '../hooks/useSpeech.js';
import SpeechOutput from './SpeechOutput.jsx';

const EXAMPLE_PROMPTS = {
  en: ['hello', 'water plz', 'pain stomach', 'mummy home', 'help me plz', 'thank you'],
  hi: ['नमस्ते', 'पानी चाहिए', 'दर्द हो रहा', 'मम्मी घर', 'भूख लगी है'],
  mr: ['नमस्कार', 'पाणी हवे', 'वेदना होत', 'आई घरी', 'भूक लागली'],
};

const PLACEHOLDERS = {
  en: 'Type anything — "hello", "water plz", "pain stomach", "mummy home"…',
  hi: 'यहाँ टाइप करें — "नमस्ते", "पानी चाहिए", "दर्द हो रहा"…',
  mr: 'येथे टाइप करा — "नमस्कार", "पाणी हवे", "वेदना होत"…',
};

export default function AIAssistant({ language = 'en' }) {
  const [input,   setInput]   = useState('');
  const [result,  setResult]  = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);
  const textareaRef = useRef(null);

  const { transcript, isListening, error: speechError, start, stop, isSupported } =
    useSpeechRecognition(language);

  // Clear output when language changes
  useEffect(() => { setResult(null); setError(null); }, [language]);

  // Push mic transcript into input
  useEffect(() => { if (transcript) setInput(transcript); }, [transcript]);

  // Show speech recognition errors
  useEffect(() => { if (speechError) setError(speechError); }, [speechError]);

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!input.trim()) { setError('Please type or speak something first.'); return; }
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const data = await processWithGemini(input.trim(), language);
      setResult(data);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleMic = () => {
    if (isListening) { stop(); }
    else             { setError(null); start(); }
  };

  const handleExample = (ex) => {
    setInput(ex);
    setResult(null);
    setError(null);
    textareaRef.current?.focus();
  };

  const examples = EXAMPLE_PROMPTS[language] || EXAMPLE_PROMPTS.en;

  return (
    <div className="ai-assistant">
      {/* Header */}
      <div className="section-header">
        <div className="section-icon ai-icon">✨</div>
        <div>
          <h2>AI Communication Assistant</h2>
          <p>Type any words or speak — AI understands incomplete phrases, typos &amp; mixed language</p>
        </div>
        <div className="ai-badge">🤖 Gemini AI</div>
      </div>

      {/* Example chips */}
      <div className="examples-row">
        <span className="examples-label">Try:</span>
        {examples.map((ex) => (
          <button key={ex} className="example-chip" onClick={() => handleExample(ex)} type="button">
            {ex}
          </button>
        ))}
      </div>

      {/* Input form */}
      <form className="ai-form" onSubmit={handleSubmit}>
        <div className="input-wrapper">
          <textarea
            ref={textareaRef}
            className={`ai-input ${isListening ? 'listening' : ''}`}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={PLACEHOLDERS[language] || PLACEHOLDERS.en}
            rows={3}
            maxLength={500}
            aria-label="Communication input"
            disabled={loading}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(); }
            }}
          />
          {isListening && (
            <div className="listening-overlay">
              <div className="mic-pulse">
                <div className="mic-ring" /><div className="mic-ring" /><div className="mic-ring" />
                <span>🎙️</span>
              </div>
              <p>Listening…</p>
            </div>
          )}
          <div className="char-count">{input.length}/500</div>
        </div>

        <div className="ai-actions">
          {isSupported && (
            <button
              type="button"
              className={`mic-btn ${isListening ? 'active' : ''}`}
              onClick={handleMic}
              disabled={loading}
              aria-label={isListening ? 'Stop recording' : 'Start voice input'}
            >
              {isListening ? <><span>⏹️</span> Stop</> : <><span>🎙️</span> Speak</>}
            </button>
          )}
          <button
            type="submit"
            className="submit-btn"
            disabled={loading || !input.trim()}
            aria-label="Process with AI"
          >
            {loading
              ? <><span className="spinner" /> Processing…</>
              : <><span>✨</span> Ask Gemini AI</>
            }
          </button>
          {input && (
            <button
              type="button"
              className="clear-input-btn"
              onClick={() => { setInput(''); setResult(null); setError(null); }}
              aria-label="Clear input"
            >
              ✕
            </button>
          )}
        </div>
      </form>

      {/* Error — only for speech/network errors, never mentions API key */}
      {error && (
        <div className="error-banner" role="alert">
          <span>⚠️</span>
          <span>{error}</span>
          <button onClick={() => setError(null)} aria-label="Dismiss">✕</button>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="loading-panel">
          <div className="loading-dots"><span /><span /><span /></div>
          <p>Understanding your message…</p>
        </div>
      )}

      {/* Result — no demo badge, just the sentence */}
      {result && !loading && (
        <SpeechOutput
          text={result.result}
          language={language}
          autoSpeak={true}
          onClear={() => { setResult(null); setInput(''); }}
        />
      )}
    </div>
  );
}
