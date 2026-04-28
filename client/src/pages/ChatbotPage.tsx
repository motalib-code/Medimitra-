import React, { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { addMessage, setLoading, setCrisisFlag } from '../store/chatSlice';
import { chatService } from '../services/chat.service';
import { Send, Mic, AlertCircle, Phone } from 'lucide-react';
import toast from 'react-hot-toast';
import { v4 as uuidv4 } from 'uuid';

export default function ChatbotPage() {
  const dispatch = useDispatch();
  const { messages, loading, crisisFlag, sessionId } = useSelector((state: RootState) => state.chat);
  const [input, setInput] = useState('');
  const [currentSessionId, setCurrentSessionId] = useState(sessionId || uuidv4());
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isListening, setIsListening] = useState(false);

  const emergencyNumbers = {
    iCall: '9152987821',
    vandrevala: '1860-2662-345',
    emergency: '112',
  };

  useEffect(() => {
    if (currentSessionId && !sessionId) {
      setCurrentSessionId(currentSessionId);
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input;
    setInput('');

    dispatch(addMessage({
      id: uuidv4(),
      role: 'user',
      content: userMessage,
      crisisFlag: 0,
      createdAt: new Date().toISOString(),
    }));

    try {
      dispatch(setLoading(true));
      const response = await chatService.sendMessage(currentSessionId, userMessage);

      dispatch(addMessage({
        id: uuidv4(),
        role: 'assistant',
        content: response.aiResponse,
        crisisFlag: response.crisisFlag,
        createdAt: new Date().toISOString(),
      }));

      if (response.crisisFlag > 0) {
        dispatch(setCrisisFlag(response.crisisFlag));
        if (response.crisisFlag === 4) {
          toast.error('🚨 Emergency detected - help is available', { duration: 5000 });
        } else if (response.crisisFlag >= 3) {
          toast.error('Crisis support available', { duration: 4000 });
        }
      }
    } catch (error) {
      toast.error('Failed to send message');
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleVoiceInput = () => {
    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.language = 'en-IN';

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);

    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results)
        .map((result: any) => result[0].transcript)
        .join('');
      setInput(transcript);
    };

    recognition.start();
  };

  const getCrisisBannerColor = () => {
    if (crisisFlag === 4) return 'bg-red-100 border-red-500';
    if (crisisFlag === 3) return 'bg-red-100 border-red-500';
    if (crisisFlag === 2) return 'bg-orange-100 border-orange-500';
    if (crisisFlag === 1) return 'bg-yellow-100 border-yellow-500';
    return '';
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-4 shadow-sm">
        <h1 className="text-2xl font-bold text-teal-600">💬 MediMitra Chat</h1>
        <p className="text-sm text-gray-600">Your personal health companion</p>
      </div>

      {/* Crisis Alert Banner */}
      {crisisFlag > 0 && (
        <div className={`border-l-4 ${getCrisisBannerColor()} p-4 bg-opacity-10`}>
          <div className="flex items-start gap-3">
            <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
            <div>
              <h3 className="font-semibold text-red-900">
                {crisisFlag === 4 ? '🚨 Emergency Support' : 'Crisis Support Available'}
              </h3>
              <p className="text-sm text-red-800 mt-1">
                {crisisFlag === 4
                  ? 'This is a medical emergency. Call emergency services or reach out for immediate help:'
                  : 'We\'re here to help. Please reach out to a trusted person or:'}
              </p>
              <div className="flex gap-4 mt-2 flex-wrap text-sm font-medium">
                <button className="flex items-center gap-1 text-red-700 hover:text-red-900">
                  <Phone size={16} />
                  <a href={`tel:${emergencyNumbers.emergency}`}>🚑 Emergency: {emergencyNumbers.emergency}</a>
                </button>
                <button className="text-red-700 hover:text-red-900">
                  <a href={`tel:${emergencyNumbers.iCall}`}>iCall: {emergencyNumbers.iCall}</a>
                </button>
                <button className="text-red-700 hover:text-red-900">
                  <a href={`tel:${emergencyNumbers.vandrevala}`}>Vandrevala: {emergencyNumbers.vandrevala}</a>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="text-5xl mb-3">👋</div>
              <h2 className="text-xl font-semibold text-gray-800 mb-2">Welcome to MediMitra</h2>
              <p className="text-gray-600 max-w-md">
                Hi there! I'm MediMitra, your health companion. Ask me about your medications, symptoms, wellness tips, or anything related to your health journey.
              </p>
              <p className="text-sm text-gray-500 mt-4">💡 I'm here to support, not diagnose. Always consult your doctor for medical decisions.</p>
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-xs lg:max-w-md xl:max-w-lg px-4 py-2 rounded-lg ${
                  msg.role === 'user'
                    ? 'bg-teal-600 text-white rounded-br-none'
                    : 'bg-white text-gray-800 border border-gray-200 rounded-bl-none shadow-sm'
                }`}
              >
                <p className="text-sm md:text-base whitespace-pre-wrap">{msg.content}</p>
                <p className={`text-xs mt-1 ${msg.role === 'user' ? 'text-teal-100' : 'text-gray-500'}`}>
                  {new Date(msg.createdAt).toLocaleTimeString()}
                </p>
              </div>
            </div>
          ))
        )}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-white border border-gray-200 rounded-lg rounded-bl-none px-4 py-3 shadow-sm">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Disclaimer Banner */}
      {messages.length > 0 && (
        <div className="bg-blue-50 border-t border-blue-200 px-4 py-2 text-xs text-blue-700">
          ℹ️ <strong>Disclaimer:</strong> MediMitra provides general health information only. Always consult your doctor for medical decisions.
        </div>
      )}

      {/* Input Area */}
      <div className="bg-white border-t border-gray-200 p-4">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message... or use voice"
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm"
            disabled={loading}
          />
          <button
            type="button"
            onClick={handleVoiceInput}
            disabled={loading || isListening}
            className={`p-2 rounded-lg border ${
              isListening
                ? 'bg-red-100 border-red-300 text-red-600'
                : 'border-gray-300 text-gray-600 hover:bg-gray-50'
            }`}
            title="Voice input"
          >
            <Mic size={20} />
          </button>
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1 text-sm font-medium"
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
}
