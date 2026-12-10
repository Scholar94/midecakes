import React, { useState } from 'react';
import { Bot, MessageCircle, Send, Trash2, WifiOff, X } from 'lucide-react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { useApp } from '../context/AppContext';
import { generateAssistantReply, type AssistantReply } from '../services/aiAssistantEngine';
import { useOnlineStatus } from '../hooks/usePWAInstall';
import { sanitizeStr } from '../types';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  replyMeta?: AssistantReply;
}

const SUGGESTED_QUESTIONS = [
  'What services do you offer?',
  'Tell me about Small Chops & Cakes',
  'How do I book Event Decoration?',
  'How do payments and delivery work?',
];

export const FloatingWidgets: React.FC = () => {
  const {
    settings,
    products,
    services,
    faqs,
    assistantKnowledge,
    bookedDates,
    navigate,
    isChatOpen,
    setIsChatOpen,
    showToast,
  } = useApp();
  const isOnline = useOnlineStatus();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: `Hello! I am the ${settings.businessName} AI Assistant. Ask me about Event Decoration, Cakes, Small Chops, Bridal Hand Fans, Homemade Custard, Educational Services, Gospel Ministry, or booking availability.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Quick escalation state
  const [escalateFor, setEscalateFor] = useState<string | null>(null);
  const [escName, setEscName] = useState('');
  const [escPhone, setEscPhone] = useState('');
  const [submittingEsc, setSubmittingEsc] = useState(false);

  const sendMessage = (textToSend?: string) => {
    const raw = (textToSend ?? input).trim();
    if (!raw) return;
    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      sender: 'user',
      text: raw,
    };
    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const reply = generateAssistantReply(raw, {
        settings,
        products,
        services,
        faqs,
        knowledge: assistantKnowledge,
        bookedDates,
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          sender: 'assistant',
          text: reply.text,
          replyMeta: reply,
        },
      ]);
      if (reply.offerEnquiryCapture) {
        setEscalateFor(raw);
      }
      setIsTyping(false);
    }, 280);
  };

  const handleEscalateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!escalateFor || !escName.trim() || !escPhone.trim()) return;
    setSubmittingEsc(true);
    try {
      await addDoc(collection(db, 'enquiries'), {
        name: sanitizeStr(escName, 120),
        phone: sanitizeStr(escPhone, 30),
        email: '',
        subject: 'AI Assistant Escalation',
        message: sanitizeStr(escalateFor, 2000),
        source: 'ai_assistant',
        status: 'New',
        adminReplyNote: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      showToast('Thank you! Your enquiry has been sent to our team.', 'success');
      setEscalateFor(null);
      setEscName('');
      setEscPhone('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'enquiries');
    } finally {
      setSubmittingEsc(false);
    }
  };

  return (
    <>
      {!isOnline && (
        <div className="fixed bottom-18 left-4 z-50 flex items-center gap-2 rounded-lg bg-[#581D32] text-[#FFF9F0] px-3 py-1.5 text-xs font-medium shadow-lg no-print">
          <WifiOff className="w-3.5 h-3.5 text-[#C9A35C]" />
          Currently Offline
        </div>
      )}

      {/* Floating Action Buttons (kept compact under mobile sticky limit) */}
      <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2.5 no-print">
        <a
          href={`https://wa.me/${settings.whatsapp || '2348156751979'}?text=${encodeURIComponent(
            `Hello ${settings.businessName}, I would like to make an enquiry.`
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="h-11 px-3.5 rounded-full bg-[#1B6B3A] text-white shadow-lg flex items-center gap-2 text-xs font-semibold hover:bg-[#15562E] transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>

        <button
          type="button"
          onClick={() => setIsChatOpen((o) => !o)}
          aria-label="Open MISS DAILY KAY AI Assistant"
          className="h-11 px-4 rounded-full bg-[#581D32] text-[#FFF9F0] border border-[#C9A35C]/60 shadow-lg flex items-center gap-2 text-xs font-semibold hover:bg-[#431425] transition-colors cursor-pointer"
        >
          <Bot className="w-4 h-4 text-[#C9A35C]" />
          <span>AI Assistant</span>
        </button>
      </div>

      {/* Floating Chat Drawer */}
      {isChatOpen && (
        <div
          className="fixed bottom-18 right-4 z-50 w-[calc(100vw-2rem)] max-w-sm h-[520px] max-h-[75vh] bg-[#FFF9F0] border border-[#C9A35C] rounded-xl shadow-2xl flex flex-col overflow-hidden no-print"
          role="dialog"
          aria-label="MISS DAILY KAY AI Assistant"
        >
          <div className="bg-[#581D32] text-[#FFF9F0] px-4 py-3 flex items-center justify-between border-b border-[#C9A35C]/40">
            <div className="flex items-center gap-2">
              <Bot className="w-4 h-4 text-[#C9A35C]" />
              <div>
                <p className="text-sm font-serif font-bold leading-tight">
                  MISS DAILY KAY Concierge
                </p>
                <p className="text-[11px] text-[#FFF9F0]/75">Instant Enquiry & Support</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() =>
                  setMessages([
                    {
                      id: 'reset',
                      sender: 'assistant',
                      text: 'Chat cleared. How can I assist you with Miss Daily Kay today?',
                    },
                  ])
                }
                title="Clear chat"
                aria-label="Clear chat"
                className="p-1.5 rounded hover:bg-white/10"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsChatOpen(false)}
                aria-label="Close AI Assistant"
                className="p-1.5 rounded hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#FFF9F0]">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-lg px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                    m.sender === 'user'
                      ? 'bg-[#581D32] text-[#FFF9F0]'
                      : 'bg-white border border-[#C9A35C]/30 text-[#292323]'
                  }`}
                >
                  {m.text}
                </div>
                {m.replyMeta && (
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {m.replyMeta.suggestedRoute && (
                      <button
                        type="button"
                        onClick={() => {
                          navigate(m.replyMeta!.suggestedRoute!.path);
                          setIsChatOpen(false);
                        }}
                        className="text-[11px] px-2.5 py-1 rounded bg-[#F4EBDD] text-[#581D32] font-medium hover:bg-[#C9A35C]/30 cursor-pointer"
                      >
                        {m.replyMeta.suggestedRoute.label}
                      </button>
                    )}
                    {m.replyMeta.whatsappUrl && (
                      <a
                        href={m.replyMeta.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] px-2.5 py-1 rounded bg-[#1B6B3A]/10 text-[#1B6B3A] font-medium hover:bg-[#1B6B3A]/20"
                      >
                        Escalate to WhatsApp
                      </a>
                    )}
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="text-xs text-[#581D32]/70 italic">Assistant is checking records...</div>
            )}

            {escalateFor && (
              <form
                onSubmit={handleEscalateSubmit}
                className="bg-white border border-[#C9A35C]/50 rounded-lg p-3 space-y-2"
              >
                <p className="text-xs font-semibold text-[#581D32]">
                  Send this enquiry directly to our team:
                </p>
                <input
                  type="text"
                  required
                  placeholder="Your full name"
                  value={escName}
                  onChange={(e) => setEscName(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs border border-[#C9A35C]/40 rounded"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone / WhatsApp number"
                  value={escPhone}
                  onChange={(e) => setEscPhone(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs border border-[#C9A35C]/40 rounded"
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={submittingEsc}
                    className="flex-1 py-1.5 bg-[#581D32] text-[#FFF9F0] text-xs font-medium rounded"
                  >
                    {submittingEsc ? 'Sending...' : 'Submit Enquiry'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEscalateFor(null)}
                    className="px-2.5 py-1.5 text-xs border border-[#C9A35C]/40 rounded"
                  >
                    Dismiss
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Suggested Prompts */}
          <div className="px-3 py-2 border-t border-[#C9A35C]/20 bg-[#F4EBDD]/60 flex gap-1.5 overflow-x-auto">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                className="whitespace-nowrap shrink-0 text-[11px] px-2.5 py-1 rounded bg-white border border-[#C9A35C]/40 text-[#581D32] hover:bg-[#581D32] hover:text-[#FFF9F0] transition-colors cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-2.5 bg-white border-t border-[#C9A35C]/30 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question..."
              className="flex-1 px-3 py-2 text-xs bg-[#FFF9F0] border border-[#C9A35C]/40 rounded-lg focus:outline-none focus:border-[#581D32]"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="p-2 bg-[#581D32] text-[#FFF9F0] rounded-lg hover:bg-[#431425] cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
