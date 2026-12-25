'use client';

import { useEffect, useState, useRef } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { LocaleCode } from '@/i18n/locales';
import { api } from '@/lib/api-client';

import { EnergyBrandMarkAnimation } from '@/components/motion/lottie-vector';
import { SkeletonChatMessage } from '@/components/motion/skeleton-shimmer';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  grounding?: {
    why?: string;
    calculation_evidence?: string;
    assumptions?: string;
    recommendation?: string;
    confidence?: string;
    tools_used?: string[];
  };
}

export default function ChatPage() {
  const t = useTranslations();
  const locale = useLocale() as LocaleCode;

  const [siteId, setSiteId] = useState<string>('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const storedSite = localStorage.getItem('urjasutra_site');
    if (storedSite) {
      try {
        const parsed = JSON.parse(storedSite);
        setSiteId(parsed.id || '');
      } catch {
        // ignore
      }
    }

    // Initial greeting message in selected language
    const greetingText =
      locale === 'mr'
        ? 'नमस्कार! मी ऊर्जासूत्र AI सल्लागार आहे. मी तुमच्या पडताळलेल्या बिलांच्या आधारे खर्चाचे विश्लेषण करू शकतो आणि प्रत्यक्ष बचतीचे उपाय सांगू शकतो. खालील प्रश्नांमधून निवडा किंवा तुमचा प्रश्न टाईप करा.'
        : locale === 'hi'
        ? 'नमस्ते! मैं ऊर्जासूत्र AI सलाहकार हूँ। मैं आपके सत्यापित बिलों के आधार पर खर्च का विश्लेषण कर सकता हूँ और बचत के उपाय सुझा सकता हूँ।'
        : 'Hello! I am UrjaSutra AI Advisor. I analyze your verified electricity bills and recommend evidence-based savings without inventing numbers. Ask me anything below.';

    setMessages([
      {
        id: 'initial',
        sender: 'assistant',
        text: greetingText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  }, [locale]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (questionText?: string) => {
    const query = (questionText || input).trim();
    if (!query || loading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const data = await api.chatAdvisor(query, siteId || undefined, locale);

      if (data) {
        const aiMsg: ChatMessage = {
          id: `ai-${Date.now()}`,
          sender: 'assistant',
          text: data.answer || '',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          grounding: {
            why: data.why,
            calculation_evidence: data.calculation_evidence,
            assumptions: data.assumptions,
            recommendation: data.recommendation,
            confidence: data.confidence,
            tools_used: data.tools_used,
          },
        };
        setMessages((prev) => [...prev, aiMsg]);
      } else {
        const fallbackText =
          locale === 'mr'
            ? 'माफ करा, या वेळी माहिती तपासता आली नाही. कृपया पुन्हा प्रयत्न करा.'
            : locale === 'hi'
            ? 'क्षमा करें, इस समय जानकारी प्राप्त नहीं हो सकी। कृपया पुनः प्रयास करें।'
            : 'Sorry, could not process your query right now. Please try again.';
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            sender: 'assistant',
            text: fallbackText,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  const suggestedQuestions = [
    t('chat.q1'),
    t('chat.q2'),
    t('chat.q3'),
    t('chat.q4'),
    t('chat.q5'),
  ];

  return (
    <div className="flex h-[calc(100vh-10rem)] flex-col rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      {/* Header */}
      <div className="border-b border-slate-100 bg-slate-50/75 px-6 py-3.5">
        <div className="flex items-center gap-3">
          <EnergyBrandMarkAnimation className="size-10" />
          <div>
            <h1 className="text-lg font-bold text-slate-900">{t('chat.title')}</h1>
            <p className="text-xs text-slate-500">{t('chat.subtitle')}</p>
          </div>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-5">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex animate-fade-in-up ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-2xl rounded-2xl p-4 text-sm shadow-2xs ${
                msg.sender === 'user'
                  ? 'bg-[var(--green-800)] text-white rounded-br-none'
                  : 'bg-slate-50 text-slate-900 border border-slate-200/80 rounded-bl-none space-y-3'
              }`}
            >
              <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>

              {/* Grounded Evidence Box */}
              {msg.grounding && (
                <div className="mt-3 space-y-2 rounded-xl bg-white p-4 border border-slate-200 text-xs text-slate-700">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="font-bold text-slate-900">
                      🔍 {t('common.verified')} {locale === 'mr' ? 'पुरावा' : locale === 'hi' ? 'प्रमाण' : 'Evidence'}
                    </span>
                    <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                      {msg.grounding.confidence || 'High'} Confidence
                    </span>
                  </div>

                  {msg.grounding.why && (
                    <div>
                      <span className="font-semibold text-slate-900 block">
                        {locale === 'mr' ? 'कारण (Why):' : locale === 'hi' ? 'कारण (Why):' : 'Why:'}
                      </span>
                      <p className="text-slate-600 mt-0.5">{msg.grounding.why}</p>
                    </div>
                  )}

                  {msg.grounding.calculation_evidence && (
                    <div>
                      <span className="font-semibold text-slate-900 block">
                        {locale === 'mr' ? 'गणना (Calculation):' : locale === 'hi' ? 'गणना (Calculation):' : 'Calculation Evidence:'}
                      </span>
                      <p className="text-slate-600 mt-0.5 font-mono text-[11px] bg-slate-50 p-2 rounded">
                        {msg.grounding.calculation_evidence}
                      </p>
                    </div>
                  )}

                  {msg.grounding.recommendation && (
                    <div className="rounded bg-emerald-50/80 p-2 text-emerald-900">
                      <span className="font-semibold block">
                        {locale === 'mr' ? 'पुढील कृती (Next Step):' : locale === 'hi' ? 'अगला कदम (Next Step):' : 'Next Step:'}
                      </span>
                      <p className="mt-0.5">{msg.grounding.recommendation}</p>
                    </div>
                  )}

                  {msg.grounding.tools_used && msg.grounding.tools_used.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {msg.grounding.tools_used.map((tool) => (
                        <span
                          key={tool}
                          className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-mono text-slate-600"
                        >
                          ⚙️ {tool}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <span className={`block text-[10px] ${msg.sender === 'user' ? 'text-emerald-100' : 'text-slate-400'}`}>
                {msg.timestamp}
              </span>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start w-full max-w-md">
            <SkeletonChatMessage />
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Questions Chips */}
      <div className="border-t border-slate-100 bg-slate-50/40 px-6 py-2.5 overflow-x-auto">
        <div className="flex items-center gap-2 min-w-max">
          <span className="text-xs font-semibold text-slate-500 shrink-0">{t('chat.suggested')}</span>
          {suggestedQuestions.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(q)}
              className="btn-interactive rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-700 shadow-2xs transition hover:border-emerald-500 hover:text-emerald-700 hover:bg-emerald-50/40"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Input Form */}
      <div className="border-t border-slate-200 bg-white p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t('chat.placeholder')}
            className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none transition-colors"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="btn-interactive rounded-xl bg-[var(--green-800)] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[var(--green-900)] disabled:opacity-50"
          >
            {t('chat.send')}
          </button>
        </form>
      </div>
    </div>
  );
}
