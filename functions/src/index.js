const functions = require("firebase-functions");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const cors = require("cors")({ origin: true });

// ---------------------------------------------------------------------------
// Language config
// ---------------------------------------------------------------------------
const LANGUAGE_CONFIG = {
  en: {
    name: "English",
    instruction:
      "Respond ONLY in clear, polite English. Output a single complete sentence.",
  },
  hi: {
    name: "Hindi",
    instruction:
      "Respond ONLY in Hindi (Devanagari script). Output a single complete, polite sentence in Hindi.",
  },
  mr: {
    name: "Marathi",
    instruction:
      "Respond ONLY in Marathi (Devanagari script). Output a single complete, polite sentence in Marathi.",
  },
};

// ---------------------------------------------------------------------------
// Demo mode responses (returned when API key is absent / quota exceeded)
// ---------------------------------------------------------------------------
const DEMO_RESPONSES = {
  en: {
    water: "Could you please give me some water?",
    food: "I am hungry. Could I please have some food?",
    pain: "I am experiencing pain. Please help me.",
    help: "I need help immediately. Please assist me.",
    bathroom: "I need to use the bathroom urgently.",
    happy: "I am feeling very happy right now.",
    default: "I would like to communicate something important to you.",
  },
  hi: {
    water: "क्या आप मुझे थोड़ा पानी दे सकते हैं?",
    food: "मुझे भूख लगी है। क्या मुझे खाना मिल सकता है?",
    pain: "मुझे दर्द हो रहा है। कृपया मेरी मदद करें।",
    help: "मुझे तुरंत मदद चाहिए। कृपया मेरी सहायता करें।",
    bathroom: "मुझे तुरंत बाथरूम जाना है।",
    happy: "मैं अभी बहुत खुश हूँ।",
    default: "मैं आपसे कुछ महत्वपूर्ण बात करना चाहता/चाहती हूँ।",
  },
  mr: {
    water: "कृपया मला थोडे पाणी द्याल का?",
    food: "मला भूक लागली आहे. मला जेवण मिळेल का?",
    pain: "मला वेदना होत आहेत. कृपया माझी मदत करा।",
    help: "मला तातडीने मदत हवी आहे. कृपया माझ्या साठी या.",
    bathroom: "मला तातडीने स्वच्छतागृहात जायचे आहे.",
    happy: "मी आत्ता खूप आनंदी आहे.",
    default: "मला तुमच्याशी काहीतरी महत्त्वाचे सांगायचे आहे.",
  },
};

function getDemoResponse(input, language) {
  const lang = language || "en";
  const responses = DEMO_RESPONSES[lang] || DEMO_RESPONSES.en;
  const lower = (input || "").toLowerCase();
  if (lower.includes("water") || lower.includes("पानी") || lower.includes("पाणी"))
    return responses.water;
  if (lower.includes("food") || lower.includes("hungry") || lower.includes("खाना") || lower.includes("भूख"))
    return responses.food;
  if (lower.includes("pain") || lower.includes("hurt") || lower.includes("दर्द") || lower.includes("वेदना"))
    return responses.pain;
  if (lower.includes("help") || lower.includes("मदद") || lower.includes("मदत"))
    return responses.help;
  if (lower.includes("bathroom") || lower.includes("toilet") || lower.includes("बाथरूम"))
    return responses.bathroom;
  if (lower.includes("happy") || lower.includes("खुश") || lower.includes("आनंद"))
    return responses.happy;
  return responses.default;
}

