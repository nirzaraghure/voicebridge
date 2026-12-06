import React, { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';

// Pre-built sentence templates — tap one to hear it immediately.
// Grouped into 4 categories for easy scanning.
const STARTER_GROUPS = [
  {
    id: 'needs',
    icon: '🙋',
    label: { en: 'I Need', hi: 'मुझे चाहिए', mr: 'मला हवे' },
    color: '#3B82F6',
    starters: [
      {
        id: 'need-water',
        emoji: '💧',
        short: { en: 'Water', hi: 'पानी', mr: 'पाणी' },
        message: {
          en: 'I need some water please.',
          hi: 'मुझे थोड़ा पानी चाहिए, कृपया।',
          mr: 'मला थोडे पाणी हवे, कृपया.',
        },
      },
      {
        id: 'need-food',
        emoji: '🍽️',
        short: { en: 'Food', hi: 'खाना', mr: 'जेवण' },
        message: {
          en: 'I am hungry, I would like some food.',
          hi: 'मुझे भूख लगी है, मुझे खाना चाहिए।',
          mr: 'मला भूक लागली आहे, मला जेवण हवे आहे.',
        },
      },
      {
        id: 'need-medicine',
        emoji: '💊',
        short: { en: 'Medicine', hi: 'दवाई', mr: 'औषध' },
        message: {
          en: 'I need my medicine now, please.',
          hi: 'मुझे अभी मेरी दवाई चाहिए, कृपया।',
          mr: 'मला आत्ता माझे औषध हवे आहे, कृपया.',
        },
      },
      {
        id: 'need-bathroom',
        emoji: '🚻',
        short: { en: 'Bathroom', hi: 'बाथरूम', mr: 'स्वच्छतागृह' },
        message: {
          en: 'I need to use the bathroom urgently.',
          hi: 'मुझे तुरंत बाथरूम जाना है।',
          mr: 'मला तातडीने स्वच्छतागृहात जायचे आहे.',
        },
      },
      {
        id: 'need-help',
        emoji: '🆘',
        short: { en: 'Help', hi: 'मदद', mr: 'मदत' },
        message: {
          en: 'I need help, please come to me.',
          hi: 'मुझे मदद चाहिए, कृपया मेरे पास आएं।',
          mr: 'मला मदत हवी आहे, कृपया माझ्याकडे या.',
        },
      },
      {
        id: 'need-rest',
        emoji: '😴',
        short: { en: 'Rest', hi: 'आराम', mr: 'आराम' },
        message: {
          en: 'I need to rest now, I am very tired.',
          hi: 'मुझे अभी आराम करना है, मैं बहुत थका/थकी हूँ।',
          mr: 'मला आता आराम करायचा आहे, मला खूप थकवा आला आहे.',
        },
      },
    ],
  },
  {
    id: 'feelings',
    icon: '💬',
    label: { en: 'I Feel', hi: 'मुझे लग रहा है', mr: 'मला वाटत आहे' },
    color: '#EC4899',
    starters: [
      {
        id: 'feel-pain',
        emoji: '😣',
        short: { en: 'Pain here', hi: 'यहाँ दर्द', mr: 'येथे वेदना' },
        message: {
          en: 'I am feeling pain, please help me.',
          hi: 'मुझे दर्द हो रहा है, कृपया मेरी मदद करें।',
          mr: 'मला वेदना होत आहेत, कृपया माझी मदत करा.',
        },
      },
      {
        id: 'feel-dizzy',
        emoji: '😵',
        short: { en: 'Dizzy', hi: 'चक्कर', mr: 'गरगरणे' },
        message: {
          en: 'I am feeling dizzy, I need to sit down.',
          hi: 'मुझे चक्कर आ रहे हैं, मुझे बैठना है।',
          mr: 'मला गरगरत आहे, मला बसायचे आहे.',
        },
      },
      {
        id: 'feel-hot',
        emoji: '🥵',
        short: { en: 'Hot', hi: 'गर्मी', mr: 'उकडत आहे' },
        message: {
          en: 'I am feeling very hot, can you help me cool down?',
          hi: 'मुझे बहुत गर्मी लग रही है, क्या आप मुझे ठंडा करने में मदद करेंगे?',
          mr: 'मला खूप उकडत आहे, तुम्ही मला थंड करण्यात मदत करू शकता का?',
        },
      },
      {
        id: 'feel-cold',
        emoji: '🥶',
        short: { en: 'Cold', hi: 'ठंड', mr: 'थंडी' },
        message: {
          en: 'I am feeling cold, please give me a blanket.',
          hi: 'मुझे ठंड लग रही है, कृपया मुझे कंबल दें।',
          mr: 'मला थंडी वाटत आहे, कृपया मला घोंगडी द्या.',
        },
      },
      {
        id: 'feel-lonely',
        emoji: '🤍',
        short: { en: 'Lonely', hi: 'अकेला', mr: 'एकटे' },
        message: {
          en: 'I am feeling lonely, please sit with me for a while.',
          hi: 'मैं अकेलापन महसूस कर रहा/रही हूँ, कृपया थोड़ी देर मेरे साथ बैठें।',
          mr: 'मला एकटे वाटत आहे, कृपया थोडा वेळ माझ्यासोबत बसा.',
        },
      },
      {
        id: 'feel-happy',
        emoji: '😊',
        short: { en: 'Happy', hi: 'खुश', mr: 'आनंदी' },
        message: {
          en: 'I am feeling happy today, thank you.',
          hi: 'मैं आज खुश हूँ, आपका धन्यवाद।',
          mr: 'मी आज आनंदी आहे, तुमचे आभार.',
        },
      },
    ],
  },
  {
    id: 'people',
    icon: '👥',
    label: { en: 'Call / Contact', hi: 'फोन / संपर्क', mr: 'फोन / संपर्क' },
    color: '#8B5CF6',
    starters: [
      {
        id: 'call-doctor',
        emoji: '👨‍⚕️',
        short: { en: 'Doctor', hi: 'डॉक्टर', mr: 'डॉक्टर' },
        message: {
          en: 'Please call the doctor, I need medical help.',
          hi: 'कृपया डॉक्टर को बुलाएं, मुझे चिकित्सा सहायता चाहिए।',
          mr: 'कृपया डॉक्टरांना बोलवा, मला वैद्यकीय मदत हवी आहे.',
        },
      },
      {
        id: 'call-nurse',
        emoji: '👩‍⚕️',
        short: { en: 'Nurse', hi: 'नर्स', mr: 'नर्स' },
        message: {
          en: 'Please call the nurse, I need assistance.',
          hi: 'कृपया नर्स को बुलाएं, मुझे सहायता चाहिए।',
          mr: 'कृपया नर्सला बोलवा, मला मदत हवी आहे.',
        },
      },
      {
        id: 'call-family',
        emoji: '👪',
        short: { en: 'Family', hi: 'परिवार', mr: 'कुटुंब' },
        message: {
          en: 'Please call my family, I want to talk to them.',
          hi: 'कृपया मेरे परिवार को फोन करें, मैं उनसे बात करना चाहता/चाहती हूँ।',
          mr: 'कृपया माझ्या कुटुंबाला फोन करा, मला त्यांच्याशी बोलायचे आहे.',
        },
      },
      {
        id: 'call-mother',
        emoji: '👩',
        short: { en: 'Mother', hi: 'माँ', mr: 'आई' },
        message: {
          en: 'Please call my mother, I need her.',
          hi: 'कृपया मेरी माँ को बुलाएं, मुझे उनकी ज़रूरत है।',
          mr: 'कृपया माझ्या आईला बोलवा, मला तिची गरज आहे.',
        },
      },
      {
        id: 'call-father',
        emoji: '👨',
        short: { en: 'Father', hi: 'पिता', mr: 'वडील' },
        message: {
          en: 'Please call my father, I need him.',
          hi: 'कृपया मेरे पिता को बुलाएं, मुझे उनकी ज़रूरत है।',
          mr: 'कृपया माझ्या वडिलांना बोलवा, मला त्यांची गरज आहे.',
        },
      },
      {
        id: 'want-alone',
        emoji: '🤫',
        short: { en: 'Privacy', hi: 'एकांत', mr: 'एकांत' },
        message: {
          en: 'I would like some privacy and quiet time please.',
          hi: 'मुझे थोड़ा एकांत और शांत समय चाहिए, कृपया।',
          mr: 'मला थोडा एकांत आणि शांत वेळ हवा आहे, कृपया.',
        },
      },
    ],
  },
  {
    id: 'daily',
    icon: '☀️',
    label: { en: 'Daily Life', hi: 'रोज़मर्रा', mr: 'दैनंदिन' },
    color: '#10B981',
    starters: [
      {
        id: 'go-home',
        emoji: '🏠',
        short: { en: 'Go home', hi: 'घर जाना', mr: 'घरी जाणे' },
        message: {
          en: 'I want to go home.',
          hi: 'मैं घर जाना चाहता/चाहती हूँ।',
          mr: 'मला घरी जायचे आहे.',
        },
      },
      {
        id: 'go-outside',
        emoji: '🌳',
        short: { en: 'Go outside', hi: 'बाहर जाना', mr: 'बाहेर जाणे' },
        message: {
          en: 'I would like to go outside for some fresh air.',
          hi: 'मैं ताज़ी हवा के लिए बाहर जाना चाहता/चाहती हूँ।',
          mr: 'मला ताजी हवेसाठी बाहेर जायचे आहे.',
        },
      },
      {
        id: 'want-tv',
        emoji: '📺',
        short: { en: 'Watch TV', hi: 'टीवी देखना', mr: 'टीव्ही पाहणे' },
        message: {
          en: 'I want to watch television.',
          hi: 'मैं टीवी देखना चाहता/चाहती हूँ।',
          mr: 'मला टीव्ही पाहायचा आहे.',
        },
      },
      {
        id: 'want-music',
        emoji: '🎵',
        short: { en: 'Music', hi: 'संगीत', mr: 'संगीत' },
        message: {
          en: 'Please play some music for me.',
          hi: 'कृपया मेरे लिए कुछ संगीत बजाएं।',
          mr: 'कृपया माझ्यासाठी संगीत लावा.',
        },
      },
      {
        id: 'want-phone',
        emoji: '📱',
        short: { en: 'My phone', hi: 'मेरा फोन', mr: 'माझा फोन' },
        message: {
          en: 'Can I please have my phone?',
          hi: 'क्या मुझे मेरा फोन मिल सकता है?',
          mr: 'मला माझा फोन मिळेल का?',
        },
      },
      {
        id: 'say-thanks',
        emoji: '🙏',
        short: { en: 'Thank you', hi: 'धन्यवाद', mr: 'धन्यवाद' },
        message: {
          en: 'Thank you so much for everything you do for me.',
          hi: 'आप मेरे लिए जो करते हैं उसके लिए बहुत-बहुत धन्यवाद।',
          mr: 'तुम्ही माझ्यासाठी जे करता त्याबद्दल खूप खूप धन्यवाद.',
        },
      },
    ],
  },
];

export default function SentenceStarter() {
  const { language, say } = useApp();
  const [activeGroup, setActiveGroup] = useState('needs');
  const [justSpoke, setJustSpoke] = useState(null);

  const group = STARTER_GROUPS.find((g) => g.id === activeGroup) || STARTER_GROUPS[0];

  const handleStarter = (starter) => {
    const msg = starter.message[language] || starter.message.en;
    say(msg, {
      source: 'starter',
      icon: starter.emoji,
      label: starter.short[language] || starter.short.en,
      forceSpeak: true,
    });
    setJustSpoke(starter.id);
    setTimeout(() => setJustSpoke(null), 1800);
  };

  return (
    <div className="sentence-starter">
      <div className="sentence-starter__header">
        <span className="sentence-starter__icon">⚡</span>
        <div>
          <h2 className="sentence-starter__title">
            {{ en: 'Quick Sentences', hi: 'तुरंत वाक्य', mr: 'त्वरित वाक्ये' }[language] || 'Quick Sentences'}
          </h2>
          <p className="sentence-starter__sub">
            {{ en: 'One tap — full sentence speaks instantly', hi: 'एक टैप — पूरा वाक्य तुरंत बोलता है', mr: 'एक टॅप — पूर्ण वाक्य लगेच बोलते' }[language] || 'One tap — full sentence speaks instantly'}
          </p>
        </div>
      </div>

      {/* Group tabs */}
      <div className="starter-tabs" role="tablist">
        {STARTER_GROUPS.map((g) => (
          <button
            key={g.id}
            type="button"
            role="tab"
            aria-selected={activeGroup === g.id}
            className={`starter-tab ${activeGroup === g.id ? 'is-active' : ''}`}
            style={{ '--group-color': g.color }}
            onClick={() => setActiveGroup(g.id)}
          >
            <span>{g.icon}</span>
            <span className="starter-tab__label">{g.label[language] || g.label.en}</span>
          </button>
        ))}
      </div>

      {/* Sentence buttons */}
      <div className="starter-grid" role="tabpanel">
        {group.starters.map((starter) => {
          const isActive = justSpoke === starter.id;
          return (
            <button
              key={starter.id}
              type="button"
              className={`starter-btn ${isActive ? 'is-speaking' : ''}`}
              style={{ '--group-color': group.color }}
              onClick={() => handleStarter(starter)}
              aria-label={`${starter.short[language] || starter.short.en}: ${starter.message[language] || starter.message.en}`}
            >
              <span className="starter-btn__emoji">{starter.emoji}</span>
              <div className="starter-btn__text">
                <span className="starter-btn__short">{starter.short[language] || starter.short.en}</span>
                <span className="starter-btn__preview">{starter.message[language] || starter.message.en}</span>
              </div>
              <span className="starter-btn__icon" aria-hidden="true">
                {isActive ? '🔊' : '▶'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
