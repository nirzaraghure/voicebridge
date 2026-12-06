// ---------------------------------------------------------------------------
// VoiceBridge smart sentence builder.
// Rule-based intent detection that runs 100% on-device, so it is free,
// instant and works with no internet. Optional Gemini enhancement can be
// layered on top when a free API key is configured.
// ---------------------------------------------------------------------------

import { getTile } from '../data/board';
import { hasGeminiKey, geminiSentence } from './gemini';

// ---------------------------------------------------------------------------
// Language detection (Devanagari + selected language)
// ---------------------------------------------------------------------------
const DEVANAGARI = /[\u0900-\u097F]/;

export function detectLanguage(input, selected = 'en') {
  const text = String(input || '');
  if (!DEVANAGARI.test(text)) {
    // Hinglish written in Latin script keeps the user's chosen language.
    return selected === 'hi' || selected === 'mr' ? selected : 'en';
  }
  // If Marathi is selected, keep it; otherwise treat Devanagari as Hindi.
  return selected === 'mr' ? 'mr' : 'hi';
}

// ---------------------------------------------------------------------------
// Normalisation & fuzzy matching
// ---------------------------------------------------------------------------
const SYNONYMS = {
  plz: 'please',
  pls: 'please',
  thx: 'thanks',
  thanx: 'thanks',
  dr: 'doctor',
  mummy: 'mother',
  mom: 'mother',
  mum: 'mother',
  maa: 'mother',
  amma: 'mother',
  papa: 'father',
  dad: 'father',
  daddy: 'father',
  sis: 'sister',
  bro: 'brother',
};

