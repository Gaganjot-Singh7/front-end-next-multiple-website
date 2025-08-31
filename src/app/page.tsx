// app/page.js
"use client";  // client-side component

import React from "react";

export default function Page() {
  const handleSpeech = () => {
    // TODO: Microphone capture + backend call
    alert("Speech to text functionality will go here");
  };

  return (
    <div style={{ padding: "2rem" }}>
      <h2>Era of the AI</h2>
      <button onClick={handleSpeech}>
        Speech to Text
      </button>
    </div>
  );
}
