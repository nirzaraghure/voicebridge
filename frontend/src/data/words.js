// ---------------------------------------------------------------------------
// Word bank for the tap-to-build sentence strip.
// Token ids are shared across languages so suggestions work everywhere.
// ---------------------------------------------------------------------------

const W = (id, en, hi, mr, group) => ({ id, group, label: { en, hi, mr } });

export const WORD_GROUPS = [
  { id: 'core', labelKey: 'cat.core', icon: '🔑' },
  { id: 'people', labelKey: 'cat.people', icon: '👪' },
  { id: 'needs', labelKey: 'cat.needs', icon: '🎒' },
  { id: 'feelings', labelKey: 'cat.feelings', icon: '💛' },
  { id: 'places', labelKey: 'cat.places', icon: '📍' },
  { id: 'describe', labelKey: 'cat.describe', icon: '🎚️' },
];

export const WORDS = [
  // Core
  W('i', 'I', 'मुझे', 'मला', 'core'),
  W('want', 'want', 'चाहिए', 'हवे', 'core'),
  W('need', 'need', 'ज़रूरत', 'गरज', 'core'),
  W('feel', 'feel', 'लगता', 'वाटते', 'core'),
  W('please', 'please', 'कृपया', 'कृपया', 'core'),
  W('more', 'more', 'और', 'अजून', 'core'),
  W('less', 'less', 'कम', 'कमी', 'core'),
  W('now', 'now', 'अभी', 'आता', 'core'),
  W('yes', 'yes', 'हाँ', 'हो', 'core'),
  W('no', 'no', 'नहीं', 'नाही', 'core'),
  W('stop', 'stop', 'रुको', 'थांबा', 'core'),
  W('help', 'help', 'मदद', 'मदत', 'core'),
  W('thanks', 'thank you', 'धन्यवाद', 'धन्यवाद', 'core'),
  W('go', 'go', 'जाना', 'जायचे', 'core'),

  // People
  W('mother', 'mother', 'माँ', 'आई', 'people'),
  W('father', 'father', 'पिता', 'वडील', 'people'),
  W('sister', 'sister', 'बहन', 'बहीण', 'people'),
  W('brother', 'brother', 'भाई', 'भाऊ', 'people'),
  W('friend', 'friend', 'दोस्त', 'मित्र', 'people'),
  W('doctor', 'doctor', 'डॉक्टर', 'डॉक्टर', 'people'),
  W('nurse', 'nurse', 'नर्स', 'नर्स', 'people'),
  W('family', 'family', 'परिवार', 'कुटुंब', 'people'),

  // Needs
  W('water', 'water', 'पानी', 'पाणी', 'needs'),
  W('food', 'food', 'खाना', 'जेवण', 'needs'),
  W('medicine', 'medicine', 'दवा', 'औषध', 'needs'),
  W('bathroom', 'bathroom', 'बाथरूम', 'स्वच्छतागृह', 'needs'),
  W('sleep', 'sleep', 'सोना', 'झोप', 'needs'),
  W('rest', 'rest', 'आराम', 'आराम', 'needs'),
  W('blanket', 'blanket', 'कंबल', 'घोंगडी', 'needs'),
  W('phone', 'phone', 'फ़ोन', 'फोन', 'needs'),
  W('glasses', 'glasses', 'चश्मा', 'चष्मा', 'needs'),
  W('light', 'light', 'बत्ती', 'दिवा', 'needs'),
  W('music', 'music', 'संगीत', 'संगीत', 'needs'),
  W('tv', 'TV', 'टीवी', 'टीव्ही', 'needs'),

  // Feelings
  W('happy', 'happy', 'खुश', 'आनंदी', 'feelings'),
  W('sad', 'sad', 'उदास', 'दुःखी', 'feelings'),
  W('pain', 'pain', 'दर्द', 'वेदना', 'feelings'),
  W('tired', 'tired', 'थका', 'थकले', 'feelings'),
  W('scared', 'scared', 'डर', 'भीती', 'feelings'),
  W('lonely', 'lonely', 'अकेला', 'एकटे', 'feelings'),
  W('angry', 'angry', 'गुस्सा', 'राग', 'feelings'),
  W('cold', 'cold', 'ठंड', 'थंडी', 'feelings'),
  W('hot', 'hot', 'गर्मी', 'उकाडा', 'feelings'),
  W('dizzy', 'dizzy', 'चक्कर', 'गरगरणे', 'feelings'),

  // Places
  W('home', 'home', 'घर', 'घर', 'places'),
  W('hospital', 'hospital', 'अस्पताल', 'रुग्णालय', 'places'),
  W('outside', 'outside', 'बाहर', 'बाहेर', 'places'),
  W('bed', 'bed', 'बिस्तर', 'अंथरुण', 'places'),
  W('chair', 'chair', 'कुर्सी', 'खुर्ची', 'places'),
  W('garden', 'garden', 'बगीचा', 'बाग', 'places'),
  W('kitchen', 'kitchen', 'रसोई', 'स्वयंपाकघर', 'places'),

  // Describe
  W('aLittle', 'a little', 'थोड़ा', 'थोडे', 'describe'),
  W('aLot', 'a lot', 'बहुत', 'खूप', 'describe'),
  W('again', 'again', 'फिर', 'पुन्हा', 'describe'),
  W('slowly', 'slowly', 'धीरे', 'हळू', 'describe'),
  W('quickly', 'quickly', 'जल्दी', 'लवकर', 'describe'),
  W('today', 'today', 'आज', 'आज', 'describe'),
  W('tomorrow', 'tomorrow', 'कल', 'उद्या', 'describe'),
  W('later', 'later', 'बाद में', 'नंतर', 'describe'),
  W('time', 'time', 'समय', 'वेळ', 'describe'),
  W('good', 'good', 'अच्छा', 'चांगले', 'describe'),
  W('bad', 'bad', 'बुरा', 'वाईट', 'describe'),
];

