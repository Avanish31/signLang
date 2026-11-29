# ClassAssist

ClassAssist is an accessibility platform for deaf and hard-of-hearing students, providing real-time speech-to-text lecture captions and browser-based classroom sign gesture recognition.

## Tech Stack

- **Frontend:** React 18, Vite, React Router, Tailwind CSS (`Inter` font)
- **Sign Recognition:** `@tensorflow/tfjs` + `@tensorflow-models/hand-pose-detection` (`MediaPipeHands`, `tfjs` runtime, `lite` model)
- **Speech-to-Text:** Browser Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`)
- **Backend & Auth:** Node.js, Express, MongoDB (`mongoose`), `bcryptjs`, `cookie-parser`, HMAC-SHA256 signed `httpOnly` session cookies (`classassist_session`, 7-day expiry)

## Supported Classroom Gestures

ClassAssist recognizes 7 focused classroom gestures (not full sign-language translation):
- **Hello** (open palm)
- **Good** (thumbs up)
- **No** (closed fist)
- **Question** (index finger raised)
- **Repeat** (two fingers / V-sign)
- **I understand** (OK sign)
- **I love you** (ASL ILY sign)

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file from `.env.example`:
   ```bash
   cp .env.example .env
   ```
   Set `MONGODB_URI`, `AUTH_SECRET`, and `PORT` (defaults to `5000`).

3. Run in development (starts both Express API and Vite dev server):
   ```bash
   npm run dev
   ```

4. Build and run in production:
   ```bash
   npm run build
   npm start
   ```
