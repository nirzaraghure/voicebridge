// ---------------------------------------------------------------------------
// Optional online enhancement with Google Gemini's free tier.
// The app is fully functional without a key: the offline smart builder is
// used for every request. Set VITE_GEMINI_API_KEY in frontend/.env.local to
// enable richer AI sentences.
// ---------------------------------------------------------------------------

const API_KEY = (import.meta.env.VITE_GEMINI_API_KEY || '').trim();
const MODEL = (import.meta.env.VITE_GEMINI_MODEL || 'gemini-2.5-flash').trim();
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

const INSTRUCTIONS = {
  en: 'You help a person with a speech disability communicate. Rewrite their input as ONE short, warm, natural English sentence in first person. Output only the sentence, with no quotes, labels or explanation.',
  hi: 'आप बोलने में असमर्थ व्यक्ति की मदद कर रहे हैं। उनके इनपुट को एक छोटे, स्वाभाविक, विनम्र हिंदी वाक्य में बदलें। केवल वाक्य लिखें, कोई व्याख्या नहीं।',
  mr: 'तुम्ही बोलण्यास अक्षम व्यक्तीला मदत करत आहात. त्यांच्या इनपुटचे एका छोट्या, नैसर्गिक, नम्र मराठी वाक्यात रूपांतर करा. फक्त वाक्य लिहा, स्पष्टीकरण नाही.',
};

export function hasGeminiKey() {
  return Boolean(API_KEY && !API_KEY.includes('PASTE') && API_KEY.startsWith('AIza'));
}

export async function geminiSentence(input, language = 'en') {
  if (!hasGeminiKey()) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);

  try {
    const res = await fetch(`${ENDPOINT}?key=${API_KEY}`, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: `${INSTRUCTIONS[language] || INSTRUCTIONS.en}\n\nInput: "${input}"\nSentence:`,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.45,
          maxOutputTokens: 120,
          topP: 0.9,
        },
      }),
    });

    if (!res.ok) return null;
    const data = await res.json();
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!raw) return null;
    return raw
      .replace(/^sentence:\s*/i, '')
      .replace(/^output:\s*/i, '')
      .replace(/^["'“”]|["'“”]$/g, '')
      .trim();
  } catch (_) {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
