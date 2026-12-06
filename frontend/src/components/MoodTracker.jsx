import React, { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';

const MOODS = [
  {
    id: 'great',
    emoji: '😄',
    label: { en: 'Great', hi: 'बहुत अच्छा', mr: 'खूप छान' },
    message: {
      en: 'I am feeling great today! I am very happy.',
      hi: 'मैं आज बहुत अच्छा महसूस कर रहा/रही हूँ! मैं बहुत खुश हूँ।',
      mr: 'मी आज खूप छान वाटत आहे! मी खूप आनंदी आहे.',
    },
    color: '#10B981',
  },
  {
    id: 'good',
    emoji: '🙂',
    label: { en: 'Good', hi: 'ठीक है', mr: 'बरं आहे' },
    message: {
      en: 'I am feeling good today, thank you.',
      hi: 'मैं आज ठीक महसूस कर रहा/रही हूँ, धन्यवाद।',
      mr: 'मी आज बरे वाटत आहे, धन्यवाद.',
    },
    color: '#6C63FF',
  },
  {
    id: 'okay',
    emoji: '😐',
    label: { en: 'Okay', hi: 'ठीक-ठाक', mr: 'ठीक आहे' },
    message: {
      en: 'I am feeling okay, not great but managing.',
      hi: 'मैं ठीक-ठाक हूँ, बहुत अच्छा नहीं लेकिन ठीक है।',
      mr: 'मी ठीक आहे, खूप छान नाही पण सांभाळत आहे.',
    },
    color: '#F59E0B',
  },
  {
    id: 'sad',
    emoji: '😢',
    label: { en: 'Sad', hi: 'उदास', mr: 'दुःखी' },
    message: {
      en: 'I am feeling sad right now. I need some comfort.',
      hi: 'मैं अभी उदास महसूस कर रहा/रही हूँ। मुझे कुछ सांत्वना चाहिए।',
      mr: 'मी आत्ता दुःखी वाटत आहे. मला थोडा आधार हवा आहे.',
    },
    color: '#3B82F6',
  },
  {
    id: 'pain',
    emoji: '😣',
    label: { en: 'In Pain', hi: 'दर्द में', mr: 'वेदनेत' },
    message: {
      en: 'I am in pain right now. Please help me.',
      hi: 'मुझे अभी दर्द हो रहा है। कृपया मेरी मदद करें।',
      mr: 'मला आत्ता वेदना होत आहेत. कृपया माझी मदत करा.',
    },
    color: '#EF4444',
  },
  {
    id: 'scared',
    emoji: '😨',
    label: { en: 'Scared', hi: 'डरा हुआ', mr: 'घाबरलेलो' },
    message: {
      en: 'I am feeling scared and anxious. Please stay with me.',
      hi: 'मैं डरा/डरी हुआ/हुई और चिंतित हूँ। कृपया मेरे साथ रहें।',
      mr: 'मला भीती वाटत आहे आणि मी घाबरलो/घाबरले आहे. कृपया माझ्यासोबत राहा.',
    },
    color: '#8B5CF6',
  },
  {
    id: 'tired',
    emoji: '😴',
    label: { en: 'Tired', hi: 'थका हुआ', mr: 'थकलेलो' },
    message: {
      en: 'I am feeling very tired and need to rest.',
      hi: 'मैं बहुत थका/थकी हुआ/हुई हूँ और आराम करना चाहता/चाहती हूँ।',
      mr: 'मला खूप थकवा आला आहे आणि मला आराम करायचा आहे.',
    },
    color: '#94A3B8',
  },
  {
    id: 'bored',
    emoji: '😑',
    label: { en: 'Bored', hi: 'बोर हो रहा', mr: 'कंटाळा' },
    message: {
      en: 'I am bored. Can we do something together?',
      hi: 'मुझे बोरियत हो रही है। क्या हम कुछ साथ में कर सकते हैं?',
      mr: 'मला कंटाळा आला आहे. आपण काहीतरी एकत्र करूया का?',
    },
    color: '#EC4899',
  },
];

export default function MoodTracker() {
  const { language, say } = useApp();
  const [selectedId, setSelectedId] = useState(null);
  const [justSpoke, setJustSpoke] = useState(false);

  const handleMood = (mood) => {
    setSelectedId(mood.id);
    const msg = mood.message[language] || mood.message.en;
    say(msg, {
      source: 'mood',
      icon: mood.emoji,
      label: mood.label[language] || mood.label.en,
      forceSpeak: true,
    });
    setJustSpoke(true);
    setTimeout(() => setJustSpoke(false), 2000);
  };

  const selectedMood = MOODS.find((m) => m.id === selectedId);

  return (
    <div className="mood-tracker">
      <div className="mood-tracker__header">
        <span className="mood-tracker__title-icon">🌈</span>
        <div>
          <h2 className="mood-tracker__title">
            {{ en: 'How are you feeling?', hi: 'आप कैसा महसूस कर रहे हैं?', mr: 'तुम्हाला कसे वाटत आहे?' }[language] || 'How are you feeling?'}
          </h2>
          <p className="mood-tracker__sub">
            {{ en: 'Tap your mood — it speaks for you', hi: 'अपना मूड टैप करें — यह आपके लिए बोलेगा', mr: 'तुमचा मूड टॅप करा — हे तुमच्यासाठी बोलेल' }[language] || 'Tap your mood — it speaks for you'}
          </p>
        </div>
        {selectedMood && (
          <div
            className={`mood-tracker__selected ${justSpoke ? 'is-speaking' : ''}`}
            style={{ '--mood-color': selectedMood.color }}
          >
            <span>{selectedMood.emoji}</span>
            <span>{selectedMood.label[language] || selectedMood.label.en}</span>
            {justSpoke && <span className="mood-tracker__speaking-dot" />}
          </div>
        )}
      </div>

      <div className="mood-grid">
        {MOODS.map((mood) => (
          <button
            key={mood.id}
            type="button"
            className={`mood-btn ${selectedId === mood.id ? 'is-active' : ''}`}
            style={{ '--mood-color': mood.color }}
            onClick={() => handleMood(mood)}
            aria-label={`${mood.label[language] || mood.label.en}: ${mood.message[language] || mood.message.en}`}
            aria-pressed={selectedId === mood.id}
          >
            <span className="mood-btn__emoji">{mood.emoji}</span>
            <span className="mood-btn__label">{mood.label[language] || mood.label.en}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