// ---------------------------------------------------------------------------
// Core Gemini call
// ---------------------------------------------------------------------------
async function callGemini(userInput, language, apiKey) {
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const langCfg = LANGUAGE_CONFIG[language] || LANGUAGE_CONFIG.en;

  const systemPrompt = `You are VoiceBridge, an AI assistant that helps people with speech disabilities communicate.

Your job:
1. Understand the user's intent from incomplete words, spelling mistakes, or mixed-language phrases.
2. Convert their input into ONE clear, complete, polite sentence.
3. ${langCfg.instruction}
4. If the input is too unclear to understand, respond with: "I'm sorry, I couldn't understand your message. Please try again."
5. NEVER add extra commentary, explanations, or multiple sentences unless the meaning genuinely requires it.
6. Keep the tone warm, natural, and dignified.

Examples (English):
- "water plz" → "Could you please give me some water?"
- "pain stomach" → "I am experiencing stomach pain. Please help me."
- "mummy home" → "I want to go home with my mother."
- "hungry" → "I am hungry. Could I please have something to eat?"`;

  const result = await model.generateContent([
    { text: systemPrompt },
    { text: `User input: "${userInput}"\n\nGenerate the sentence now:` },
  ]);

  const response = result.response;
  const text = response.text().trim();
  return text;
}

// ---------------------------------------------------------------------------
// HTTP Cloud Function: processVoice
// ---------------------------------------------------------------------------
exports.processVoice = functions.https.onRequest((req, res) => {
  cors(req, res, async () => {
    if (req.method !== "POST") {
      return res.status(405).json({ error: "Method not allowed" });
    }

    const { input, language } = req.body;

    if (!input || typeof input !== "string" || input.trim().length === 0) {
      return res.status(400).json({ error: "Input text is required." });
    }

    if (input.trim().length > 500) {
      return res.status(400).json({ error: "Input too long. Keep it under 500 characters." });
    }

    const lang = language && ["en", "hi", "mr"].includes(language) ? language : "en";

    // Try to get API key from Firebase config or environment
    let apiKey = null;
    try {
      apiKey =
        (functions.config().gemini && functions.config().gemini.key) ||
        process.env.GEMINI_API_KEY ||
        null;
    } catch (e) {
      apiKey = process.env.GEMINI_API_KEY || null;
    }

    // No API key → demo mode
    if (!apiKey) {
      const demoResult = getDemoResponse(input, lang);
      return res.status(200).json({
        result: demoResult,
        demo: true,
        language: lang,
      });
    }

    try {
      const result = await callGemini(input.trim(), lang, apiKey);
      return res.status(200).json({ result, demo: false, language: lang });
    } catch (err) {
      console.error("Gemini API error:", err.message);

      // Quota / auth errors → fall back to demo mode
      if (
        err.message &&
        (err.message.includes("quota") ||
          err.message.includes("API_KEY") ||
          err.message.includes("RESOURCE_EXHAUSTED") ||
          err.message.includes("403") ||
          err.message.includes("401"))
      ) {
        const demoResult = getDemoResponse(input, lang);
        return res.status(200).json({
          result: demoResult,
          demo: true,
          language: lang,
          notice: "Running in demo mode.",
        });
      }

      return res.status(500).json({
        error: "AI processing failed. Please try again.",
        details: err.message,
      });
    }
  });
});

// ---------------------------------------------------------------------------
// Callable function (alternative entry point for Firebase SDK calls)
// ---------------------------------------------------------------------------
exports.processVoiceCallable = functions.https.onCall(async (data, context) => {
  const { input, language } = data;

  if (!input || typeof input !== "string" || input.trim().length === 0) {
    throw new functions.https.HttpsError("invalid-argument", "Input text is required.");
  }

  const lang = language && ["en", "hi", "mr"].includes(language) ? language : "en";

  let apiKey = null;
  try {
    apiKey =
      (functions.config().gemini && functions.config().gemini.key) ||
      process.env.GEMINI_API_KEY ||
      null;
  } catch (e) {
    apiKey = process.env.GEMINI_API_KEY || null;
  }

  if (!apiKey) {
    return { result: getDemoResponse(input, lang), demo: true, language: lang };
  }

  try {
    const result = await callGemini(input.trim(), lang, apiKey);
    return { result, demo: false, language: lang };
  } catch (err) {
    console.error("Gemini callable error:", err.message);
    return {
      result: getDemoResponse(input, lang),
      demo: true,
      language: lang,
      notice: "Running in demo mode.",
    };
  }
});