export function normalise(input) {
  return String(input || '')
    .toLowerCase()
    .replace(/[.,!?;:"'“”‘’()[\]{}।]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => SYNONYMS[t] || t);
}

function levenshtein(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const prev = new Array(b.length + 1);
  for (let j = 0; j <= b.length; j += 1) prev[j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    let last = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const tmp = prev[j];
      prev[j] = Math.min(
        prev[j] + 1,
        prev[j - 1] + 1,
        last + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
      last = tmp;
    }
  }
  return prev[b.length];
}

function tokenScore(token, word) {
  if (!token || !word) return 0;
  if (token === word) return 1;
  if (word.length >= 4 && token.length >= 4) {
    if (token.startsWith(word) || word.startsWith(token)) return 0.78;
    if (Math.abs(token.length - word.length) <= 1 && levenshtein(token, word) <= 1) {
      return 0.72;
    }
  }
  return 0;
}

function bestTokenScore(tokens, words) {
  let best = 0;
  for (const word of words) {
    const w = word.toLowerCase();
    for (const token of tokens) {
      const s = tokenScore(token, w);
      if (s > best) best = s;
      if (best === 1) return 1;
    }
  }
  return best;
}

function chip(emoji, label, language) {
  return { emoji, label: label[language] || label.en };
}

const CHIP_HELLO = { emoji: '👋', label: { en: 'Hello', hi: 'नमस्ते', mr: 'नमस्कार' } };
const CHIP_BYE = { emoji: '👋', label: { en: 'Goodbye', hi: 'अलविदा', mr: 'निरोप' } };
const CHIP_CUSTOM = {
  emoji: '💬',
  label: { en: 'Custom message', hi: 'अपना संदेश', mr: 'स्वतःचा संदेश' },
};
const CHIP_CALL = { emoji: '📞', label: { en: 'Call', hi: 'कॉल', mr: 'कॉल' } };
const CHIP_GO = { emoji: '🚶', label: { en: 'Go', hi: 'जाना', mr: 'जायचे' } };
const CHIP_PAIN = { emoji: '🤕', label: { en: 'Pain', hi: 'दर्द', mr: 'वेदना' } };

// ---------------------------------------------------------------------------
// Intent vocabulary (ids match the Quick Talk tiles, so the tile sentence and
// label are reused — no duplicated translations).
// ---------------------------------------------------------------------------
const INTENT_WORDS = {
  water: ['water', 'drink', 'drinking', 'thirsty', 'thirst', 'pani', 'paani', 'पानी', 'पाणी', 'प्यास', 'तहान'],
  food: ['food', 'eat', 'eating', 'hungry', 'hunger', 'meal', 'breakfast', 'lunch', 'dinner', 'khana', 'khaana', 'भूख', 'खाना', 'जेवण', 'भूक', 'नाश्ता'],
  bathroom: ['bathroom', 'toilet', 'washroom', 'loo', 'potty', 'बाथरूम', 'स्वच्छतागृह', 'शौचालय', 'टॉयलेट'],
  sleep: ['sleep', 'sleepy', 'rest', 'tired', 'exhausted', 'neend', 'nind', 'सोना', 'नींद', 'झोप', 'आराम', 'थकान', 'थकवा'],
  medicine: ['medicine', 'medicines', 'tablet', 'tablets', 'pill', 'pills', 'dawa', 'davai', 'दवा', 'औषध', 'गोली'],
  phone: ['phone', 'mobile', 'cellphone', 'फोन', 'फ़ोन', 'मोबाइल'],
  blanket: ['blanket', 'cover', 'warmth', 'kambal', 'कंबल', 'घोंगडी'],
  light: ['light', 'lamp', 'lights', 'batti', 'बत्ती', 'दिवा', 'लाइट'],
  tv: ['tv', 'television', 'टीवी', 'टीव्ही'],
  music: ['music', 'song', 'songs', 'gana', 'gaana', 'संगीत', 'गाना', 'गाणे'],
  glasses: ['glasses', 'spectacles', 'chashma', 'चश्मा', 'चष्मा'],
  pain: ['pain', 'hurt', 'hurts', 'hurting', 'ache', 'aching', 'sore', 'dard', 'दर्द', 'वेदना', 'दुख', 'दुखत'],
  happy: ['happy', 'fine', 'good', 'great', 'okay', 'khush', 'खुश', 'ठीक', 'आनंद', 'आनंदी', 'बरं'],
  sad: ['sad', 'unhappy', 'depressed', 'low', 'udas', 'उदास', 'दुःख', 'दुःखी'],
  scared: ['scared', 'afraid', 'fear', 'frightened', 'anxious', 'dar', 'डर', 'भीती', 'घबराहट'],
  lonely: ['lonely', 'alone', 'akela', 'अकेला', 'एकटे', 'अकेले'],
  angry: ['angry', 'mad', 'gussa', 'गुस्सा', 'राग'],
  hot: ['hot', 'heat', 'warm', 'garmi', 'गर्मी', 'उकाडा', 'गरम'],
  cold: ['cold', 'chilly', 'freezing', 'thand', 'ठंड', 'थंडी'],
  love: ['love', 'pyar', 'pyaar', 'prem', 'प्यार', 'प्रेम'],
  doctor: ['doctor', 'physician', 'डॉक्टर'],
  nurse: ['nurse', 'नर्स'],
  dizzy: ['dizzy', 'giddy', 'chakkar', 'चक्कर', 'गरगरणे'],
  breathe: ['breathe', 'breathing', 'breath', 'saans', 'साँस', 'श्वास'],
  vomit: ['vomit', 'vomiting', 'nausea', 'nauseous', 'ulti', 'उल्टी', 'उलटी'],
  itch: ['itch', 'itchy', 'itching', 'khujli', 'खुजली', 'खाज'],
  mother: ['mother', 'आई', 'माँ', 'मम्मी', 'अम्मा'],
  father: ['father', 'पिता', 'वडील', 'बाबा'],
  family: ['family', 'parivar', 'परिवार', 'कुटुंब'],
  friend: ['friend', 'dost', 'mitra', 'दोस्त', 'मित्र', 'मैत्रीण'],
  walk: ['walk', 'walking', 'stroll', 'tahalna', 'fir', 'टहल', 'फिर'],
  sit: ['sit', 'sitting', 'baith', 'बैठ', 'बसा'],
  home: ['home', 'ghar', 'घर', 'घरी'],
  outside: ['outside', 'out', 'bahar', 'बाहर', 'बाहेर'],
  wash: ['wash', 'washing', 'shower', 'bath', 'dhona', 'धोना', 'धुणे', 'नहाना'],
  help: ['help', 'emergency', 'urgent', 'madad', 'मदद', 'मदत', 'सहायता'],
  stop: ['stop', 'wait', 'ruko', 'थांबा', 'रुको'],
  thanks: ['thank', 'thanks', 'thankyou', 'dhanyavad', 'धन्यवाद', 'थैंक'],
  yes: ['yes', 'yeah', 'yep', 'haan', 'हाँ', 'हो'],
  no: ['no', 'nahi', 'नहीं', 'नाही'],
  more: ['more', 'again', 'aur', 'और', 'अजून'],
};

// ---------------------------------------------------------------------------
// People (for “call my …” and “go home with …”)
// ---------------------------------------------------------------------------
const PERSONS = {
  mother: {
    en: 'mother', hi: 'माँ', mr: 'आई', icon: '👩',
    hiPoss: 'मेरी', mrObj: 'आईला',
    words: ['mother', 'आई', 'माँ', 'मम्मी', 'अम्मा'],
    label: { en: 'Mother', hi: 'माँ', mr: 'आई' },
  },
  father: {
    en: 'father', hi: 'पिता', mr: 'वडील', icon: '👨',
    hiPoss: 'मेरे', mrObj: 'वडिलांना',
    words: ['father', 'पिता', 'वडील', 'बाबा'],
    label: { en: 'Father', hi: 'पिता', mr: 'वडील' },
  },
  sister: {
    en: 'sister', hi: 'बहन', mr: 'बहीण', icon: '👧',
    hiPoss: 'मेरी', mrObj: 'बहिणीला',
    words: ['sister', 'बहन', 'बहीण'],
    label: { en: 'Sister', hi: 'बहन', mr: 'बहीण' },
  },
  brother: {
    en: 'brother', hi: 'भाई', mr: 'भाऊ', icon: '👦',
    hiPoss: 'मेरे', mrObj: 'भावाला',
    words: ['brother', 'भाई', 'भाऊ'],
    label: { en: 'Brother', hi: 'भाई', mr: 'भाऊ' },
  },
  friend: {
    en: 'friend', hi: 'दोस्त', mr: 'मित्र', icon: '🧑',
    hiPoss: 'मेरे', mrObj: 'मित्राला',
    words: ['friend', 'दोस्त', 'मित्र', 'मैत्रीण'],
    label: { en: 'Friend', hi: 'दोस्त', mr: 'मित्र' },
  },
  family: {
    en: 'family', hi: 'परिवार', mr: 'कुटुंब', icon: '👪',
    hiPoss: 'मेरे', mrObj: 'कुटुंबाला',
    words: ['family', 'परिवार', 'कुटुंब'],
    label: { en: 'Family', hi: 'परिवार', mr: 'कुटुंब' },
  },
};

const CALL_WORDS = ['call', 'phone', 'ring', 'dial', 'bula', 'bulao', 'bulava', 'bolva', 'bolav', 'बुल', 'बोलव', 'फोन', 'कॉल'];

// ---------------------------------------------------------------------------
// Body parts (for “pain in my ___”)
// ---------------------------------------------------------------------------
const BODY_PARTS = {
  head: {
    en: 'head', hi: 'सिर', mrLoc: 'डोक्यात', icon: '🙂', label: { en: 'head', hi: 'सिर', mr: 'डोके' },
    words: ['head', 'सिर', 'डोके'],
  },
  stomach: {
    en: 'stomach', hi: 'पेट', mrLoc: 'पोटात', icon: '🫃', label: { en: 'stomach', hi: 'पेट', mr: 'पोट' },
    words: ['stomach', 'tummy', 'belly', 'pet', 'पेट', 'पोट'],
  },
  chest: {
    en: 'chest', hi: 'सीना', mrLoc: 'छातीत', icon: '🫀', label: { en: 'chest', hi: 'सीना', mr: 'छाती' },
    words: ['chest', 'सीना', 'छाती'],
  },
  back: {
    en: 'back', hi: 'पीठ', mrLoc: 'पाठीत', icon: '🔙', label: { en: 'back', hi: 'पीठ', mr: 'पाठ' },
    words: ['back', 'kamar', 'पीठ', 'पाठ', 'कमर', 'कंबर'],
  },
  leg: {
    en: 'leg', hi: 'पैर', mrLoc: 'पायात', icon: '🦵', label: { en: 'leg', hi: 'पैर', mr: 'पाय' },
    words: ['leg', 'pair', 'पैर', 'पाय'],
  },
  knee: {
    en: 'knee', hi: 'घुटना', mrLoc: 'गुडघ्यात', icon: '🦵', label: { en: 'knee', hi: 'घुटना', mr: 'गुडघा' },
    words: ['knee', 'घुटना', 'गुडघा'],
  },
  arm: {
    en: 'arm', hi: 'बांह', mrLoc: 'हातात', icon: '💪', label: { en: 'arm', hi: 'बांह', mr: 'बाहू' },
    words: ['arm', 'bahu', 'बांह', 'बाहू'],
  },
  hand: {
    en: 'hand', hi: 'हाथ', mrLoc: 'हातात', icon: '🖐️', label: { en: 'hand', hi: 'हाथ', mr: 'हात' },
    words: ['hand', 'हाथ', 'हात'],
  },
  neck: {
    en: 'neck', hi: 'गर्दन', mrLoc: 'मानेत', icon: '🧣', label: { en: 'neck', hi: 'गर्दन', mr: 'मान' },
    words: ['neck', 'गर्दन', 'मान'],
  },
  tooth: {
    en: 'tooth', hi: 'दांत', mrLoc: 'दातात', icon: '🦷', label: { en: 'tooth', hi: 'दांत', mr: 'दात' },
    words: ['tooth', 'teeth', 'दांत', 'दात'],
  },
  eye: {
    en: 'eye', hi: 'आँख', mrLoc: 'डोळ्यात', icon: '👁️', label: { en: 'eye', hi: 'आँख', mr: 'डोळा' },
    words: ['eye', 'eyes', 'आँख', 'डोळा', 'डोळे'],
  },
  ear: {
    en: 'ear', hi: 'कान', mrLoc: 'कानात', icon: '👂', label: { en: 'ear', hi: 'कान', mr: 'कान' },
    words: ['ear', 'कान'],
  },
  throat: {
    en: 'throat', hi: 'गला', mrLoc: 'घशात', icon: '🗣️', label: { en: 'throat', hi: 'गला', mr: 'घसा' },
    words: ['throat', 'गला', 'घसा'],
  },
};

const PAIN_WORDS = ['pain', 'hurt', 'hurts', 'hurting', 'ache', 'aching', 'sore', 'dard', 'दर्द', 'वेदना', 'दुख', 'दुखत'];
const NEGATION_WORDS = ['not', 'no', 'dont', 'nahi', 'नहीं', 'नाही', 'मत'];

const GO_WORDS = ['go', 'going', 'jana', 'jaana', 'jao', 'chalo', 'जाना', 'जायचे', 'जाऊ', 'चलो', 'निघा'];

const PLACES = {
  home: {
    en: 'home', hi: 'घर', mr: 'घरी', icon: '🏠', label: { en: 'home', hi: 'घर', mr: 'घर' },
    words: ['home', 'ghar', 'घर', 'घरी'],
  },
  hospital: {
    en: 'hospital', hi: 'अस्पताल', mr: 'रुग्णालयात', icon: '🏥', label: { en: 'hospital', hi: 'अस्पताल', mr: 'रुग्णालय' },
    words: ['hospital', 'aspatal', 'अस्पताल', 'रुग्णालय'],
  },
  outside: {
    en: 'outside', hi: 'बाहर', mr: 'बाहेर', icon: '🌳', label: { en: 'outside', hi: 'बाहर', mr: 'बाहेर' },
    words: ['outside', 'out', 'bahar', 'बाहर', 'बाहेर'],
  },
  bathroom: {
    en: 'bathroom', hi: 'बाथरूम', mr: 'स्वच्छतागृहात', icon: '🚻', label: { en: 'bathroom', hi: 'बाथरूम', mr: 'स्वच्छतागृह' },
    words: ['bathroom', 'toilet', 'बाथरूम', 'स्वच्छतागृह'],
  },
  bed: {
    en: 'bed', hi: 'बिस्तर', mr: 'अंथरुणावर', icon: '🛏️', label: { en: 'bed', hi: 'बिस्तर', mr: 'अंथरुण' },
    words: ['bed', 'बिस्तर', 'अंथरुण'],
  },
};

// ---------------------------------------------------------------------------
// Detection helpers
// ---------------------------------------------------------------------------
function findByWords(tokens, map) {
  let best = null;
  let bestScore = 0;
  for (const item of Object.values(map)) {
    const score = bestTokenScore(tokens, item.words);
    if (score > bestScore) {
      best = item;
      bestScore = score;
    }
  }
  return best ? { item: best, score: bestScore } : null;
}

function hasAny(tokens, words, threshold = 0.78) {
  return bestTokenScore(tokens, words) >= threshold;
}

function isGreeting(tokens) {
  if (!tokens.length || tokens.length > 5) return false;
  const first = tokens[0];
  const greetings = ['hello', 'hi', 'hey', 'namaste', 'namaskar', 'namaskaram', 'salam', 'morning', 'evening', 'afternoon'];
  if (greetings.includes(first)) return true;
  if (first === 'good' && ['morning', 'evening', 'afternoon', 'day'].includes(tokens[1])) return true;
  if (tokens.includes('how') && (tokens.includes('you') || tokens.includes('are'))) return true;
  if (tokens.includes('kaise') || tokens.includes('kase') || tokens.includes('kasa')) return true;
  return false;
}

function isGoodbye(tokens) {
  const words = ['bye', 'goodbye', 'alvida', 'nirop', 'अलविदा', 'निरोप'];
  return tokens.length <= 4 && hasAny(tokens, words);
}

const GREETING_TEXT = {
  en: 'Hello! How are you today?',
  hi: 'नमस्ते! आप कैसे हैं?',
  mr: 'नमस्कार! तुम्ही कसे आहात?',
};

const GOODBYE_TEXT = {
  en: 'Goodbye! Take care.',
  hi: 'अलविदा! अपना ख्याल रखें।',
  mr: 'निरोप! स्वतःची काळजी घ्या.',
};

const NO_PAIN_TEXT = {
  en: 'I am not in pain right now.',
  hi: 'अभी मुझे दर्द नहीं है।',
  mr: 'आत्ता मला वेदना नाही.',
};

// ---------------------------------------------------------------------------
// Main local builder
// ---------------------------------------------------------------------------
export function buildLocal(input, selectedLanguage = 'en') {
  const language = detectLanguage(input, selectedLanguage);
  const tokens = normalise(input);
  const raw = String(input || '').trim();

  const finish = (text, intents, confidence) => ({
    text,
    language,
    intents,
    confidence,
    source: 'offline',
  });

  if (!tokens.length) return finish('', [], 0);

  if (isGreeting(tokens)) {
    return finish(GREETING_TEXT[language], [chip(CHIP_HELLO.emoji, CHIP_HELLO.label, language)], 96);
  }

  if (isGoodbye(tokens)) {
    return finish(GOODBYE_TEXT[language], [chip(CHIP_BYE.emoji, CHIP_BYE.label, language)], 94);
  }

  const person = findByWords(tokens, PERSONS);
  const wantsCall = hasAny(tokens, CALL_WORDS, 0.7);
  const homePlace = findByWords(tokens, { home: PLACES.home });

  // “Call my mother”
  if (person && wantsCall) {
    const p = person.item;
    let text;
    if (language === 'hi') text = `कृपया ${p.hiPoss} ${p.hi} को बुलाइए।`;
    else if (language === 'mr') text = `कृपया माझ्या ${p.mrObj} बोलवा.`;
    else text = `Please call my ${p.en}.`;
    return finish(
      text,
      [chip(p.icon, p.label, language), chip(CHIP_CALL.emoji, CHIP_CALL.label, language)],
      95
    );
  }

  // “Mummy home” → go home with mother
  if (person && homePlace) {
    const p = person.item;
    let text;
    if (language === 'hi') text = `मुझे ${p.hi} के साथ घर जाना है।`;
    else if (language === 'mr') text = `मला ${p.mr} सोबत घरी जायचे आहे.`;
    else text = `I want to go home with my ${p.en}.`;
    return finish(
      text,
      [chip(p.icon, p.label, language), chip(PLACES.home.icon, PLACES.home.label, language)],
      93
    );
  }

  // Negated pain
  const hasPainWord = hasAny(tokens, PAIN_WORDS, 0.72);
  const hasNegation = hasAny(tokens, NEGATION_WORDS, 1);
  if (hasPainWord && hasNegation) {
    return finish(NO_PAIN_TEXT[language], [chip(CHIP_PAIN.emoji, CHIP_PAIN.label, language)], 88);
  }

  // “Pain in my stomach”
  const bodyPart = findByWords(tokens, BODY_PARTS);
  if (bodyPart && hasPainWord) {
    const part = bodyPart.item;
    let text;
    if (language === 'hi') text = `मुझे ${part.hi} में दर्द है। कृपया मदद करें।`;
    else if (language === 'mr') text = `मला ${part.mrLoc} वेदना होत आहे. कृपया मदत करा.`;
    else text = `My ${part.en} hurts. Please help me.`;
    return finish(
      text,
      [chip(part.icon, part.label, language), chip(CHIP_PAIN.emoji, CHIP_PAIN.label, language)],
      94
    );
  }

  // “I want to go home”
  const place = findByWords(tokens, PLACES);
  if (place && hasAny(tokens, GO_WORDS, 0.7)) {
    const p = place.item;
    let text;
    if (language === 'hi') text = `मुझे ${p.hi} जाना है।`;
    else if (language === 'mr') text = `मला ${p.mr} जायचे आहे.`;
    else {
      const needsThe = !['home', 'outside'].includes(p.en);
      text = `I want to go ${needsThe ? 'to the ' : ''}${p.en}.`;
    }
    return finish(
      text,
      [chip(p.icon, p.label, language), chip(CHIP_GO.emoji, CHIP_GO.label, language)],
      92
    );
  }

  // Score every intent
  const scored = Object.entries(INTENT_WORDS)
    .map(([id, words]) => ({ id, score: bestTokenScore(tokens, words) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length) {
    const primary = getTile(scored[0].id);
    if (primary) {
      const intents = scored
        .slice(0, 2)
        .map((entry) => getTile(entry.id))
        .filter(Boolean)
        .map((tile) => chip(tile.emoji, tile.label, language));
      const text = primary.message[language] || primary.message.en;
      const confidence = Math.min(96, Math.round(62 + scored[0].score * 12));
      return finish(text, intents, confidence);
    }
  }

  // Fallback: keep the user's own words, wrapped kindly.
  const cleaned = raw.replace(/[.।]+$/, '').trim();
  let text;
  if (language === 'hi') text = `मेरी बात सुनिए: ${cleaned}।`;
  else if (language === 'mr') text = `माझे ऐका: ${cleaned}.`;
  else text = `I would like to say: ${cleaned}.`;
  return finish(text, [chip(CHIP_CUSTOM.emoji, CHIP_CUSTOM.label, language)], 55);
}

// ---------------------------------------------------------------------------
// Public API — offline first, optional Gemini enhancement.
// ---------------------------------------------------------------------------
export async function buildSentence(input, selectedLanguage = 'en') {
  const local = buildLocal(input, selectedLanguage);

  if (hasGeminiKey() && local.text) {
    const enhanced = await geminiSentence(input, local.language);
    if (enhanced) {
      return {
        ...local,
        text: enhanced,
        source: 'gemini',
        confidence: 98,
      };
    }
  }

  // A tiny pause makes the “building” state feel deliberate without slowing
  // the demo down.
  await new Promise((resolve) => setTimeout(resolve, 220));
  return local;
}

export const SMART_ENGINE_IS_LOCAL = !hasGeminiKey();
