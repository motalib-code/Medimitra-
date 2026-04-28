import React, { useState, useRef, useEffect } from 'react';
import { Send, Loader } from 'lucide-react';
import { useChat } from '../../hooks/useChat';
import { isEmergency, detectCrisisLevel, EMERGENCY_HELPLINES } from '../../utils/emergencyKeywords';

export const ChatWindow: React.FC = () => {
  const { messages, currentSessionId, isLoading, sendMessage } = useChat();
  const [input, setInput] = useState('');
  const [crisisLevel, setCrisisLevel] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userInput = input;
    setInput('');

    // Check crisis level
    const emergencyDetected = isEmergency(userInput);
    const crisisDetected = detectCrisisLevel(userInput);

    if (emergencyDetected) {
      setCrisisLevel(4);
    } else if (crisisDetected) {
      setCrisisLevel(crisisDetected);
    }

    try {
      await sendMessage(userInput);
    } catch (error) {
      setInput(userInput); // Restore input on error
    }
  };

  return (
    <div className="flex flex-col h-[600px] bg-white rounded-lg shadow-lg border border-gray-200">
      {/* Crisis Alert Banner */}
      {crisisLevel > 0 && (
        <div className={`p-4 ${crisisLevel === 4 ? 'bg-red-100 border-b-2 border-red-500' : crisisLevel >= 2 ? 'bg-orange-100 border-b-2 border-orange-500' : 'bg-yellow-100 border-b-2 border-yellow-500'}`}>
          <div className={crisisLevel === 4 ? 'text-red-800' : crisisLevel >= 2 ? 'text-orange-800' : 'text-yellow-800'}>
            <p className="font-bold text-sm mb-2">
              {crisisLevel === 4 ? '🚨 EMERGENCY DETECTED' : crisisLevel >= 2 ? '⚠️ CRISIS SUPPORT NEEDED' : '💙 We Care About You'}
            </p>
            <p className="text-xs mb-2">Please reach out for immediate support:</p>
            <div className="text-xs space-y-1">
              {Object.entries(EMERGENCY_HELPLINES).map(([key, helpline]: [string, any]) => (
                <p key={key}>
                  <strong>{helpline.name}:</strong> {helpline.number}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-center">
            <div>
              <div className="text-4xl mb-2">💬</div>
              <p className="text-gray-600">Start a conversation with MediMitra</p>
              <p className="text-sm text-gray-500 mt-2">I'm here to help with your health questions</p>
            </div>
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-xs px-4 py-3 rounded-lg ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-br from-teal-500 to-teal-600 text-white rounded-br-none'
                    : 'bg-gray-100 text-gray-900 rounded-bl-none'
                }`}
              >
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
              </div>
            </div>
          ))
        )}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 text-gray-900 px-4 py-3 rounded-lg rounded-bl-none">
              <div className="flex items-center space-x-2">
                <Loader size={16} className="animate-spin" />
                <span className="text-sm">MediMitra is typing...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* Input Area */}
      <div className="border-t border-gray-200 p-4">
        <div className="text-xs text-gray-500 mb-2 text-center">
          MediMitra is an AI companion, not a medical professional. For emergencies, call 112.
        </div>
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask me anything about your health..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="px-4 py-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white rounded-lg hover:shadow-lg disabled:opacity-50 flex items-center gap-2"
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatWindow;
