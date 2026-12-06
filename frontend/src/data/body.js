// ---------------------------------------------------------------------------
// Body map data + helpers for the pain communication page.
// ---------------------------------------------------------------------------

export const BODY_REGIONS = {
  head: { icon: '🙂', key: 'region.head' },
  neck: { icon: '🧣', key: 'region.neck' },
  chest: { icon: '🫀', key: 'region.chest' },
  stomach: { icon: '🫃', key: 'region.stomach' },
  upperBack: { icon: '🔙', key: 'region.upperBack' },
  lowerBack: { icon: '🧍', key: 'region.lowerBack' },
  leftArm: { icon: '💪', key: 'region.leftArm' },
  rightArm: { icon: '💪', key: 'region.rightArm' },
  leftHand: { icon: '🖐️', key: 'region.leftHand' },
  rightHand: { icon: '🖐️', key: 'region.rightHand' },
  leftLeg: { icon: '🦵', key: 'region.leftLeg' },
  rightLeg: { icon: '🦵', key: 'region.rightLeg' },
  leftFoot: { icon: '🦶', key: 'region.leftFoot' },
  rightFoot: { icon: '🦶', key: 'region.rightFoot' },
};

export const FRONT_REGIONS = [
  'head', 'neck', 'chest', 'stomach',
  'leftArm', 'rightArm', 'leftHand', 'rightHand',
  'leftLeg', 'rightLeg', 'leftFoot', 'rightFoot',
];

export const BACK_REGIONS = [
  'head', 'neck', 'upperBack', 'lowerBack',
  'leftArm', 'rightArm', 'leftHand', 'rightHand',
  'leftLeg', 'rightLeg', 'leftFoot', 'rightFoot',
];

export const DURATIONS = [
  { id: 'now', key: 'body.dur.now' },
  { id: 'today', key: 'body.dur.today' },
  { id: 'days', key: 'body.dur.days' },
  { id: 'long', key: 'body.dur.long' },
];

const DURATION_TEXT = {
  en: {
    now: 'since just now',
    today: 'since today',
    days: 'for a few days',
    long: 'for a long time',
  },
  hi: {
    now: 'अभी से',
    today: 'आज से',
    days: 'कुछ दिनों से',
    long: 'बहुत समय से',
  },
  mr: {
    now: 'आत्तापासून',
    today: 'आजपासून',
    days: 'काही दिवसांपासून',
    long: 'खूप दिवसांपासून',
  },
};

const NO_PAIN = {
  en: 'I am not in pain right now. Thank you.',
  hi: 'अभी मुझे दर्द नहीं है। धन्यवाद।',
  mr: 'आत्ता मला वेदना नाही. धन्यवाद.',
};

/**
 * Build a complete, speakable pain sentence from the body-map selection.
 * `t` is the translation helper from the app context.
 */
export function buildPainSentence({ language = 'en', regionLabel, level = 5, duration = 'now', t }) {
  if (Number(level) <= 0) return NO_PAIN[language] || NO_PAIN.en;

  const durationText = DURATION_TEXT[language]?.[duration] || DURATION_TEXT.en[duration] || '';
  const label = (regionLabel || (t ? t('body.where') : 'body')).toLowerCase();

  if (language === 'hi') {
    return `मुझे ${label} में दर्द है। दर्द का स्तर 10 में से ${level} है, ${durationText}। कृपया मेरी मदद करें।`;
  }
  if (language === 'mr') {
    return `मला ${label} मध्ये वेदना होत आहे. वेदनेची तीव्रता 10 पैकी ${level} आहे, ${durationText}. कृपया माझी मदत करा.`;
  }
  return `My ${label} hurts. My pain level is ${level} out of 10, ${durationText}. Please help me.`;
}
