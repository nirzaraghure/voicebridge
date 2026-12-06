import React from 'react';

const STATS = [
  { number: '70M+', label: 'People with speech disabilities globally' },
  { number: '3', label: 'Languages supported' },
  { number: '100%', label: 'Offline for quick buttons' },
];

export default function HeroSection() {
  return (
    <section className="hero-section">
      <div className="hero-content">
        <div className="hero-badge">
          <span className="badge-dot" /> Hackathon Prototype – Tech Titans
        </div>
        <h1 className="hero-title">
          Giving Every Person
          <span className="hero-gradient"> a Voice</span>
          <br />One Tap at a Time
        </h1>
        <p className="hero-subtitle">
          VoiceBridge helps people with speech disabilities communicate
          independently using AI-powered sentence generation and instant
          text-to-speech in English, Hindi &amp; Marathi.
        </p>
        <div className="hero-stats">
          {STATS.map((s) => (
            <div key={s.number} className="stat-card">
              <div className="stat-number">{s.number}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="hero-visual">
        <div className="visual-phone">
          <div className="phone-screen">
            <div className="phone-emoji-grid">
              {['💧','🍽️','😣','🆘','🚻','😊'].map((e) => (
                <div key={e} className="phone-emoji-btn">{e}</div>
              ))}
            </div>
            <div className="phone-wave">
              {[...Array(7)].map((_, i) => (
                <div key={i} className="wave-bar" style={{ '--i': i }} />
              ))}
            </div>
          </div>
        </div>
        <div className="visual-rings">
          <div className="v-ring" /><div className="v-ring" /><div className="v-ring" />
        </div>
      </div>
    </section>
  );
}
