import React, { useState, useEffect } from 'react';
import { speak } from '../utils/tts.js';

const BUTTONS = [
  {
    id: 'water',
    emoji: '💧',
    label: { en: 'Water', hi: 'पानी', mr: 'पाणी' },
    message: {
      en: 'I need water. Could you please give me some water?',
      hi: 'मुझे पानी चाहिए। क्या आप मुझे पानी दे सकते हैं?',
      mr: 'मला पाणी हवे आहे. कृपया मला पाणी द्याल का?',
    },
    color: '#3B82F6',
    bg: 'rgba(59,130,246,0.13)',
  },
  {
    id: 'food',
    emoji: '🍽️',
    label: { en: 'Food', hi: 'खाना', mr: 'जेवण' },
    message: {
      en: 'I am hungry. Could I please have something to eat?',
      hi: 'मुझे भूख लगी है। क्या मुझे कुछ खाने को मिल सकता है?',
      mr: 'मला भूक लागली आहे. मला जेवण मिळेल का?',
    },
    color: '#F59E0B',
    bg: 'rgba(245,158,11,0.13)',
  },
  {
    id: 'pain',
    emoji: '😣',
    label: { en: 'Pain', hi: 'दर्द', mr: 'वेदना' },
    message: {
      en: 'I am feeling pain. Please help me.',
      hi: 'मुझे दर्द हो रहा है। कृपया मेरी मदद करें।',
      mr: 'मला वेदना होत आहेत. कृपया माझी मदत करा.',
    },
    color: '#EF4444',
    bg: 'rgba(239,68,68,0.13)',
  },
  {
    id: 'help',
    emoji: '🆘',
    label: { en: 'Help', hi: 'मदद', mr: 'मदत' },
    message: {
      en: 'I need help immediately. Please assist me.',
      hi: 'मुझे तुरंत मदद चाहिए। कृपया मेरी सहायता करें।',
      mr: 'मला तातडीने मदत हवी आहे. कृपया माझ्यासाठी या.',
    },
    color: '#8B5CF6',
    bg: 'rgba(139,92,246,0.13)',
  },
  {
    id: 'bathroom',
    emoji: '🚻',
    label: { en: 'Bathroom', hi: 'बाथरूम', mr: 'स्वच्छतागृह' },
    message: {
      en: 'I need to use the bathroom urgently.',
      hi: 'मुझे तुरंत बाथरूम जाना है।',
      mr: 'मला तातडीने स्वच्छतागृहात जायचे आहे.',
    },
    color: '#10B981',
    bg: 'rgba(16,185,129,0.13)',
  },
  {
    id: 'happy',
    emoji: '😊',
    label: { en: 'Happy', hi: 'खुश', mr: 'आनंदी' },
    message: {
      en: 'I am happy right now.',
      hi: 'मैं अभी बहुत खुश हूँ।',
      mr: 'मी आत्ता खूप आनंदी आहे.',
    },
    color: '#EC4899',
    bg: 'rgba(236,72,153,0.13)',
  },
];

export default function PictureBoard({ language = 'en' }) {
  const [activeId, setActiveId]     = useState(null);
  const [lastSpoken, setLastSpoken] = useState(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Reset last spoken display when language changes
  useEffect(() => {
    setLastSpoken(null);
    setActiveId(null);
    setIsSpeaking(false);
  }, [language]);

  const handleTap = (btn) => {
    if (isSpeaking) return; // debounce rapid taps
    const message = btn.message[language] || btn.message.en;

    setActiveId(btn.id);
    setIsSpeaking(true);
    setLastSpoken({ text: message, btn });

    speak(message, language, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => {
        setIsSpeaking(false);
        setTimeout(() => setActiveId(null), 400);
      },
      onError: () => {
        setIsSpeaking(false);
        setTimeout(() => setActiveId(null), 400);
      },
    });
  };

  return (
    <div className="picture-board">
      <div className="section-header">
        <div className="section-icon">🖼️</div>
        <div>
          <h2>Quick Communication</h2>
          <p>Tap a picture — speaks instantly, works offline</p>
        </div>
        <div className="offline-badge">📶 Offline Ready</div>
      </div>

      <div className="picture-grid">
        {BUTTONS.map((btn) => (
          <button
            key={btn.id}
            className={`picture-btn ${activeId === btn.id ? 'active' : ''}`}
            style={{ '--btn-color': btn.color, '--btn-bg': btn.bg }}
            onClick={() => handleTap(btn)}
            aria-label={`${btn.label[language] || btn.label.en}: ${btn.message[language] || btn.message.en}`}
            disabled={isSpeaking && activeId !== btn.id}
          >
            <div className="btn-emoji">{btn.emoji}</div>
            <div className="btn-label">{btn.label[language] || btn.label.en}</div>
            {activeId === btn.id && <div className="btn-ripple" />}
          </button>
        ))}
      </div>

      {lastSpoken && (
        <div className={`last-spoken ${isSpeaking ? 'speaking' : ''}`}>
          <div className="last-spoken-label">
            {isSpeaking
              ? <><span className="pulse-dot" /> Speaking…</>
              : <>✓ Last spoken</>
            }
          </div>
          <div className="last-spoken-text">
            <span className="last-spoken-emoji">{lastSpoken.btn.emoji}</span>
            &ldquo;{lastSpoken.text}&rdquo;
          </div>
        </div>
      )}
    </div>
  );
}
