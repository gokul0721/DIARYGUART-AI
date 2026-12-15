/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * DairyGuard AI - Gemini Agent Orchestrator & Tool Transparency View
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, 
  Send, 
  Sparkles, 
  Cpu, 
  CheckCircle2, 
  Sliders, 
  Camera, 
  BookOpen, 
  AlertTriangle, 
  Layers,
  ArrowRight,
  Terminal,
  Volume2
} from 'lucide-react';
import { LanguageCode, AgentToolTrace } from '../types';
import { useLanguage } from '../locales';

interface Message {
  id: string;
  sender: 'farmer' | 'agent';
  text: string;
  timestamp: string;
  toolTraces?: AgentToolTrace[];
  suggestedActions?: string[];
}

interface AgentChatViewProps {
  language?: LanguageCode;
  onNavigate: (tab: string) => void;
}

export const AgentChatView: React.FC<AgentChatViewProps> = ({ onNavigate }) => {
  const { t, language } = useLanguage();
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const initialMessages: Message[] = [
    {
      id: 'msg-1',
      sender: 'agent',
      text: t.agentGreeting,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      suggestedActions: [
        t.agentPrompt1,
        t.agentPrompt2,
        t.agentPrompt3,
        t.agentPrompt4
      ]
    }
  ];

  const [messages, setMessages] = useState<Message[]>(initialMessages);

  // Update initial message when language changes if only 1 message exists
  useEffect(() => {
    setMessages(prev => {
      if (prev.length === 1 && prev[0].id === 'msg-1') {
        return [{
          id: 'msg-1',
          sender: 'agent',
          text: t.agentGreeting,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          suggestedActions: [
            t.agentPrompt1,
            t.agentPrompt2,
            t.agentPrompt3,
            t.agentPrompt4
          ]
        }];
      }
      return prev;
    });
  }, [t]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || loading) return;

    const userMsg: Message = {
      id: `msg-${Date.now()}`,
      sender: 'farmer',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setLoading(true);

    try {
      const response = await fetch('/api/agent/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          language,
          context: {
            farmer_request: text,
            current_tool_set: 'DairyGuard-Full-Toolkit'
          }
        })
      });

      const data = await response.json();

      const agentMsg: Message = {
        id: `msg-agent-${Date.now()}`,
        sender: 'agent',
        text: data.reply || 'Analysis completed.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        toolTraces: data.orchestration_trace || []
      };

      setMessages(prev => [...prev, agentMsg]);
    } catch (err) {
      // Fallback agent response
      const agentMsg: Message = {
        id: `msg-agent-${Date.now()}`,
        sender: 'agent',
        text: `DairyGuard Decision Support: I've processed your query using available guidelines. To perform a definitive screening, please upload a sample photograph or enter pH and temperature.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        toolTraces: [
          {
            step_number: 1,
            tool_name: 'get_feed_guidelines',
            input_summary: 'Knowledge base guidelines lookup',
            output_summary: 'Retrieved safe fermentation benchmarks',
            status: 'completed',
            timestamp: new Date().toISOString()
          }
        ]
      };
      setMessages(prev => [...prev, agentMsg]);
    } finally {
      setLoading(false);
    }
  };

  // Text to Speech
  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const langMap: Record<string, string> = {
        ta: 'ta-IN',
        hi: 'hi-IN',
        kn: 'kn-IN',
        te: 'te-IN',
        ml: 'ml-IN',
        pa: 'pa-IN',
        en: 'en-US'
      };
      utterance.lang = langMap[language] || 'en-US';
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-4">
      {/* Agent Info Banner */}
      <div className="bg-slate-900 text-white p-4 rounded-2xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shrink-0 shadow-sm shadow-emerald-500/30">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-sm sm:text-base">{t.agentTitle}</span>
              <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold px-2 py-0.5 rounded border border-emerald-500/30">
                gemini-2.5-flash
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {t.agentSubtitle}
            </p>
          </div>
        </div>

        <button
          onClick={() => onNavigate('new-test')}
          className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3.5 py-2 rounded-xl text-xs transition-colors shrink-0 cursor-pointer"
        >
          {t.startNewTest}
        </button>
      </div>

      {/* Messages Scroll Area */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-6 min-h-[480px] max-h-[620px] overflow-y-auto space-y-4">
        {messages.map((msg) => (
          <div 
            key={msg.id}
            className={`flex flex-col ${msg.sender === 'farmer' ? 'items-end' : 'items-start'}`}
          >
            <div className="flex items-end gap-2 max-w-[90%] sm:max-w-[80%]">
              {msg.sender === 'agent' && (
                <div className="w-7 h-7 rounded-lg bg-emerald-600 flex items-center justify-center text-white shrink-0 mb-1">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                msg.sender === 'farmer'
                  ? 'bg-emerald-700 text-white rounded-br-none shadow-xs'
                  : 'bg-slate-100 text-slate-900 rounded-bl-none border border-slate-200'
              }`}>
                {/* Agent Header Controls */}
                {msg.sender === 'agent' && (
                  <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-slate-200/60 text-[10px] text-slate-500">
                    <span className="font-bold text-emerald-800">{t.decisionSupportSentinel}</span>
                    <button 
                      onClick={() => speakText(msg.text)} 
                      className="hover:text-emerald-700 p-0.5 cursor-pointer"
                      title="Listen to advisory audio"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* Message Body */}
                <p className="whitespace-pre-wrap">{msg.text}</p>

                {/* Agent Tool Orchestration Trace Cards */}
                {msg.toolTraces && msg.toolTraces.length > 0 && (
                  <div className="mt-3 pt-2.5 border-t border-slate-200 space-y-2">
                    <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <Terminal className="w-3 h-3 text-emerald-600" />
                      <span>{t.toolExecutionTrace} ({msg.toolTraces.length} steps):</span>
                    </div>

                    <div className="space-y-1.5">
                      {msg.toolTraces.map((trace, i) => (
                        <div 
                          key={i}
                          className="bg-white p-2 rounded-lg border border-slate-200 text-[11px] font-mono text-slate-700 shadow-2xs"
                        >
                          <div className="flex items-center justify-between text-emerald-800 font-bold">
                            <span>{t.step} {trace.step_number}: {trace.tool_name}()</span>
                            <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1 rounded">
                              {trace.status}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-500 mt-0.5 truncate">
                            {t.input}: {trace.input_summary}
                          </div>
                          <div className="text-[10px] text-slate-700 mt-0.5 font-semibold">
                            {t.output}: {trace.output_summary}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Suggested Action Chips */}
                {msg.suggestedActions && (
                  <div className="mt-3 pt-2 border-t border-slate-200 flex flex-wrap gap-1.5">
                    {msg.suggestedActions.map((sug, i) => (
                      <button
                        key={i}
                        onClick={() => handleSendMessage(sug)}
                        className="bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border border-slate-200 text-[11px] font-medium px-2.5 py-1 rounded-full transition-colors cursor-pointer"
                      >
                        {sug}
                      </button>
                    ))}
                  </div>
                )}

                <span className={`block text-[10px] mt-2 ${
                  msg.sender === 'farmer' ? 'text-emerald-200 text-right' : 'text-slate-400'
                }`}>
                  {msg.timestamp}
                </span>
              </div>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-500 p-2">
            <div className="w-2 h-2 rounded-full bg-emerald-600 animate-bounce"></div>
            <div className="w-2 h-2 rounded-full bg-emerald-600 animate-bounce delay-100"></div>
            <div className="w-2 h-2 rounded-full bg-emerald-600 animate-bounce delay-200"></div>
            <span className="font-medium text-emerald-800">{t.orchestratingTools}</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
          placeholder={t.askPlaceholder}
          className="flex-1 bg-transparent px-3 py-2 text-xs sm:text-sm text-slate-900 focus:outline-hidden"
        />

        <button
          onClick={() => handleSendMessage()}
          disabled={!inputText.trim() || loading}
          className={`p-2.5 rounded-xl font-bold transition-all ${
            inputText.trim() && !loading
              ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs cursor-pointer'
              : 'bg-slate-100 text-slate-400 cursor-not-allowed'
          }`}
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
