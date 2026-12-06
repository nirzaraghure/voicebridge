import React from 'react';

export default function Footer() {
  return (
    <footer className="app-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <span className="footer-logo">🎙️</span>
          <div>
            <strong>VoiceBridge</strong>
            <p>Every Voice Deserves to Be Heard</p>
          </div>
        </div>
        <div className="footer-tech">
          <span className="tech-pill">⚛️ React</span>
          <span className="tech-pill">🔥 Firebase</span>
          <span className="tech-pill">✨ Gemini AI</span>
          <span className="tech-pill">🗣️ Web Speech</span>
        </div>
        <div className="footer-team">
          <span>⚡ Built by Tech Titans</span>
        </div>
      </div>
    </footer>
  );
}
