import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, RefreshCw, Cpu, BookOpen, AlertTriangle } from 'lucide-react';
import { ChatMessage } from '../types';

interface AiTutorProps {
  pythonCode: string;
}

const PRESET_QUESTIONS = [
  { text: "Explain lists of dictionaries in Python.", label: "Lists & Dicts" },
  { text: "Why are custom functions (def) banned?", label: "No Functions Rule" },
  { text: "What are variables of memory in this script?", label: "Memory Space" },
  { text: "How can I filter expenses by category?", label: "Advanced challenge" }
];

export default function AiTutor({ pythonCode }: AiTutorProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'model',
      text: "Hi! I'm your Google AI Python Tutor. I can help you learn Python loops, dictionaries, lists, and syntax rules used in this Expense Tracker. Ask me anything!"
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);
  
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    setErrorStatus(null);
    const userMsg = textToSend;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {
      // Map frontend messages roles to match what Gemini expected on our Express endpoint
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsg,
          pythonCode: pythonCode,
          history: messages.slice(-5) // Send some chat context
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to draw response');
      }

      setMessages(prev => [...prev, { role: 'model', text: data.text }]);
    } catch (err: any) {
      console.error(err);
      setErrorStatus(err.message || 'Connecting to Gemini failed.');
      // Add system message about missing API Key
      if (err.message?.includes('GEMINI_API_KEY') || err.message?.includes('key')) {
        setMessages(prev => [
          ...prev,
          {
            role: 'model',
            text: "⚠️ **Gemini API Key is missing!**\n\nPlease verify that your **GEMINI_API_KEY** is configured correctly in the **Settings > Secrets** panel in the AI Studio interface. Once configured, this developer chat will function normally."
          }
        ]);
      } else {
        setMessages(prev => [
          ...prev,
          { role: 'model', text: "⚠️ Sorry, I could not generate a response. Please check your connection or environment parameters." }
        ]);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        role: 'model',
        text: "Hi! I'm your Google AI Python Tutor. Let me help you learn loops or answer programming questions of this project!"
      }
    ]);
    setErrorStatus(null);
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-xl overflow-hidden border border-gray-150 shadow-sm">
      {/* Panel header bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-[#e0f2fe]/40 border-b border-blue-50">
        <div className="flex items-center gap-2">
          <Sparkles size={16} className="text-blue-500 fill-blue-100" />
          <span className="text-xs font-bold tracking-wider uppercase text-blue-800 font-mono">
            AI Code Companion
          </span>
        </div>
        <button
          onClick={handleClearChat}
          className="text-[10px] uppercase font-mono text-gray-400 hover:text-gray-600 transition"
          title="Clear chat context"
        >
          Clear
        </button>
      </div>

      {/* Messages block */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 font-sans text-sm">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex flex-col max-w-[85%] rounded-xl px-3 py-2.5 leading-relaxed text-gray-700 ${
              msg.role === 'user'
                ? 'bg-blue-600 text-white rounded-tr-none self-end'
                : 'bg-gray-100 text-gray-800 rounded-tl-none self-start'
            }`}
          >
            {/* Convert simple markdown bullet points / formatting into clean presentation */}
            <div className="whitespace-pre-wrap text-xs md:text-sm">
              {msg.text.split('\n').map((line, lIdx) => {
                if (line.startsWith('* ') || line.startsWith('- ')) {
                  return (
                    <div key={lIdx} className="pl-3 relative my-0.5">
                      <span className="absolute left-0 text-blue-400">•</span>
                      {line.substring(2)}
                    </div>
                  );
                }
                return <p key={lIdx} className={line.trim() === '' ? 'h-2' : 'my-0.5'}>{line}</p>;
              })}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 bg-gray-50 self-start px-3 py-2 rounded-xl text-xs text-gray-500 font-mono animate-pulse">
            <Cpu size={12} className="animate-spin text-blue-505" />
            AI thinking...
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input section with presets */}
      <div className="p-3 bg-gray-50 border-t border-gray-100 flex flex-col gap-3">
        {/* Presets row */}
        <div className="flex flex-wrap gap-1.5">
          {PRESET_QUESTIONS.map((q, qIdx) => (
            <button
              key={qIdx}
              onClick={() => sendMessage(q.text)}
              disabled={loading}
              className="flex items-center gap-1 text-[11px] font-mono text-gray-600 hover:text-blue-600 bg-white hover:bg-blue-50 border border-gray-200 hover:border-blue-200 px-2.5 py-1 rounded-full transition duration-150 disabled:opacity-50"
            >
              <BookOpen size={10} />
              {q.label}
            </button>
          ))}
        </div>

        {/* Input Textbox */}
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask AI about loops, dicts, etc..."
            onKeyDown={(e) => e.key === 'Enter' && sendMessage(input)}
            disabled={loading}
            className="flex-1 bg-white text-gray-800 border border-gray-200 hover:border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-xs px-3 py-2 rounded-lg outline-none transition disabled:opacity-50"
            id="chat-input-text"
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={loading || !input.trim()}
            className="p-2 rounded-lg bg-blue-600 hover:bg-blue-500 active:scale-95 text-white transition disabled:opacity-40"
            id="chat-btn-send"
          >
            <Send size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
