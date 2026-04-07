# VocalFlow for Windows

A Windows port of VocalFlow — a voice dictation app that lets you speak and have text transcribed and copied to your clipboard instantly.

## Features
- 🎤 Click or Hold SPACE to record
- 🔴 Real-time speech transcription via Deepgram
- 📋 Auto-copies transcript to clipboard — paste anywhere with Ctrl+V
- 💰 Shows Deepgram connection status and Groq usage
- 🌙 Clean dark UI

## Tech Stack
- Electron.js
- Deepgram WebSocket API
- Groq API

## Setup

1. Clone the repo
2. Install dependencies:
```bash
npm install
```
3. Add your API keys in `src/config.js`
4. Run:
```bash
npm start -- --no-sandbox
```

## Usage
- Click the microphone button OR hold SPACE to start recording
- Release SPACE or click again to stop
- Transcript is automatically copied to clipboard
- Paste anywhere with Ctrl+V
- Replace YOUR_DEEPGRAM_API_KEY_HERE with your actual key in src/config.js

## Assignment Extra Features
- Deepgram connection status displayed
- Groq usage displayed

## Security Note
API keys are hardcoded in `src/config.js` as required by the assignment brief. 
In production, keys should be stored in environment variables.