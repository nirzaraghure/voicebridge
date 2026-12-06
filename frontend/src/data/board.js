// ---------------------------------------------------------------------------
// VoiceBridge — Quick Talk needs board
// 40+ picture tiles, every message written in English, Hindi and Marathi.
// All content lives on the device — no server, no account, no cost.
// ---------------------------------------------------------------------------

export const BOARD_CATEGORIES = [
  { id: 'all', icon: '✨', labelKey: 'cat.all' },
  { id: 'needs', icon: '🎒', labelKey: 'cat.needs' },
  { id: 'feelings', icon: '💛', labelKey: 'cat.feelings' },
  { id: 'health', icon: '🩺', labelKey: 'cat.health' },
  { id: 'people', icon: '👪', labelKey: 'cat.people' },
  { id: 'actions', icon: '🚶', labelKey: 'cat.actions' },
  { id: 'words', icon: '💬', labelKey: 'cat.words' },
];

const T = (id, emoji, category, color, keywords, label, message) => ({
  id,
  emoji,
  category,
  color,
  keywords,
  label,
  message,
});

export const TILES = [
  T('water', '💧', 'needs', '#2F80ED', ['drink', 'thirsty', 'pani', 'paani'],
    { en: 'Water', hi: 'पानी', mr: 'पाणी' },
    {
      en: 'I need some water, please.',
      hi: 'मुझे थोड़ा पानी चाहिए, कृपया।',
      mr: 'मला थोडे पानी हवे आहे, कृपया.',
    }),

  T('food', '🍚', 'needs', '#C98A12', ['hungry', 'eat', 'meal', 'khana'],
    { en: 'Food', hi: 'खाना', mr: 'जेवण' },
    {
      en: 'I am hungry. Could I have something to eat, please?',
      hi: 'मुझे भूख लगी है। क्या मुझे कुछ खाने को मिल सकता है?',
      mr: 'मला भूक लागली आहे. मला काही खायला मिळेल का?',
    }),

  T('bathroom', '🚻', 'needs', '#0E9384', ['toilet', 'washroom', 'loo'],
    { en: 'Bathroom', hi: 'बाथरूम', mr: 'स्वच्छतागृह' },
    {
      en: 'I need to use the bathroom, please.',
      hi: 'मुझे बाथरूम जाना है, कृपया।',
      mr: 'मला स्वच्छतागृहात जायचे आहे, कृपया.',
    }),

  T('sleep', '😴', 'needs', '#7A5AF8', ['rest', 'tired', 'neend'],
    { en: 'Rest', hi: 'आराम', mr: 'आराम' },
    {
      en: 'I am tired. I would like to rest.',
      hi: 'मुझे थकान है। मुझे आराम करना है।',
      mr: 'मला थकवा आहे. मला आराम करायचा आहे.',
    }),

  T('medicine', '💊', 'needs', '#D92D20', ['tablet', 'pill', 'dawa'],
    { en: 'Medicine', hi: 'दवा', mr: 'औषध' },
    {
      en: 'I need my medicine, please.',
      hi: 'मुझे अपनी दवा चाहिए, कृपया।',
      mr: 'मला माझे औषध हवे आहे, कृपया.',
    }),

  T('phone', '📱', 'needs', '#4E5BA6', ['mobile', 'call'],
    { en: 'Phone', hi: 'फ़ोन', mr: 'फोन' },
    {
      en: 'Please bring me my phone.',
      hi: 'कृपया मेरा फ़ोन लाइए।',
      mr: 'कृपया माझा फोन आणा.',
    }),

  T('blanket', '🧶', 'needs', '#B7791F', ['cover', 'warm', 'kambal'],
    { en: 'Blanket', hi: 'कंबल', mr: 'घोंगडी' },
    {
      en: 'Please cover me with a blanket.',
      hi: 'कृपया मुझे कंबल ओढ़ा दीजिए।',
      mr: 'कृपया मला घोंगडी पांघरून द्या.',
    }),

  T('light', '💡', 'needs', '#C98A12', ['lamp', 'on', 'batti'],
    { en: 'Light', hi: 'बत्ती', mr: 'दिवा' },
    {
      en: 'Please turn on the light.',
      hi: 'कृपया बत्ती जला दीजिए।',
      mr: 'कृपया दिवा लावा.',
    }),

  T('tv', '📺', 'needs', '#0E7090', ['television'],
    { en: 'TV', hi: 'टीवी', mr: 'टीव्ही' },
    {
      en: 'Please turn on the TV.',
      hi: 'कृपया टीवी चालू कीजिए।',
      mr: 'कृपया टीव्ही चालू करा.',
    }),

  T('music', '🎵', 'needs', '#D4447A', ['song', 'gana'],
    { en: 'Music', hi: 'संगीत', mr: 'संगीत' },
    {
      en: 'Please play some music.',
      hi: 'कृपया कुछ संगीत चलाइए।',
      mr: 'कृपया थोडे संगीत लावा.',
    }),

  T('glasses', '👓', 'needs', '#4E5BA6', ['spectacles', 'chashma'],
    { en: 'Glasses', hi: 'चश्मा', mr: 'चष्मा' },
    {
      en: 'Please give me my glasses.',
      hi: 'कृपया मेरा चश्मा दीजिए।',
      mr: 'कृपया माझा चष्मा द्या.',
    }),

  T('pain', '😣', 'health', '#D92D20', ['hurt', 'ache', 'dard'],
    { en: 'Pain', hi: 'दर्द', mr: 'वेदना' },
    {
      en: 'I am in pain. Please help me.',
      hi: 'मुझे दर्द हो रहा है। कृपया मेरी मदद करें।',
      mr: 'मला वेदना होत आहे. कृपया माझी मदत करा.',
    }),

  T('doctor', '🩺', 'health', '#2F80ED', ['physician'],
    { en: 'Doctor', hi: 'डॉक्टर', mr: 'डॉक्टर' },
    {
      en: 'Please call the doctor.',
      hi: 'कृपया डॉक्टर को बुलाइए।',
      mr: 'कृपया डॉक्टरांना बोलवा.',
    }),

  T('nurse', '👩‍⚕️', 'health', '#0E9384', ['sister', 'staff'],
    { en: 'Nurse', hi: 'नर्स', mr: 'नर्स' },
    {
      en: 'Please call the nurse.',
      hi: 'कृपया नर्स को बुलाइए।',
      mr: 'कृपया नर्सला बोलवा.',
    }),

  T('dizzy', '😵', 'health', '#7A5AF8', ['giddy', 'chakkar'],
    { en: 'Dizzy', hi: 'चक्कर', mr: 'गरगरणे' },
    {
      en: 'I feel dizzy.',
      hi: 'मुझे चक्कर आ रही है।',
      mr: 'मला गरगरणे येते आहे.',
    }),

  T('breathe', '🫁', 'health', '#0E7090', ['breath', 'breathing', 'saans'],
    { en: 'Breathe', hi: 'साँस', mr: 'श्वास' },
    {
      en: 'It is hard for me to breathe. Please help.',
      hi: 'मुझे साँस लेने में तकलीफ़ हो रही है। कृपया मदद करें।',
      mr: 'मला श्वास घेण्यास त्रास होत आहे. कृपया मदत करा.',
    }),

  T('vomit', '🤢', 'health', '#079455', ['nausea', 'sick', 'ulti'],
    { en: 'Vomit', hi: 'उल्टी', mr: 'उलटी' },
    {
      en: 'I feel like vomiting.',
      hi: 'मुझे उल्टी आ रही है।',
      mr: 'मला उलटी होत आहे.',
    }),

  T('itch', '🩹', 'health', '#D4447A', ['itching', 'khujli'],
    { en: 'Itchy', hi: 'खुजली', mr: 'खाज' },
    {
      en: 'It is itchy here.',
      hi: 'यहाँ खुजली हो रही है।',
      mr: 'इथे खाज सुटली आहे.',
    }),

  T('happy', '😊', 'feelings', '#C98A12', ['good', 'fine', 'khush'],
    { en: 'Happy', hi: 'खुश', mr: 'आनंदी' },
    {
      en: 'I am feeling happy.',
      hi: 'मैं खुश हूँ।',
      mr: 'मी आनंदी आहे.',
    }),

  T('sad', '😢', 'feelings', '#4E5BA6', ['unhappy', 'low', 'udas'],
    { en: 'Sad', hi: 'उदास', mr: 'दुःखी' },
    {
      en: 'I am feeling sad.',
      hi: 'मैं उदास हूँ।',
      mr: 'मी दुःखी आहे.',
    }),

  T('scared', '😨', 'feelings', '#7A5AF8', ['afraid', 'fear', 'dar'],
    { en: 'Scared', hi: 'डर', mr: 'भीती' },
    {
      en: 'I am scared. Please stay with me.',
      hi: 'मुझे डर लग रहा है। कृपया मेरे पास रहिए।',
      mr: 'मला भीती वाटते आहे. कृपया माझ्याजवळ राहा.',
    }),

  T('tired', '😪', 'feelings', '#B7791F', ['exhausted', 'thakan'],
    { en: 'Tired', hi: 'थकान', mr: 'थकवा' },
    {
      en: 'I am very tired.',
      hi: 'मैं बहुत थका हुआ हूँ।',
      mr: 'मला खूप थकवा आहे.',
    }),

  T('love', '❤️', 'feelings', '#D4447A', ['pyar', 'prem'],
    { en: 'Love', hi: 'प्यार', mr: 'प्रेम' },
    {
      en: 'I love you.',
      hi: 'मुझे आपसे बहुत प्यार है।',
      mr: 'मला तुमच्यावर खूप प्रेम आहे.',
    }),

  T('lonely', '🤍', 'feelings', '#4E5BA6', ['alone', 'akela'],
    { en: 'Lonely', hi: 'अकेला', mr: 'एकटे' },
    {
      en: 'I feel lonely. Please sit with me.',
      hi: 'मुझे अकेलापन लग रहा है। कृपया मेरे पास बैठिए।',
      mr: 'मला एकटे वाटते आहे. कृपया माझ्याजवळ बसा.',
    }),

  T('angry', '😠', 'feelings', '#D92D20', ['mad', 'gussa'],
    { en: 'Angry', hi: 'गुस्सा', mr: 'राग' },
    {
      en: 'I am feeling angry.',
      hi: 'मुझे गुस्सा आ रहा है।',
      mr: 'मला राग येत आहे.',
    }),

  T('hot', '🥵', 'feelings', '#E85D3F', ['heat', 'garmi'],
    { en: 'Hot', hi: 'गर्मी', mr: 'उकाडा' },
    {
      en: 'I am feeling hot.',
      hi: 'मुझे गर्मी लग रही है।',
      mr: 'मला उकाडा होत आहे.',
    }),

  T('cold', '🥶', 'feelings', '#2F80ED', ['chilly', 'thand'],
    { en: 'Cold', hi: 'ठंड', mr: 'थंडी' },
    {
      en: 'I am feeling cold.',
      hi: 'मुझे ठंड लग रही है।',
      mr: 'मला थंडी वाजत आहे.',
    }),

  T('mother', '👩', 'people', '#D4447A', ['mom', 'mummy', 'maa', 'aai'],
    { en: 'Mother', hi: 'माँ', mr: 'आई' },
    {
      en: 'Please call my mother.',
      hi: 'कृपया मेरी माँ को बुलाइए।',
      mr: 'कृपया माझ्या आईला बोलवा.',
    }),

  T('father', '👨', 'people', '#4E5BA6', ['dad', 'papa', 'vadil'],
    { en: 'Father', hi: 'पिता', mr: 'वडील' },
    {
      en: 'Please call my father.',
      hi: 'कृपया मेरे पिता को बुलाइए।',
      mr: 'कृपया माझ्या वडिलांना बोलवा.',
    }),

  T('family', '👪', 'people', '#0E9384', ['parivar', 'kutumb'],
    { en: 'Family', hi: 'परिवार', mr: 'कुटुंब' },
    {
      en: 'I want to see my family.',
      hi: 'मुझे अपना परिवार देखना है।',
      mr: 'मला माझे कुटुंब भेटायचे आहे.',
    }),

  T('friend', '🧑‍🤝‍🧑', 'people', '#7A5AF8', ['dost', 'mitra'],
    { en: 'Friend', hi: 'दोस्त', mr: 'मित्र' },
    {
      en: 'I want to meet my friend.',
      hi: 'मुझे अपने दोस्त से मिलना है।',
      mr: 'मला माझ्या मित्राला भेटायचे आहे.',
    }),

  T('walk', '🚶', 'actions', '#079455', ['move', 'tahalna', 'fir'],
    { en: 'Walk', hi: 'टहलना', mr: 'फिरायला' },
    {
      en: 'I want to go for a walk.',
      hi: 'मुझे टहलने जाना है।',
      mr: 'मला फिरायला जायचे आहे.',
    }),

  T('sit', '🪑', 'actions', '#B7791F', ['sit up', 'baith'],
    { en: 'Sit up', hi: 'बैठना', mr: 'बसा' },
    {
      en: 'Please help me sit up.',
      hi: 'कृपया मुझे बैठने में मदद करें।',
      mr: 'कृपया मला बसायला मदत करा.',
    }),

  T('home', '🏠', 'actions', '#C98A12', ['ghar', 'ghari'],
    { en: 'Home', hi: 'घर', mr: 'घर' },
    {
      en: 'I want to go home.',
      hi: 'मुझे घर जाना है।',
      mr: 'मला घरी जायचे आहे.',
    }),

  T('outside', '🌳', 'actions', '#079455', ['out', 'bahar'],
    { en: 'Outside', hi: 'बाहर', mr: 'बाहेर' },
    {
      en: 'I want to go outside.',
      hi: 'मुझे बाहर जाना है।',
      mr: 'मला बाहेर जायचे आहे.',
    }),

  T('wash', '🧼', 'actions', '#0E7090', ['hands', 'shower', 'dhona'],
    { en: 'Wash', hi: 'हाथ धोना', mr: 'हात धुणे' },
    {
      en: 'Please help me wash my hands.',
      hi: 'कृपया मुझे हाथ धोने में मदद करें।',
      mr: 'कृपया मला हात धुण्यास मदत करा.',
    }),

  T('help', '🆘', 'actions', '#7A5AF8', ['emergency', 'madad'],
    { en: 'Help', hi: 'मदद', mr: 'मदत' },
    {
      en: 'I need help, please.',
      hi: 'मुझे मदद चाहिए, कृपया।',
      mr: 'मला मदत हवी आहे, कृपया.',
    }),

  T('stop', '✋', 'actions', '#D92D20', ['wait', 'ruko'],
    { en: 'Stop', hi: 'रुको', mr: 'थांबा' },
    {
      en: 'Please stop.',
      hi: 'कृपया रुकिए।',
      mr: 'कृपया थांबा.',
    }),

  T('thanks', '🙏', 'words', '#C98A12', ['thank', 'dhanyavad'],
    { en: 'Thank you', hi: 'धन्यवाद', mr: 'धन्यवाद' },
    {
      en: 'Thank you very much.',
      hi: 'बहुत धन्यवाद।',
      mr: 'खूप धन्यवाद.',
    }),

  T('yes', '✅', 'words', '#079455', ['ok', 'haan'],
    { en: 'Yes', hi: 'हाँ', mr: 'हो' },
    {
      en: 'Yes.',
      hi: 'हाँ।',
      mr: 'हो.',
    }),

  T('no', '❌', 'words', '#D92D20', ['nahi'],
    { en: 'No', hi: 'नहीं', mr: 'नाही' },
    {
      en: 'No.',
      hi: 'नहीं।',
      mr: 'नाही.',
    }),

  T('more', '➕', 'words', '#0E9384', ['again', 'aur'],
    { en: 'More', hi: 'और', mr: 'अजून' },
    {
      en: 'I want more, please.',
      hi: 'मुझे और चाहिए, कृपया।',
      mr: 'मला अजून हवे आहे, कृपया.',
    }),
];

export const TILE_MAP = Object.fromEntries(TILES.map((tile) => [tile.id, tile]));

export const getTile = (id) => TILE_MAP[id] || null;

export function tileText(tile, language) {
  return tile.message[language] || tile.message.en;
}

export function tileLabel(tile, language) {
  return tile.label[language] || tile.label.en;
}
