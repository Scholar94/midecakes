import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Heart,
  MessageCircle,
  ShoppingBag,
} from 'lucide-react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { useApp } from '../../context/AppContext';
import { SmartImage } from '../../components/SmartImage';
import { EVENT_CATEGORIES, sanitizeStr } from '../../types';
import { GENERATED_IMAGES } from '../../data/defaults';

export const ServicesHubPage: React.FC = () => {
  const { services, navigate } = useApp();

  return (
    <div className="bg-[#FFF9F0] text-[#292323] py-14">
      <div className="max-w-[1380px] mx-auto px-4 lg:px-8 space-y-10">
        <div className="max-w-3xl space-y-3">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#581D32]">
            Curated Specialties
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold">
            Services & Craftsmanship
          </h1>
          <p className="text-base text-[#292323]/80">
            Explore our distinct service offerings—from luxury event styling and fresh celebration baking to handcrafted bridal fans, homemade custard, educational support, and Gospel ministry.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((srv) => {
            const targetPath =
              srv.categoryGroup === 'education'
                ? '/education'
                : srv.categoryGroup === 'ministry'
                ? '/ministry'
                : `/services/${srv.slug}`;

            return (
              <div
                key={srv.id}
                className="group bg-white border border-[#C9A35C]/30 rounded-xl overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md hover:border-[#581D32]/40 transition-all duration-300"
              >
                <div>
                  <div className="aspect-[4/3] bg-[#F4EBDD] overflow-hidden">
                    <SmartImage
                      src={srv.image || GENERATED_IMAGES.hero}
                      alt={srv.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-6 space-y-2">
                    <div className="text-xs font-semibold text-[#581D32]">
                      {srv.active ? 'Available Service' : 'By Special Arrangement'}
                    </div>
                    <h2 className="font-serif text-2xl font-bold">{srv.title}</h2>
                    <p className="text-sm text-[#292323]/75 leading-relaxed">{srv.summary}</p>
                  </div>
                </div>
                <div className="px-6 pb-6 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => navigate(targetPath)}
                    className="px-4 py-2 rounded-lg bg-[#581D32] text-[#FFF9F0] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    Open Page
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  {srv.categoryGroup !== 'ministry' && (
                    <button
                      type="button"
                      onClick={() => navigate('/request-quote')}
                      className="px-4 py-2 rounded-lg border border-[#C9A35C] text-xs font-semibold text-[#292323] hover:bg-[#F4EBDD] cursor-pointer"
                    >
                      Request Quote
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const ServiceDetailPage: React.FC<{ slug: string }> = ({ slug }) => {
  const { services, products, settings, navigate, showToast } = useApp();
  const service =
    services.find((s) => s.slug === slug) || services[0];

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const relatedCategoryMap: Record<string, string[]> = {
    'cake-baking': ['Cakes'],
    'small-chops': ['Small Chops', 'Meat Pies', 'Puff Puff', 'Egg Rolls'],
    'bridal-hand-fans': ['Bridal Fans'],
    custard: ['Custard'],
  };
  const relatedCats = relatedCategoryMap[slug] || [];
  const relatedProducts = products.filter(
    (p) => p.active && relatedCats.includes(p.category)
  );

  const handleEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !details.trim()) return;
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'enquiries'), {
        name: sanitizeStr(name, 120),
        phone: sanitizeStr(phone, 30),
        email: '',
        subject: `${service.title} Enquiry`,
        message: sanitizeStr(details, 2000),
        source: 'service_page',
        status: 'New',
        adminReplyNote: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      showToast('Service enquiry submitted! We will respond shortly.', 'success');
      setName('');
      setPhone('');
      setDetails('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'enquiries');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FFF9F0] text-[#292323] py-14">
      <div className="max-w-[1280px] mx-auto px-4 lg:px-8 space-y-12">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-semibold tracking-widest uppercase text-[#581D32]">
              Bespoke Service
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold">{service.title}</h1>
            <p className="text-base text-[#292323]/85 leading-relaxed">{service.description}</p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('/booking')}
                className="px-5 py-2.5 rounded-lg bg-[#581D32] text-[#FFF9F0] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <Calendar className="w-4 h-4" />
                Book This Service
              </button>
              <button
                type="button"
                onClick={() => navigate('/request-quote')}
                className="px-5 py-2.5 rounded-lg border border-[#C9A35C] text-[#581D32] text-sm font-semibold hover:bg-[#F4EBDD] cursor-pointer"
              >
                Request Custom Quotation
              </button>
              <a
                href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(
                  `Hello Miss Daily Kay, I would like to enquire about ${service.title}.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 rounded-lg bg-[#1B6B3A] text-white text-sm font-semibold inline-flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Enquiry
              </a>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="rounded-xl overflow-hidden border border-[#C9A35C]/40">
              <SmartImage
                src={service.image || GENERATED_IMAGES.hero}
                alt={service.title}
                className="w-full aspect-[4/3] object-cover"
              />
            </div>
          </div>
        </div>

        {/* Event Categories List for Event Decoration */}
        {slug === 'event-decoration' && (
          <div className="bg-white border border-[#C9A35C]/30 rounded-xl p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-bold mb-4">
              Occasions We Style & Decorate
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {EVENT_CATEGORIES.map((cat) => (
                <div
                  key={cat}
                  className="flex items-center gap-2.5 p-3 rounded-lg bg-[#FFF9F0] border border-[#C9A35C]/25 text-sm font-medium"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#581D32] shrink-0" />
                  <span>{cat}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Packages & Customisation Options */}
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="bg-white border border-[#C9A35C]/30 rounded-xl p-6 sm:p-8 space-y-4">
            <h2 className="font-serif text-2xl font-bold">Available Packages</h2>
            {(service.packages || []).map((pkg) => (
              <div
                key={pkg.name}
                className="p-4 rounded-lg bg-[#F4EBDD]/60 border border-[#C9A35C]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <h3 className="font-semibold text-sm text-[#292323]">{pkg.name}</h3>
                  <p className="text-xs text-[#292323]/75 mt-0.5">{pkg.summary}</p>
                </div>
                <span className="text-xs font-semibold text-[#581D32] whitespace-nowrap">
                  {pkg.priceLabel}
                </span>
              </div>
            ))}
          </div>

          <div className="bg-white border border-[#C9A35C]/30 rounded-xl p-6 sm:p-8 space-y-4">
            <h2 className="font-serif text-2xl font-bold">Customisation Options</h2>
            <div className="flex flex-wrap gap-2">
              {(service.customisationOptions || []).map((opt) => (
                <span
                  key={opt}
                  className="text-xs px-3 py-1.5 rounded-lg bg-[#F4EBDD] text-[#581D32] font-medium"
                >
                  {opt}
                </span>
              ))}
            </div>

            <form onSubmit={handleEnquiry} className="pt-4 border-t border-[#C9A35C]/20 space-y-3">
              <h3 className="font-serif text-lg font-bold text-[#581D32]">
                Quick Service Enquiry
              </h3>
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Your Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone / WhatsApp"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                />
              </div>
              <textarea
                required
                rows={3}
                placeholder={`Specify your ${service.title} requirements (sizes, flavours, colours, date, quantity)...`}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
              />
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-lg bg-[#581D32] text-[#FFF9F0] text-sm font-semibold cursor-pointer"
              >
                {submitting ? 'Sending...' : 'Send Service Enquiry'}
              </button>
            </form>
          </div>
        </div>

        {/* Related Store Products */}
        {relatedProducts.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-bold">Order Directly in Our Store</h2>
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="text-sm font-semibold text-[#581D32] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                Go to Shop
              </button>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {relatedProducts.map((p) => (
                <div
                  key={p.id}
                  onClick={() => navigate(`/shop/${p.id}`)}
                  className="bg-white border border-[#C9A35C]/30 rounded-xl overflow-hidden cursor-pointer hover:border-[#581D32]"
                >
                  <SmartImage
                    src={p.mainImage}
                    alt={p.name}
                    className="w-full aspect-[4/3] object-cover"
                  />
                  <div className="p-4">
                    <h3 className="font-serif text-lg font-bold">{p.name}</h3>
                    <p className="text-xs text-[#292323]/70 mt-1 line-clamp-2">{p.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const EducationPage: React.FC = () => {
  const { services, settings, showToast } = useApp();
  const edu = services.find((s) => s.categoryGroup === 'education');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [program, setProgram] = useState('Private Lessons');
  const [notes, setNotes] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setSending(true);
    try {
      await addDoc(collection(db, 'enquiries'), {
        name: sanitizeStr(name, 120),
        phone: sanitizeStr(phone, 30),
        email: '',
        subject: `Educational Services Enquiry (${program})`,
        message: sanitizeStr(notes || `Interested in ${program}`, 2000),
        source: 'education',
        status: 'New',
        adminReplyNote: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      showToast('Educational enquiry recorded.', 'success');
      setName('');
      setPhone('');
      setNotes('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'enquiries');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-[#FFF9F0] text-[#292323] py-14">
      <div className="max-w-[1150px] mx-auto px-4 lg:px-8 space-y-10">
        <div className="space-y-3">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#581D32]">
            Academic Excellence
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold">
            Educational Services
          </h1>
          <p className="text-base text-[#292323]/80 max-w-2xl">
            {edu?.description}
          </p>
        </div>

        {/* Upcoming Enrolment Notice */}
        {!edu?.active ? (
          <div className="bg-[#F4EBDD] border border-[#C9A35C] rounded-xl p-8 space-y-3">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#581D32]">
              <BookOpen className="w-5 h-5" />
              Upcoming Enrolment & Custom Scheduling
            </div>
            <p className="text-sm text-[#292323]/85 leading-relaxed max-w-2xl">
              Private lessons, academic support, tutorial services, and educational consultations are scheduled by term and availability. Register your interest below or contact <strong>{settings.phone}</strong> for upcoming openings.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-5">
            {(edu.packages || []).map((pkg) => (
              <div key={pkg.name} className="bg-white border border-[#C9A35C]/30 rounded-xl p-6 space-y-2">
                <h2 className="font-serif text-xl font-bold text-[#581D32]">{pkg.name}</h2>
                <p className="text-sm text-[#292323]/80">{pkg.summary}</p>
                <p className="text-xs font-semibold text-[#292323] pt-2">{pkg.priceLabel}</p>
              </div>
            ))}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#C9A35C]/30 rounded-xl p-6 sm:p-8 max-w-2xl space-y-4"
        >
          <h2 className="font-serif text-2xl font-bold text-[#581D32]">
            Register Educational Interest / Consultation Enquiry
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              placeholder="Student / Parent Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
            />
            <input
              type="tel"
              required
              placeholder="Phone / WhatsApp Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
            />
          </div>
          <select
            value={program}
            onChange={(e) => setProgram(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
          >
            <option>Private Lessons</option>
            <option>Academic Support</option>
            <option>Tutorial Services</option>
            <option>Educational Consultation</option>
            <option>Learning Resources</option>
            <option>Educational Programmes</option>
          </select>
          <textarea
            rows={3}
            placeholder="Share learner level, subjects, or consultation enquiry..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
          />
          <button
            type="submit"
            disabled={sending}
            className="px-6 py-2.5 rounded-lg bg-[#581D32] text-[#FFF9F0] text-sm font-semibold cursor-pointer"
          >
            {sending ? 'Submitting...' : 'Submit Educational Enquiry'}
          </button>
        </form>
      </div>
    </div>
  );
};

export const MinistryPage: React.FC = () => {
  const { services, settings, showToast } = useApp();
  const ministry = services.find((s) => s.categoryGroup === 'ministry');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState('Ministry Invitation / Programme');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const handleMinistrySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) return;
    setSending(true);
    try {
      await addDoc(collection(db, 'enquiries'), {
        name: sanitizeStr(name, 120),
        phone: sanitizeStr(phone, 30),
        email: '',
        subject: `Gospel Ministry: ${topic}`,
        message: sanitizeStr(message, 2000),
        source: 'ministry',
        status: 'New',
        adminReplyNote: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      showToast('Your Gospel Ministry message has been received.', 'success');
      setName('');
      setPhone('');
      setMessage('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'enquiries');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-[#FFF9F0] text-[#292323] py-14">
      <div className="max-w-[1200px] mx-auto px-4 lg:px-8 space-y-12">
        {/* Ministry Banner */}
        <div className="bg-[#581D32] text-[#FFF9F0] rounded-xl p-8 sm:p-12 border border-[#C9A35C]/40 space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#C9A35C]">
            <Heart className="w-4 h-4" />
            Faith & Community Outreach
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold">
            MISS DAILY KAY Gospel Ministry
          </h1>
          <p className="text-base text-[#FFF9F0]/90 max-w-3xl leading-relaxed">
            {ministry?.description}
          </p>
        </div>

        {/* Ministry Pillars */}
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white border border-[#C9A35C]/30 rounded-xl p-6 space-y-2">
            <h2 className="font-serif text-xl font-bold text-[#581D32]">Gospel Messages</h2>
            <p className="text-sm text-[#292323]/80 leading-relaxed">
              Scripture-centred encouragement, devotionals, and Christ-focused teachings shared in love for spiritual growth.
            </p>
          </div>
          <div className="bg-white border border-[#C9A35C]/30 rounded-xl p-6 space-y-2">
            <h2 className="font-serif text-xl font-bold text-[#581D32]">Programmes & Outreach</h2>
            <p className="text-sm text-[#292323]/80 leading-relaxed">
              Supporting church fellowships, youth gatherings, community outreaches, and prayer initiatives as managed by Miss Daily Kay.
            </p>
          </div>
          <div className="bg-white border border-[#C9A35C]/30 rounded-xl p-6 space-y-2">
            <h2 className="font-serif text-xl font-bold text-[#581D32]">Sermon & Teaching Resources</h2>
            <p className="text-sm text-[#292323]/80 leading-relaxed">
              Outlines, study notes, and fellowship updates shared freely without commercial fees.
            </p>
          </div>
        </div>

        {/* Ministry Contact Form */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 bg-[#F4EBDD] border border-[#C9A35C]/30 rounded-xl p-6 space-y-3">
            <h2 className="font-serif text-2xl font-bold text-[#581D32]">
              Ministry Enquiries & Prayer Requests
            </h2>
            <p className="text-sm text-[#292323]/80 leading-relaxed">
              Send a fellowship invitation, programme enquiry, or prayer request, or reach out via WhatsApp on {settings.phone}.
            </p>
            <a
              href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(
                'Hello Miss Daily Kay Gospel Ministry, I would like to connect regarding a ministry enquiry.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1B6B3A] text-white text-xs font-semibold"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp Ministry Contact
            </a>
          </div>

          <form
            onSubmit={handleMinistrySubmit}
            className="lg:col-span-7 bg-white border border-[#C9A35C]/30 rounded-xl p-6 sm:p-8 space-y-4"
          >
            <div className="grid sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                placeholder="Your Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
              />
              <input
                type="tel"
                required
                placeholder="Phone / WhatsApp Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
              />
            </div>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
            >
              <option>Ministry Invitation / Programme</option>
              <option>Prayer & Spiritual Encouragement</option>
              <option>Teaching & Sermon Resources Request</option>
              <option>Community Outreach Collaboration</option>
            </select>
            <textarea
              required
              rows={4}
              placeholder="Write your ministry message or prayer request..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
            />
            <button
              type="submit"
              disabled={sending}
              className="px-6 py-2.5 rounded-lg bg-[#581D32] text-[#FFF9F0] text-sm font-semibold cursor-pointer"
            >
              {sending ? 'Sending...' : 'Send Ministry Message'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
