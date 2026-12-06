# 🎙️ VoiceBridge
### AI-Powered Voice Communication for People Who Cannot Speak
> **Every Voice Deserves to Be Heard** — Built by Team Tech Titans

---

## 🚀 Quick Start (5 minutes to running prototype)

### Prerequisites
- Node.js 18+ installed
- A Google account (for Firebase + Gemini API)

---

## 📦 Project Structure

```
voicebridge/
├── frontend/               ← React + Vite app
│   ├── src/
│   │   ├── components/     ← UI components
│   │   ├── utils/          ← TTS, Gemini, Language helpers
│   │   ├── hooks/          ← useSpeech (Web Speech API)
│   │   ├── App.jsx
│   │   ├── firebase.js
│   │   └── index.css
│   ├── .env.example
│   └── package.json
├── functions/              ← Firebase Cloud Functions (Gemini backend)
│   ├── src/index.js
│   └── package.json
├── firebase.json
├── vercel.json
└── README.md
```

---

## ⚡ Option A — Run Frontend Only (Demo Mode, No Backend Needed)

This gets the app running in ~2 minutes. The AI assistant will use built-in demo responses.

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** — all 6 picture buttons work offline with TTS.

---

## 🔥 Option B — Full Setup with Firebase + Gemini AI

### Step 1: Create Firebase Project

1. Go to **https://console.firebase.google.com**
2. Click **"Add project"** → give it a name (e.g. `voicebridge-hackathon`)
3. Disable Google Analytics (optional) → Create project

### Step 2: Enable Cloud Functions

1. In Firebase Console → **Build → Functions**
2. Click **"Get started"** and upgrade to **Blaze plan** (free tier covers hackathon usage, requires credit card but won't charge)

### Step 3: Get a Gemini API Key

1. Go to **https://aistudio.google.com/app/apikey**
2. Click **"Create API key"** → copy it
3. Set it in Firebase Functions config:

```bash
# Install Firebase CLI if needed
npm install -g firebase-tools

# Login
firebase login

# Set your Gemini API key (replace with your actual key)
firebase functions:config:set gemini.key="YOUR_GEMINI_API_KEY_HERE"
```

### Step 4: Configure Frontend

```bash
# In the frontend/ folder, copy the example env file
copy frontend\.env.example frontend\.env.local
```

Then edit `frontend/.env.local` and fill in your Firebase web app config values:
- Go to Firebase Console → Project Settings → General → "Your apps"
- Click the `</>` web icon to register a web app
- Copy the `firebaseConfig` values into `.env.local`

### Step 5: Deploy Functions

```bash
# From project root
cd functions
npm install

cd ..
firebase deploy --only functions
```

### Step 6: Run Frontend

```bash
cd frontend
npm install
npm run dev
```

---

## 🌐 Deploy to Vercel (Frontend)

```bash
# Install Vercel CLI
npm install -g vercel

# From project root
vercel

# Set environment variables in Vercel Dashboard:
# VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, etc.
# VITE_FUNCTIONS_URL = https://us-central1-YOUR_PROJECT_ID.cloudfunctions.net/processVoice
```

Or connect your GitHub repo to **https://vercel.com** and it auto-deploys on push.

---

## 🧪 Testing the Features

### Feature 1 — Picture-to-Voice (Offline)
1. Open the app
2. Click any of the 6 picture buttons (💧 Water, 🍽️ Food, 😣 Pain, 🆘 Help, 🚻 Bathroom, 😊 Happy)
3. The sentence speaks aloud immediately — **no internet required**

### Feature 2 — Gemini AI Assistant
1. Click **"✨ AI Assistant"** tab
2. Type an incomplete phrase like `water plz` or `pain stomach`
3. Click **"✨ Ask AI"** — the AI generates a clear sentence
4. Click **"🔊 Speak Aloud"** to hear it
5. Or click **"🎙️ Speak"** to use voice input

### Feature 3 — Multilingual
1. Click the language buttons in the header: **English | हिन्दी | मराठी**
2. All picture buttons and AI responses switch to the selected language
3. TTS speaks in the correct language

---

## 🎭 Demo Mode

If no Gemini API key is configured, the app automatically runs in **Demo Mode**:
- Picture buttons always work (offline, no API needed)
- AI Assistant returns pre-built responses based on keywords
- A yellow banner indicates demo mode is active
- **All buttons and TTS remain fully functional**

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite 5 |
| Styling | Pure CSS (no UI library) with glassmorphism |
| AI Backend | Firebase Cloud Functions + Google Gemini 1.5 Flash |
| Voice Input | Web Speech API (SpeechRecognition) |
| Voice Output | Web Speech API (SpeechSynthesis) |
| Languages | English, Hindi, Marathi |
| Offline Storage | LocalStorage (language preference) |
| Deployment | Vercel (frontend) + Firebase (functions) |

---

## 🌍 Supported Languages

| Code | Language | TTS Locale |
|------|----------|------------|
| `en` | English | `en-US` |
| `hi` | Hindi (हिन्दी) | `hi-IN` |
| `mr` | Marathi (मराठी) | `mr-IN` |

---

## ⚙️ Environment Variables

| Variable | Description |
|----------|-------------|
| `VITE_FIREBASE_API_KEY` | Firebase web API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase auth domain |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender ID |
| `VITE_FIREBASE_APP_ID` | Firebase app ID |
| `VITE_FUNCTIONS_URL` | Optional: override Cloud Functions URL |

---

## 🔐 Security Notes

- The Gemini API key is **never exposed in frontend code**
- It lives exclusively in Firebase Functions environment config
- All AI requests go through the Cloud Function (server-side)
- CORS is handled by the backend

---

## 📱 Browser Support

| Browser | Picture Buttons | AI Assistant | Voice Input | TTS |
|---------|----------------|--------------|-------------|-----|
| Chrome | ✅ | ✅ | ✅ | ✅ |
| Edge | ✅ | ✅ | ✅ | ✅ |
| Firefox | ✅ | ✅ | ⚠️ Limited | ✅ |
| Safari | ✅ | ✅ | ✅ | ✅ |
| Mobile Chrome | ✅ | ✅ | ✅ | ✅ |

> Voice input (SpeechRecognition) works best in Chrome and Edge.

---

## 🏆 Hackathon Notes

- Built for accessibility — large touch targets, high contrast, screen-reader labels
- Fully functional offline for core communication (Feature 1)
- Graceful degradation — demo mode if backend is unavailable
- Mobile-first responsive design
- Devanagari font support for Hindi and Marathi

---

**VoiceBridge – Every Voice Deserves to Be Heard** 🎙️  
*Team Tech Titans*
