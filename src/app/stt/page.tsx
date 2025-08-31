"use client";

import { configDotenv } from "dotenv";
import React, { useState, useRef } from "react";

export default function SttPage() {
  const [recording, setRecording] = useState(false);
  const [audioURL, setAudioURL] = useState<string | null>(null);
  const [text, setText] = useState("");
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioBlobRef = useRef<Blob | null>(null); // save final audioBlob for STT
  const backendUrl = "http://0.0.0.0:10000/stt";
  const startRecording = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorderRef.current = new MediaRecorder(stream);
    audioChunksRef.current = [];
    setText("");

    mediaRecorderRef.current.ondataavailable = (event) => {
      audioChunksRef.current.push(event.data);
    };

    mediaRecorderRef.current.onstop = () => {
      const blob = new Blob(audioChunksRef.current, { type: "audio/wav" });
      audioBlobRef.current = blob; // save for later
      const url = URL.createObjectURL(blob);
      setAudioURL(url);
    };

    mediaRecorderRef.current.start();
    setRecording(true);
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setRecording(false);
  };

  const getSTT = async () => {
    if (!audioBlobRef.current) return alert("No audio recorded yet!");
  
    const formData = new FormData();
    formData.append("file", audioBlobRef.current, "voice.wav");
  
    console.log("Sending request to backend...");
  
    try {
      const res = await fetch("http://localhost:10000/stt", {
        method: "POST",
        body: formData,
      });
  
      console.log("Response received, parsing JSON...");
  
      const data = await res.json();
  
      console.log("STT text:", data.text);
  
      setText(data.text);
    } catch (err) {
      console.error("STT API error:", err);
    }
  };
  

  return (
    <div className="p-8 flex flex-col items-center gap-4">
      <h1 className="text-2xl font-bold">Record a voice and get text</h1>

      <button
        onClick={recording ? stopRecording : startRecording}
        className="px-4 py-2 bg-blue-500 text-white rounded"
      >
        {recording ? "Stop Recording" : "Start Recording"}
      </button>

      {audioURL && <audio controls src={audioURL} className="mt-4" />}

      {/* New button for STT */}
      <button
        onClick={getSTT}
        className="px-4 py-2 bg-green-500 text-white rounded mt-2"
      >
        Get STT
      </button>

      {text && <p className="mt-4 text-white- font-medium">Transcribed Text: {text}</p>}
    </div>
  );
}
