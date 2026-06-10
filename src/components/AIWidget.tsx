import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, RotateCcw, MessageSquare, Terminal } from 'lucide-react';

interface Message {
  role: 'user' | 'assistant';
  text: string;
}

export const AIWidget: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', text: 'Sup gamer! 🎮 I am your Gameverse AI Tactics Assistant, powered by Gemini 3.5. Ask me anything about strategies, character setups, server requirements, or game recommendations!' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    setMessages(prev => [...prev, { role: 'user', text: textToSend }]);
    setInput('');
    setLoading(true);

    try {
      const chatHistory = messages.map(m => ({
        role: m.role === 'user' ? 'user' : 'model',
        text: m.text
      }));

      const res = await fetch('/api/ai-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: textToSend, chatHistory })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Error occurred during generation.');
      }

      setMessages(prev => [...prev, { role: 'assistant', text: data.text }]);
    } catch (err: any) {
      setMessages(prev => [...prev, { role: 'assistant', text: `⚠️ Tactical Comm Link Failed: ${err.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setMessages([
      { role: 'assistant', text: 'Buffer cleared. Let\'s outline some new pro gaming metrics! What team, build, or strategic meta are we analyzing today?' }
    ]);
  };

  const PresetPrompts = [
    'Recommend top PC Tactical Shooters.',
    'Minecraft Day 1 survival checklist.',
    'BGMI Recoil sensitivity guide.',
    'Advanced Valorant economy strategy.'
  ];

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden flex flex-col h-[550px] shadow-2xl relative" id="ai-assistant-widget">
      {/* Widget Header */}
      <div className="px-5 py-4 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
            <Bot className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="font-bold text-zinc-100 flex items-center gap-1.5 text-sm">
              TACTICAL CO-PILOT
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping"></span>
            </h3>
            <p className="text-[11px] text-zinc-400">Active server-side AI analyst</p>
          </div>
        </div>
        <button 
          onClick={handleReset} 
          className="p-1.5 rounded-lg bg-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-700 transition-all cursor-pointer"
          title="Reset Conversation"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Messages Output */}
      <div className="flex-grow p-4 overflow-y-auto space-y-4 bg-zinc-950/40 select-text">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                msg.role === 'user' 
                  ? 'bg-indigo-600/10 border-indigo-500/20 text-indigo-400' 
                  : 'bg-zinc-900 border-zinc-800 text-cyan-400'
              }`}>
                {msg.role === 'user' ? <User className="w-4 h-4" /> : <Terminal className="w-4 h-4" />}
              </div>

              <div className={`p-3 rounded-2xl text-xs leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-indigo-600 text-zinc-100 rounded-tr-none'
                  : 'bg-zinc-900 border border-zinc-800/80 text-zinc-300 rounded-tl-none whitespace-pre-wrap'
              }`}>
                {msg.text}
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="flex gap-3 max-w-[85%] items-center">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-zinc-900 border border-zinc-800 text-cyan-400">
                <Bot className="w-4 h-4 animate-bounce" />
              </div>
              <div className="bg-zinc-900/60 p-3 rounded-xl border border-zinc-900 text-xs text-zinc-400 flex items-center gap-2">
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping"></span>
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping delay-75"></span>
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping delay-150"></span>
                </div>
                Formulating tactic nodes...
              </div>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Preset Action Buttons */}
      {messages.length < 3 && (
        <div className="px-4 py-2 border-t border-zinc-800/40 bg-zinc-900/30">
          <p className="text-[10px] uppercase tracking-wider font-bold text-zinc-500 mb-1.5 flex items-center gap-1">
            <MessageSquare className="w-3 h-3" /> Quick Tactical Queries
          </p>
          <div className="flex flex-wrap gap-1.5 max-h-[80px] overflow-y-auto">
            {PresetPrompts.map((p, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleSend(p)}
                className="text-[10px] font-semibold text-zinc-300 bg-zinc-800/80 hover:bg-cyan-500 hover:text-zinc-950 px-2 py-1.5 rounded-md border border-zinc-800 transition-all cursor-pointer truncate"
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Prompt Form */}
      <form 
        onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
        className="p-3 border-t border-zinc-800 bg-zinc-900/60 flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about weapon metas, character guides, map layouts..."
          className="flex-grow bg-zinc-950 border border-zinc-800 focus:border-cyan-500 focus:outline-none rounded-xl px-4 py-2 text-xs text-zinc-100 placeholder:text-zinc-600 transition-all"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-indigo-600 text-zinc-950 hover:from-cyan-400 hover:to-indigo-500 font-bold rounded-xl transition-all flex items-center justify-center cursor-pointer shadow-md shadow-indigo-500/10 min-w-[50px]"
          disabled={loading || !input.trim()}
        >
          <Send className="w-4 h-4 text-zinc-950" />
        </button>
      </form>
    </div>
  );
};
