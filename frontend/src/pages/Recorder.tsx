import React, { useState, useRef } from "react";
import { Mic, MicOff, Volume2, Loader2 } from "lucide-react";

export default function Recorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isBotSpeaking, setIsBotSpeaking] = useState(false);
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
        const response = await fetch(`${import.meta.env.VITE_API_URL}/transcribe`, {
          method: "POST",
          body: formData,
        });

        if (!response.ok) throw new Error("Failed to fetch audio");

        // 🎧 Play bot audio
        const mediaSource = new MediaSource();
        const audio = new Audio();
        audio.src = URL.createObjectURL(mediaSource);

        setIsBotSpeaking(true);
        audio.onended = () => setIsBotSpeaking(false);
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
    <div className="min-h-screen w-full flex flex-col relative overflow-hidden bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Animated Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-20 w-72 h-72 bg-audio-primary/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-audio-secondary/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-audio-accent/10 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>
      
      {/* Header */}
      <div className="relative z-10 flex justify-center pt-12">
        <div className="text-center">
          <h1 className="text-5xl font-bold text-white mb-4 animate-fade-in">
            SpeakGenie AI
          </h1>
          <p className="text-xl text-white/70 font-medium">
            Your Personalized Voice Tutor
          </p>
        </div>
      </div>
      
      {/* Main Interface */}
      <div className="flex-1 flex items-center justify-center">
        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-center gap-96 w-full max-w-6xl px-8">
          
          {/* AI Response Indicator */}
          <div className="flex flex-col items-center space-y-6">
            <div className="relative">
              <div
                className={`w-32 h-32 rounded-full glass flex items-center justify-center transition-all duration-500 transform
                  ${isBotSpeaking 
                    ? "bg-audio-success/30 scale-110 animate-glow" 
                    : "bg-white/10 hover:bg-white/20"}`}
              >
                {/* Animated sound waves when speaking */}
                {isBotSpeaking && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex space-x-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div
                          key={i}
                          className="w-1 bg-white rounded-full animate-pulse"
                          style={{
                            height: '40px',
                            animationDelay: `${i * 0.1}s`,
                            animationDuration: '0.6s'
                          }}
                        />
                      ))}
                    </div>
                  </div>
                )}
                
                {!isBotSpeaking && (
                  <Volume2 
                    size={48} 
                    className="text-white/70" 
                  />
                )}
              </div>
              
              {/* Outer rings for speaking animation */}
              {isBotSpeaking && (
                <>
                  <div className="absolute inset-0 rounded-full border-2 border-audio-success/50 animate-ping"></div>
                  <div className="absolute inset-2 rounded-full border-2 border-audio-success/30 animate-ping delay-75"></div>
                </>
              )}
            </div>
            
            <div className="text-center">
              <p className="text-white font-semibold text-lg">
                SpeakGenie
              </p>
              <p className="text-white/60 text-sm">
                {isBotSpeaking ? "Speaking..." : "Ready"}
              </p>
            </div>
          </div>

          {/* Recording Button */}
          <div className="flex flex-col items-center space-y-6">
            <div className="relative">
              <button
                onMouseDown={startRecording}
                onMouseUp={stopRecording}
                onTouchStart={startRecording}
                onTouchEnd={stopRecording}
                disabled={isProcessing}
                className={`w-40 h-40 rounded-full glass flex items-center justify-center transition-all duration-300 transform
                  ${isProcessing
                    ? "bg-white/20 cursor-not-allowed scale-95"
                    : isRecording
                    ? "bg-audio-danger/40 scale-110 animate-glow"
                    : "bg-white/10 hover:bg-white/20 hover:scale-105 active:scale-95"}`}
              >
                {/* Pulse rings when recording */}
                {isRecording && (
                  <>
                    <div className="absolute inset-0 rounded-full border-2 border-audio-danger animate-ping"></div>
                    <div className="absolute inset-4 rounded-full border-2 border-audio-danger/60 animate-ping delay-75"></div>
                  </>
                )}
                
                {isProcessing ? (
                  <Loader2 size={64} className="text-white animate-spin" />
                ) : isRecording ? (
                  <div className="w-16 h-16 bg-audio-danger rounded-lg animate-pulse"></div>
                ) : (
                  <Mic size={64} className="text-white/80" />
                )}
              </button>
            </div>
            
            <div className="text-center">
              <p className="text-white font-semibold text-lg">
                Voice Input
              </p>
              <p className="text-white/60 text-sm">
                {isProcessing ? "Processing..." : isRecording ? "Release to send" : "Hold to speak"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Status Bar */}
      <div className="relative z-10 pb-8">
        <div className="flex justify-center">
          <div className="glass px-8 py-4 rounded-2xl">
            <div className="flex items-center space-x-4">
              <div className={`w-3 h-3 rounded-full ${
                isProcessing ? 'bg-audio-warning animate-pulse' :
                isRecording ? 'bg-audio-danger animate-pulse' :
                isBotSpeaking ? 'bg-audio-success animate-pulse' :
                'bg-white/50'
              }`}></div>
              <p className="text-white/90 font-medium">
                {isProcessing ? "Processing your request..." : 
                 isRecording ? "Listening to your voice..." : 
                 isBotSpeaking ? "AI is responding..." : 
                 "Ready for voice input"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}