import React, { useState, useRef } from 'react';
import { Mic, MicOff, Loader2 } from 'lucide-react';

interface Props {
  onTranscript: (text: string) => void;
}

export default function VoiceInput({ onTranscript }: Props) {
  const [listening, setListening] = useState(false);
  const [processing, setProcessing] = useState(false);
  const recognitionRef = useRef<any>(null);

  const supported = typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  const toggleListening = () => {
    if (!supported) return;

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-IN';

    recognition.onstart = () => setListening(true);

    recognition.onresult = (event: any) => {
      setProcessing(true);
      const transcript = event.results[0][0].transcript;
      onTranscript(transcript);
      setProcessing(false);
      setListening(false);
    };

    recognition.onerror = () => {
      setListening(false);
      setProcessing(false);
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  if (!supported) return null;

  return (
    <button
      type="button"
      onClick={toggleListening}
      className={`relative p-3 rounded-full transition-all duration-300 ${
        listening
          ? 'bg-red-500 text-white shadow-lg shadow-red-200 scale-110'
          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
      }`}
      title={listening ? 'Stop listening' : 'Start voice input'}
    >
      {processing ? (
        <Loader2 size={20} className="animate-spin" />
      ) : listening ? (
        <MicOff size={20} />
      ) : (
        <Mic size={20} />
      )}

      {listening && (
        <span className="absolute inset-0 rounded-full bg-red-500 animate-ping opacity-30" />
      )}
    </button>
  );
}
