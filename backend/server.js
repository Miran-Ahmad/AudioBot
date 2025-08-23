import express from "express";
import multer from "multer";
import fs from "fs";
import "dotenv/config";
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import { GoogleGenAI } from "@google/genai";
import cors from "cors";

const app = express();
const upload = multer({ dest: "uploads/" });

// ✅ Enable CORS only for localhost:5173
app.use(cors());
// {
//   origin: "http://localhost:5173",
//   methods: ["GET", "POST"],
//   allowedHeaders: ["Content-Type", "Authorization"]
// }

// Clients
const elevenlabs = new ElevenLabsClient({
  apiKey: process.env.ELEVENLABS_API_KEY,
});

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// 🟢 Main endpoint
app.post("/transcribe", upload.single("audio"), async (req, res, next) => {
  let filePath;
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No audio file uploaded" });
    }

    filePath = req.file.path;
    const fileBuffer = fs.readFileSync(filePath);
    const audioBlob = new Blob([fileBuffer], { type: "audio/mp3" });

    // 1. Transcribe
    let transcription;
    try {
      transcription = await elevenlabs.speechToText.convert({
        file: audioBlob,
        modelId: "scribe_v1",
        languageCode: "eng",
        diarize: true,
      });
    } catch (err) {
      throw new Error("Transcription failed: " + err.message);
    }

    const userText = transcription.text || "";

    // 2. Gemini AI reply
    let botText;
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `You are a kind tutor for children. The student just said: '${userText}'. Reply with a short, simple, and encouraging response.`,
      });
      botText = response.text || "I couldn’t understand that. Can you try again?";
    } catch (err) {
      throw new Error("Gemini response failed: " + err.message);
    }

    // 3. TTS
    try {
      const audio = await elevenlabs.textToSpeech.stream("Xb7hH8MSUJpSbSDYk0k2", {
        text: botText,
        modelId: "eleven_multilingual_v2",
        outputFormat: "mp3_44100_128",
      });

      res.setHeader("Content-Type", "audio/mpeg");

      for await (const chunk of audio) {
        res.write(chunk);
      }
      res.end();
    } catch (err) {
      throw new Error("TTS failed: " + err.message);
    }

  } catch (err) {
    next(err); // pass to error middleware
  } finally {
    // ✅ Always clean up temp file
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
});

// Health Check
app.get("/health", (req, res) => {
  res.json({ status: "ok", uptime: process.uptime() });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  if (!res.headersSent) {
    res.status(500).json({
      error: "Internal Server Error",
      details: err.message
    });
  }
});

// Process-level crash protection
process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err);
});

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled Rejection:", reason);
});

app.listen(5000, () => console.log("Server running on http://localhost:5000"));
