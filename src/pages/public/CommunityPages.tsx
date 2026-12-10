import React, { useState } from 'react';
import { Bot, MessageCircle, Phone, Search, Send, Share2, Star, Trash2, X } from 'lucide-react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { useApp } from '../../context/AppContext';
import { SmartImage } from '../../components/SmartImage';
import { generateAssistantReply } from '../../services/aiAssistantEngine';
import { GALLERY_CATEGORIES, sanitizeStr, type GalleryItem } from '../../types';

export const GalleryPage: React.FC = () => {
  const { gallery, showToast } = useApp();
  const [selectedCat, setSelectedCat] = useState('All');
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null);

  const cats = ['All', ...GALLERY_CATEGORIES];
  const filtered = gallery.filter(
    (g) => selectedCat === 'All' || g.category === selectedCat
  );

  const handleShare = async (item: GalleryItem) => {
    const shareText = `${item.title} — MISS DAILY KAY (${item.category})`;
    if (navigator.share) {
      try {
        await navigator.share({ title: item.title, text: shareText, url: window.location.href });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    navigator.clipboard?.writeText(`${shareText} - ${window.location.href}`);
    showToast('Portfolio link copied to clipboard.', 'success');
  };

  return (
    <div className="bg-[#FFF9F0] text-[#292323] py-14">
      <div className="max-w-[1380px] mx-auto px-4 lg:px-8 space-y-8">
        <div className="space-y-2 max-w-3xl">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#581D32]">
            Portfolio & Visual Showcase
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold">Gallery</h1>
          <p className="text-sm text-[#292323]/80">
            Explore our showcase of event decorations, celebration cakes, small chops, meat pies, puff puff, egg rolls, bridal hand fans, and homemade custard.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {cats.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setSelectedCat(c)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                selectedCat === c
                  ? 'bg-[#581D32] text-[#FFF9F0]'
                  : 'bg-[#F4EBDD] text-[#292323] hover:bg-[#C9A35C]/30'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white border border-[#C9A35C]/30 rounded-xl p-12 text-center">
            <p className="font-serif text-xl font-bold text-[#581D32]">
              No items in "{selectedCat}" yet
            </p>
            <p className="text-sm text-[#292323]/75 mt-1">
              More showcase items for this category are coming soon.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="group bg-white border border-[#C9A35C]/30 rounded-xl overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md hover:border-[#581D32]/50 transition-all duration-300"
              >
                <div onClick={() => setLightbox(item)} className="cursor-pointer">
                  <div className="aspect-[4/3] bg-[#F4EBDD] overflow-hidden">
                    <SmartImage
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-5">
                    <p className="text-xs font-medium text-[#581D32]">{item.category}</p>
                    <h2 className="font-serif text-xl font-bold mt-1">{item.title}</h2>
                    <p className="text-xs text-[#292323]/75 mt-1">{item.caption}</p>
                  </div>
                </div>
                <div className="px-5 pb-4 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setLightbox(item)}
                    className="text-xs font-semibold text-[#581D32] hover:underline cursor-pointer"
                  >
                    Enlarge Photo
                  </button>
                  <button
                    type="button"
                    onClick={() => handleShare(item)}
                    className="inline-flex items-center gap-1 text-xs text-[#292323]/75 hover:text-[#581D32] cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    Share
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {lightbox && (
          <div
            className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
          >
            <div className="max-w-4xl w-full bg-[#FFF9F0] rounded-xl overflow-hidden shadow-2xl">
              <div className="flex items-center justify-between px-5 py-3 border-b border-[#C9A35C]/30">
                <h3 className="font-serif text-xl font-bold text-[#581D32]">{lightbox.title}</h3>
                <button
                  type="button"
                  onClick={() => setLightbox(null)}
                  className="p-1.5 rounded hover:bg-[#F4EBDD]"
                  aria-label="Close lightbox"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="bg-black flex items-center justify-center max-h-[70vh]">
                <SmartImage
                  src={lightbox.imageUrl}
                  alt={lightbox.title}
                  className="max-h-[70vh] w-auto object-contain"
                />
              </div>
              <div className="p-5 text-sm text-[#292323]/85">{lightbox.caption}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const TestimonialsPage: React.FC = () => {
  const { testimonials, showToast } = useApp();
  const [customerName, setCustomerName] = useState('');
  const [serviceType, setServiceType] = useState('Event Decoration');
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !review.trim()) return;
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'testimonials'), {
        customerName: sanitizeStr(customerName, 100),
        serviceType: sanitizeStr(serviceType, 80),
        rating: Math.min(5, Math.max(1, Number(rating))),
        review: sanitizeStr(review, 1200),
        photoUrl: sanitizeStr(photoUrl, 450),
        approved: false,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      showToast('Thank you! Your review has been submitted for administrator approval.', 'success');
      setCustomerName('');
      setReview('');
      setPhotoUrl('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'testimonials');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FFF9F0] text-[#292323] py-14">
      <div className="max-w-[1200px] mx-auto px-4 lg:px-8 space-y-12">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#581D32]">
            Verified Client Reviews
          </p>
          <h1 className="font-serif text-4xl font-bold">Customer Testimonials</h1>
          <p className="text-sm text-[#292323]/80">
            Feedback from families, brides, and event hosts served by Miss Daily Kay.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-4">
            {testimonials.length === 0 ? (
              <div className="bg-white border border-[#C9A35C]/30 rounded-xl p-8 text-center">
                <p className="font-serif text-xl font-bold text-[#581D32]">Share Your Experience</p>
                <p className="text-sm text-[#292323]/75 mt-1">
                  Submit a review on the right to share your experience with Miss Daily Kay.
                </p>
              </div>
            ) : (
              testimonials.map((t) => (
                <div
                  key={t.id}
                  className="bg-white border border-[#C9A35C]/30 rounded-xl p-6 space-y-2"
                >
                  <div className="flex items-center gap-1 text-[#C9A35C]">
                    {Array.from({ length: Math.round(t.rating) }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-[#C9A35C]" />
                    ))}
                  </div>
                  <p className="text-sm text-[#292323]/85 leading-relaxed">“{t.review}”</p>
                  <p className="text-xs font-semibold text-[#581D32]">
                    {t.customerName} {t.serviceType ? `· ${t.serviceType}` : ''}
                  </p>
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="lg:col-span-5 bg-white border border-[#C9A35C]/30 rounded-xl p-6 space-y-4"
          >
            <h2 className="font-serif text-2xl font-bold text-[#581D32]">Leave a Review</h2>
            <div>
              <label className="block text-xs font-semibold mb-1">Your Name *</label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Service / Product</label>
                <select
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                >
                  <option>Event Decoration</option>
                  <option>Cakes</option>
                  <option>Small Chops & Pastries</option>
                  <option>Bridal Hand Fans</option>
                  <option>Custard</option>
                  <option>Educational Services</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Rating</label>
                <select
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                >
                  <option value={5}>5 Stars</option>
                  <option value={4}>4 Stars</option>
                  <option value={3}>3 Stars</option>
                  <option value={2}>2 Stars</option>
                  <option value={1}>1 Star</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Your Review *</label>
              <textarea
                required
                rows={4}
                value={review}
                onChange={(e) => setReview(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Optional Photo URL</label>
              <input
                type="url"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3.5 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-lg bg-[#581D32] text-[#FFF9F0] text-sm font-semibold cursor-pointer"
            >
              {submitting ? 'Submitting...' : 'Submit Review for Approval'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { settings, showToast } = useApp();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      await addDoc(collection(db, 'enquiries'), {
        name: sanitizeStr(name, 120),
        phone: sanitizeStr(phone, 30),
        email: sanitizeStr(email, 160),
        subject: sanitizeStr(subject || 'Contact Form Enquiry', 140),
        message: sanitizeStr(message, 2000),
        source: 'contact_form',
        status: 'New',
        adminReplyNote: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      showToast('Enquiry sent successfully!', 'success');
      setName('');
      setPhone('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'enquiries');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-[#FFF9F0] text-[#292323] py-14">
      <div className="max-w-[1150px] mx-auto px-4 lg:px-8 grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-5">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#581D32]">
            Get in Touch
          </p>
          <h1 className="font-serif text-4xl font-bold">Contact {settings.businessName}</h1>
          <div className="bg-white border border-[#C9A35C]/30 rounded-xl p-6 space-y-3 text-sm">
            <p className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#581D32]" />
              <span><strong>Official Phone:</strong> {settings.phone}</span>
            </p>
            <p className="flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-[#1B6B3A]" />
              <span><strong>WhatsApp:</strong> {settings.phone}</span>
            </p>
            {settings.email && <p><strong>Email:</strong> {settings.email}</p>}
            <p><strong>Hours:</strong> {settings.openingHours}</p>
            <p><strong>Address:</strong> {settings.address}</p>
          </div>
          <a
            href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(
              'Hello Miss Daily Kay, I would like to speak with you.'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#1B6B3A] text-white text-sm font-semibold"
          >
            <MessageCircle className="w-4 h-4" />
            Chat Immediately on WhatsApp
          </a>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white border border-[#C9A35C]/30 rounded-xl p-6 sm:p-8 space-y-4"
        >
          <h2 className="font-serif text-2xl font-bold text-[#581D32]">Send a Message</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              placeholder="Full Name *"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
            />
            <input
              type="tel"
              required
              placeholder="Phone / WhatsApp *"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <input
              type="email"
              placeholder="Email (Optional)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
            />
            <input
              type="text"
              required
              placeholder="Subject *"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
            />
          </div>
          <textarea
            required
            rows={5}
            placeholder="Write your enquiry..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
          />
          <button
            type="submit"
            disabled={sending}
            className="px-6 py-3 rounded-lg bg-[#581D32] text-[#FFF9F0] text-sm font-semibold cursor-pointer"
          >
            {sending ? 'Sending...' : 'Submit Message'}
          </button>
        </form>
      </div>
    </div>
  );
};

export const AssistantPage: React.FC = () => {
  const { settings, products, services, faqs, assistantKnowledge, bookedDates, navigate } = useApp();
  const [messages, setMessages] = useState<
    { id: string; sender: 'user' | 'assistant'; text: string; route?: { label: string; path: string }; wa?: string }[]
  >([
    {
      id: 'init',
      sender: 'assistant',
      text: `Welcome to the ${settings.businessName} Virtual Concierge. Ask about Event Decoration, Cakes, Small Chops, Meat Pies, Puff Puff, Egg Rolls, Bridal Hand Fans, Homemade Custard, Educational Services, Gospel Ministry, event date availability (YYYY-MM-DD), or ordering steps.`,
    },
  ]);
  const [input, setInput] = useState('');

  const handleSend = (promptText?: string) => {
    const q = (promptText ?? input).trim();
    if (!q) return;
    const reply = generateAssistantReply(q, {
      settings,
      products,
      services,
      faqs,
      knowledge: assistantKnowledge,
      bookedDates,
    });
    setMessages((prev) => [
      ...prev,
      { id: `u_${Date.now()}`, sender: 'user', text: q },
      {
        id: `a_${Date.now() + 1}`,
        sender: 'assistant',
        text: reply.text,
        route: reply.suggestedRoute,
        wa: reply.whatsappUrl,
      },
    ]);
    if (!promptText) setInput('');
  };

  return (
    <div className="bg-[#FFF9F0] text-[#292323] py-12">
      <div className="max-w-4xl mx-auto px-4 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#581D32]">
              Concierge & Customer Support
            </p>
            <h1 className="font-serif text-4xl font-bold">MISS DAILY KAY AI ASSISTANT</h1>
          </div>
          <button
            type="button"
            onClick={() => setMessages(messages.slice(0, 1))}
            className="px-3.5 py-2 rounded-lg border border-[#C9A35C] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Conversation
          </button>
        </div>

        <div className="bg-white border border-[#C9A35C]/40 rounded-xl overflow-hidden flex flex-col h-[540px]">
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-4 py-3 text-sm whitespace-pre-line leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-[#581D32] text-[#FFF9F0]'
                      : 'bg-[#F4EBDD] text-[#292323]'
                  }`}
                >
                  {m.text}
                </div>
                {(m.route || m.wa) && (
                  <div className="flex flex-wrap gap-2 mt-1.5">
                    {m.route && (
                      <button
                        type="button"
                        onClick={() => navigate(m.route!.path)}
                        className="text-xs px-3 py-1 rounded bg-[#581D32]/10 text-[#581D32] font-semibold cursor-pointer"
                      >
                        {m.route.label}
                      </button>
                    )}
                    {m.wa && (
                      <a
                        href={m.wa}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs px-3 py-1 rounded bg-[#1B6B3A]/10 text-[#1B6B3A] font-semibold"
                      >
                        Chat on WhatsApp
                      </a>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="px-4 py-2.5 bg-[#FFF9F0] border-t border-[#C9A35C]/25 flex flex-wrap gap-2">
            {[
              'Explain cake ordering',
              'Tell me about bridal hand fans',
              'Do you sell homemade custard?',
              'How do I request a quotation?',
              'Check 2026-12-25 availability',
            ].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleSend(q)}
                className="text-xs px-3 py-1 rounded bg-white border border-[#C9A35C]/40 text-[#581D32] hover:bg-[#581D32] hover:text-white cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-4 border-t border-[#C9A35C]/30 flex gap-2 bg-white"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask MISS DAILY KAY AI Assistant..."
              className="flex-1 px-4 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#581D32] text-[#FFF9F0] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export const FaqPage: React.FC = () => {
  const { faqs } = useApp();
  const [search, setSearch] = useState('');

  const visible = faqs.filter(
    (f) =>
      f.active &&
      (!search.trim() ||
        f.question.toLowerCase().includes(search.toLowerCase()) ||
        f.answer.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="bg-[#FFF9F0] text-[#292323] py-14">
      <div className="max-w-4xl mx-auto px-4 space-y-8">
        <div className="space-y-2">
          <h1 className="font-serif text-4xl font-bold">Frequently Asked Questions</h1>
          <div className="relative max-w-md pt-2">
            <Search className="w-4 h-4 text-[#581D32]/60 absolute left-3.5 top-5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions..."
              className="w-full pl-10 pr-4 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-white"
            />
          </div>
        </div>

        <div className="space-y-4">
          {visible.map((faq) => (
            <div key={faq.id} className="bg-white border border-[#C9A35C]/30 rounded-xl p-6 space-y-2">
              <p className="text-xs font-semibold text-[#581D32]">{faq.category}</p>
              <h2 className="font-serif text-xl font-bold">{faq.question}</h2>
              <p className="text-sm text-[#292323]/80 leading-relaxed">{faq.answer}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const PolicyPage: React.FC<{ policyRoute: string }> = ({ policyRoute }) => {
  const { policies, navigate } = useApp();

  const keysToShow =
    policyRoute === 'delivery-cancellation'
      ? ['delivery', 'cancellation', 'refund']
      : [policyRoute];

  const matched = policies.filter((p) => keysToShow.includes(p.policyKey));

  return (
    <div className="bg-[#FFF9F0] text-[#292323] py-14">
      <div className="max-w-4xl mx-auto px-4 space-y-8">
        <div className="flex flex-wrap gap-2">
          {[
            { label: 'Privacy Policy', path: '/policies/privacy' },
            { label: 'Terms & Conditions', path: '/policies/terms' },
            { label: 'Booking Policy', path: '/policies/booking' },
            { label: 'Delivery, Cancellation & Refund', path: '/policies/delivery-cancellation' },
          ].map((tab) => (
            <button
              key={tab.path}
              type="button"
              onClick={() => navigate(tab.path)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                window.location.pathname === tab.path
                  ? 'bg-[#581D32] text-[#FFF9F0]'
                  : 'bg-[#F4EBDD] text-[#292323]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {matched.map((p) => (
          <div key={p.id} className="bg-white border border-[#C9A35C]/30 rounded-xl p-8 space-y-3">
            <h1 className="font-serif text-3xl font-bold text-[#581D32]">{p.title}</h1>
            <p className="text-sm text-[#292323]/85 leading-relaxed whitespace-pre-line">{p.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
