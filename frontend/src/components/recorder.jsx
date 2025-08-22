import React, { useState, useRef } from "react";

export default function Recorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isBotSpeaking, setIsBotSpeaking] = useState(false); // NEW
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const startRecording = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mediaRecorder = new MediaRecorder(stream);

    mediaRecorderRef.current = mediaRecorder;
    audioChunksRef.current = [];

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        audioChunksRef.current.push(event.data);
      }
    };

    mediaRecorder.start();
    setIsRecording(true);
  };

  const stopRecording = () => {
    setIsRecording(false);
    setIsProcessing(true);

    mediaRecorderRef.current.stop();

    mediaRecorderRef.current.onstop = async () => {
      const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });

      const formData = new FormData();
      formData.append("audio", audioBlob, "recording.webm");

      try {
        const response = await fetch("http://localhost:5000/transcribe", {
          method: "POST",
          body: formData,
        });

        if (!response.ok) throw new Error("Failed to fetch audio");

        // 🎧 Play bot audio
        const mediaSource = new MediaSource();
        const audio = new Audio();
        audio.src = URL.createObjectURL(mediaSource);

        setIsBotSpeaking(true); // 🔊 Bot starts speaking
        audio.onended = () => setIsBotSpeaking(false); // Stop animation when audio ends
        audio.play();

        mediaSource.addEventListener("sourceopen", async () => {
          const sourceBuffer = mediaSource.addSourceBuffer("audio/mpeg");
          const reader = response.body.getReader();

          const pump = async () => {
            const { done, value } = await reader.read();
            if (done) {
              mediaSource.endOfStream();
              setIsProcessing(false);
              return;
            }
            sourceBuffer.appendBuffer(value);
            sourceBuffer.addEventListener("updateend", pump, { once: true });
          };

          pump();
        });
      } catch (err) {
        console.error("Error streaming audio:", err);
        setIsProcessing(false);
      }
    };
  };

  return (
    <div className="min-h-screen w-full flex flex-col relative overflow-hidden">
      {/* Animated Gradient Background - Instagram Theme */}
      <div className="absolute inset-0 bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 bg-[length:400%_400%] animate-gradient-move"></div>
      
      {/* Page Heading - Center Top */}
      <div className="relative z-10 flex justify-center pt-8">
        <h1 className="text-6xl font-bold text-white text-center glass px-8 py-4 rounded-2xl shadow-2xl animate-float">
          Speak Genie
        </h1>
      </div>
      
      {/* Content Container - Centered in remaining space */}
      <div className="flex-1 flex items-center justify-center">
        <div className="relative z-10 flex items-center justify-between w-full max-w-4xl px-8">
          {/* 🔊 Bot Speaking Circle */}
          <div className="flex-1 flex justify-center">
            <div
              className={`w-32 h-32 rounded-full flex items-center justify-center text-white font-bold shadow-2xl transition-all duration-300 transform hover:scale-105 glass
                ${isBotSpeaking 
                  ? "bg-gradient-to-r from-purple-500 to-pink-500 animate-pulse shadow-purple-500/50 animate-glow" 
                  : "bg-gradient-to-r from-gray-500 to-gray-600 shadow-gray-500/30"}`}
            >
              <span className="text-4xl">
                {isBotSpeaking ? "🎵" : "🤖"}
              </span>
            </div>
          </div>

          {/* 🎙️ Record Button */}
          <div className="flex-1 flex justify-center">
            <button
              onMouseDown={startRecording}
              onMouseUp={stopRecording}
              onTouchStart={startRecording}
              onTouchEnd={stopRecording}
              disabled={isProcessing}
              className={`w-32 h-32 rounded-full flex items-center justify-center text-white font-bold shadow-2xl transition-all duration-300 transform hover:scale-105 active:scale-95 recorder-button glass
                ${isProcessing
                  ? "bg-gradient-to-r from-gray-400 to-gray-500 cursor-not-allowed shadow-gray-400/30"
                  : isRecording
                  ? "bg-gradient-to-r from-red-500 to-red-600 shadow-red-500/50 animate-pulse animate-glow"
                  : "bg-gradient-to-r from-orange-400 to-pink-500 shadow-orange-400/30 hover:shadow-orange-400/50"}`}
            >
              <span className="text-4xl">
                {isProcessing
                  ? "⏳"
                  : isRecording
                  ? "🔴"
                  : "🎙️"}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Additional decorative elements */}
      <div className="absolute top-10 left-10 w-20 h-20 bg-white/10 rounded-full blur-xl animate-pulse animate-float"></div>
      <div className="absolute bottom-10 right-10 w-32 h-32 bg-white/5 rounded-full blur-2xl animate-pulse delay-1000 animate-float"></div>
      <div className="absolute top-1/2 left-1/4 w-16 h-16 bg-white/10 rounded-full blur-lg animate-pulse delay-500 animate-float"></div>
      
      {/* Status text */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-white/80 text-xl font-medium glass px-6 py-3 rounded-full">
        {isProcessing ? "Answering" : isRecording ? "Listening..." : "Genie Is Listening..."}
      </div>
    </div>
  );
}