export const WORD_MAP = Object.fromEntries(WORDS.map((w) => [w.id, w]));

export const getWord = (id) => WORD_MAP[id] || null;

const NEXT_DEFAULT = ['i', 'want', 'need', 'feel', 'help', 'please'];

const NEXT_MAP = {
  i: ['want', 'need', 'feel', 'go'],
  want: ['water', 'food', 'rest', 'help', 'medicine', 'more'],
  need: ['water', 'food', 'medicine', 'bathroom', 'help', 'doctor'],
  feel: ['happy', 'sad', 'pain', 'tired', 'scared', 'cold'],
  go: ['home', 'outside', 'hospital', 'bed'],
  more: ['water', 'food', 'music', 'time'],
  help: ['please', 'now', 'doctor', 'nurse'],
  mother: ['please', 'help', 'now'],
  father: ['please', 'help', 'now'],
  water: ['please', 'more', 'now'],
  food: ['please', 'more', 'now'],
  medicine: ['please', 'now'],
  pain: ['please', 'help', 'medicine', 'doctor'],
  happy: ['today', 'now'],
  sad: ['please', 'help'],
  tired: ['rest', 'sleep', 'now'],
  sleep: ['now', 'please'],
  rest: ['now', 'please'],
  home: ['please', 'now'],
  outside: ['please', 'now'],
  doctor: ['please', 'now'],
  nurse: ['please', 'now'],
};

export function getSuggestions(tokens) {
  if (!tokens.length) return NEXT_DEFAULT;
  const last = tokens[tokens.length - 1];
  const base = NEXT_MAP[last] || NEXT_DEFAULT;
  // Hide the word that was just tapped if it is part of the suggestion list.
  return base.filter((id) => id !== last).slice(0, 6);
}

export function joinTokens(tokens, language = 'en') {
  const labels = tokens
    .map((id) => getWord(id)?.label?.[language] || getWord(id)?.label?.en || '')
    .filter(Boolean);
  if (!labels.length) return '';
  let text = labels.join(' ').replace(/\s+/g, ' ').trim();
  text = text.charAt(0).toUpperCase() + text.slice(1);
  return `${text}${language === 'en' ? '.' : '।'}`;
}
