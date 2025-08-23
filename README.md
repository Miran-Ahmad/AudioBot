# AudioBot – Voice-to-Voice Tutor for Kids

<img width="1920" height="1080" alt="Screenshot (23)" src="https://github.com/user-attachments/assets/09e0cfd2-6e74-41da-9e6e-bb12618b5a77" />

<img width="1920" height="1080" alt="Screenshot (24)" src="https://github.com/user-attachments/assets/9628afc3-3e2e-4618-81d4-868d0e90d7d4" />

## Introduction

AudioBot is an interactive voice-to-voice AI tutor designed to help kids learn through natural conversations.
Children can speak to the bot, which then:

Listens (speech-to-text transcription)

Understands & Replies (using Google Gemini for safe, child-friendly responses)

Speaks back (text-to-speech via ElevenLabs)

This makes learning engaging, fun, and accessible for young students.

## Tech Stack

Frontend: React + TailwindCSS

Backend: Node.js + Express

AI Models: Google Gemini (text generation)

Text-to-Speech (TTS): ElevenLabs

Speech-to-Text (STT): ElevenLabs

File Handling: Multer

## Features

🎤 Kids can talk directly with the tutor

🤖 AI-generated child-friendly responses

🔊 Natural-sounding voice output

🌐 REST API for speech transcription

📦 Modular backend with extensible endpoints

## API Endpoints
1. Transcribe Speech

POST http://localhost:5000/transcribe

Description:
Accepts an uploaded audio file, transcribes speech to text, generates a response, and returns an audio reply.

Request:

Method: POST

Body: multipart/form-data

file – audio file (e.g., .wav, .mp3)

## Installation & Setup

1. Clone the repository
```
git clone https://github.com/your-username/audiobot.git
cd audiobot
```

2. Install dependencies
```
npm install
```

3. Set up environment variables

Create a .env file in the backend with:
```
ELEVENLABS_API_KEY=your_api_key_here
GOOGLE_API_KEY=your_api_key_here
```

4. Create a .env in the frontend directory with:
```
VITE_API_URL=url_of_backend_server:port
```

5. Run the backend server
```
npm run dev
```

6. Run the React frontend
```
cd frontend
npm install
npm run dev
```

## Future Improvements

Roleplay mode

