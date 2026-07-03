import { useState, useRef } from "react";

export default function VoiceRecorder({ onRecordingComplete, disabled }) {
  const [recording, setRecording] = useState(false);
  const mediaRecorder = useRef(null);
  const chunks = useRef([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder.current = new MediaRecorder(stream);
      chunks.current = [];

      mediaRecorder.current.ondataavailable = (e) => chunks.current.push(e.data);
      mediaRecorder.current.onstop = () => {
        const blob = new Blob(chunks.current, { type: "audio/webm" });
        onRecordingComplete(blob);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.current.start();
      setRecording(true);
    } catch (err) {
      alert("Microphone access is required to record your answer.");
    }
  };

  const stopRecording = () => {
    mediaRecorder.current?.stop();
    setRecording(false);
  };

  return (
    <div className="flex flex-col items-center gap-3">
      {!recording ? (
        <button
          onClick={startRecording}
          disabled={disabled}
          className="bg-red-500 hover:bg-red-600 transition rounded-full px-6 py-3 font-semibold disabled:opacity-50"
        >
          🎙️ Start Answer
        </button>
      ) : (
        <button
          onClick={stopRecording}
          className="bg-slate-600 hover:bg-slate-700 transition rounded-full px-6 py-3 font-semibold animate-pulse"
        >
          ⏹ Stop &amp; Submit
        </button>
      )}
      {recording && <span className="text-sm text-red-400">Recording...</span>}
    </div>
  );
}
