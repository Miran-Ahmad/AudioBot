// server.js
import express, { response } from "express";
import multer from "multer";
import fs from "fs";
import "dotenv/config";
import { ElevenLabsClient, play } from "@elevenlabs/elevenlabs-js";
import { GoogleGenAI } from "@google/genai";
import cors from "cors";


const app = express();
const upload = multer({ dest: "uploads/" });

// ✅ Enable CORS only for localhost:5173
app.use(cors({
  origin: "http://localhost:5173",
  methods: ["GET", "POST"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

// Clients
const elevenlabs = new ElevenLabsClient({
  apiKey: process.env.ELEVENLABS_API_KEY,
});

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

app.post("/transcribe", upload.single("audio"), async (req, res) => {
  try {
    const filePath = req.file.path;

    // Convert file to Blob
    const fileBuffer = fs.readFileSync(filePath);
    const audioBlob = new Blob([fileBuffer], { type: "audio/mp3" });

    // 1. Transcribe with ElevenLabs
    const transcription = await elevenlabs.speechToText.convert({
      file: audioBlob,
      modelId: "scribe_v1",
      languageCode: "eng",
      diarize: true,
    });

    // Delete temp file
    fs.unlinkSync(filePath);

    const userText = transcription.text;

    // 2️. Send to Gemini
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `You are a kind tutor for children. The student just said: '${userText}'. Reply with a short, simple, and encouraging response that helps the child feel confident and engaged.`,
    });

    // console.log(response.text);

    //Return both transcription + Gemini reply
    // res.json({
    //   Student: userText,
    //   Bot: response.text,
    // });

    const botText = response.text;

    // 3. Convert tts and play audio
    const audio = await elevenlabs.textToSpeech.stream("Xb7hH8MSUJpSbSDYk0k2", {
      text: `${botText}`,
      modelId: "eleven_multilingual_v2",
      outputFormat: "mp3_44100_128",
    });

    // await play(audio);

    res.setHeader("Content-Type", "audio/mpeg");

    for await (const chunk of audio) {
      res.write(chunk); // send chunks as they arrive
    }
    res.end();


  } catch (err) {
    console.error("Transcription or Gemini call failed:", err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(5000, () => console.log("Server running on http://localhost:5000"));
