import React, { useState } from 'react';
import {
  ArrowRight,
  Bot,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  MessageCircle,
  ShoppingBag,
  Sparkles,
  Star,
} from 'lucide-react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { useApp } from '../../context/AppContext';
import { BrandMark } from '../../components/BrandMark';
import { SmartImage } from '../../components/SmartImage';
import { GENERATED_IMAGES } from '../../data/defaults';
import { formatNaira, sanitizeStr } from '../../types';

export const HomePage: React.FC = () => {
  const {
    settings,
    services,
    products,
    gallery,
    testimonials,
    faqs,
    navigate,
    setIsChatOpen,
    showToast,
  } = useApp();

  const [openFaqId, setOpenFaqId] = useState<string | null>(faqs[0]?.id || null);
  const [enqName, setEnqName] = useState('');
  const [enqPhone, setEnqPhone] = useState('');
  const [enqSubject, setEnqSubject] = useState('General Service Enquiry');
  const [enqMessage, setEnqMessage] = useState('');
  const [sendingEnq, setSendingEnq] = useState(false);

  const featuredProducts = products.filter((p) => p.active && p.featured).slice(0, 6);
  const activeServices = services.filter(
    (s) => s.active && s.categoryGroup !== 'education' && s.categoryGroup !== 'ministry'
  );
  const featuredGallery = gallery.filter((g) => g.featured).slice(0, 6);
  const waUrl = `https://wa.me/${settings.whatsapp || '2348156751979'}?text=${encodeURIComponent(
    `Hello ${settings.businessName}, I would like to enquire about your products and event services.`
  )}`;

  const handleHomeEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!enqName.trim() || !enqPhone.trim() || !enqMessage.trim()) return;
    setSendingEnq(true);
    try {
      await addDoc(collection(db, 'enquiries'), {
        name: sanitizeStr(enqName, 120),
        phone: sanitizeStr(enqPhone, 30),
        email: '',
        subject: sanitizeStr(enqSubject, 140),
        message: sanitizeStr(enqMessage, 2000),
        source: 'contact_form',
        status: 'New',
        adminReplyNote: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      showToast('Thank you! Your enquiry has been sent to Miss Daily Kay.', 'success');
      setEnqName('');
      setEnqPhone('');
      setEnqMessage('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'enquiries');
    } finally {
      setSendingEnq(false);
    }
  };

  return (
    <div className="bg-[#FFF9F0] text-[#292323]">
      {/* 15. Promotional Announcement Ribbon */}
      {settings.announcementActive && settings.announcementText && (
        <div className="bg-[#581D32] text-[#FFF9F0] text-xs py-2 px-4 text-center border-b border-[#C9A35C]/40">
          <div className="max-w-[1380px] mx-auto flex flex-wrap items-center justify-center gap-3">
            <span>{settings.announcementText}</span>
            <button
              type="button"
              onClick={() => navigate('/booking')}
              className="underline text-[#C9A35C] font-semibold hover:text-white cursor-pointer"
            >
              Reserve a Date
            </button>
          </div>
        </div>
      )}

      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-[#292323] text-[#FFF9F0]">
        <div className="absolute inset-0">
          <SmartImage
            src={settings.heroImage || GENERATED_IMAGES.hero}
            alt="MISS DAILY KAY luxury event decoration and celebration banquet"
            className="w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#292323]/92 via-[#581D32]/75 to-[#292323]/55" />
        </div>

        <div className="relative max-w-[1380px] mx-auto px-4 lg:px-8 py-20 lg:py-28">
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-3 bg-[#FFF9F0]/95 px-4 py-2 rounded-lg shadow-sm">
              <BrandMark variation="horizontal" className="h-9 w-auto" />
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.1] tracking-tight text-[#FFF9F0]">
              {settings.heroHeadline}
            </h1>

            <p className="text-base sm:text-lg text-[#FFF9F0]/90 leading-relaxed max-w-2xl">
              {settings.heroDescription}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('/services')}
                className="px-6 py-3 rounded-lg bg-[#C9A35C] text-[#292323] text-sm font-semibold hover:bg-[#d8b572] transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                Explore Our Services
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="px-6 py-3 rounded-lg bg-[#FFF9F0] text-[#581D32] text-sm font-semibold hover:bg-[#F4EBDD] transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                Shop Our Products
              </button>
              <button
                type="button"
                onClick={() => navigate('/booking')}
                className="px-6 py-3 rounded-lg border border-[#C9A35C] text-[#FFF9F0] text-sm font-semibold hover:bg-[#581D32] transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <Calendar className="w-4 h-4 text-[#C9A35C]" />
                Book an Event
              </button>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 rounded-lg bg-[#1B6B3A] text-white text-sm font-semibold hover:bg-[#15562E] transition-colors inline-flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Brand Introduction & 3. About Miss Daily Kay */}
      <section className="py-16 lg:py-20 border-b border-[#C9A35C]/25">
        <div className="max-w-[1380px] mx-auto px-4 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-semibold tracking-widest uppercase text-[#581D32]">
              About {settings.businessName}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#292323]">
              Crafted with Purpose, Warmth & Creative Excellence in Nigeria
            </h2>
            <p className="text-base text-[#292323]/80 leading-relaxed">
              {settings.aboutIntro}
            </p>
            <p className="text-sm text-[#292323]/75 leading-relaxed">
              {settings.aboutBackground}
            </p>
            <div className="grid sm:grid-cols-2 gap-6 pt-2">
              <div className="bg-[#F4EBDD] p-5 rounded-xl border border-[#C9A35C]/30">
                <h3 className="font-serif text-lg font-bold text-[#581D32] mb-1.5">Our Mission</h3>
                <p className="text-sm text-[#292323]/80 leading-relaxed">{settings.mission}</p>
              </div>
              <div className="bg-[#F4EBDD] p-5 rounded-xl border border-[#C9A35C]/30">
                <h3 className="font-serif text-lg font-bold text-[#581D32] mb-1.5">Our Vision</h3>
                <p className="text-sm text-[#292323]/80 leading-relaxed">{settings.vision}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('/about')}
                className="px-5 py-2.5 rounded-lg bg-[#581D32] text-[#FFF9F0] text-sm font-medium hover:bg-[#431425] cursor-pointer"
              >
                Read Our Story
              </button>
              <button
                type="button"
                onClick={() => navigate('/brand-identity')}
                className="px-5 py-2.5 rounded-lg border border-[#C9A35C] text-[#581D32] text-sm font-medium hover:bg-[#F4EBDD] cursor-pointer"
              >
                Explore Brand Identity
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-xl overflow-hidden border border-[#C9A35C]/40 bg-white">
              <SmartImage
                src={GENERATED_IMAGES.weddingDecor}
                alt="Miss Daily Kay Event Styling Showcase"
                className="w-full aspect-[4/3] object-cover"
              />
              <div className="p-5 bg-white">
                <p className="text-xs text-[#581D32] font-semibold tracking-wide uppercase">
                  Weddings, Celebrations & Culinary Craft
                </p>
                <p className="text-sm text-[#292323]/80 mt-1 leading-relaxed">
                  Dedicated excellence across Event Decoration, Celebration Cakes, Small Chops, Bridal Hand Fans, Homemade Custard, Education & Gospel Ministry.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Featured Services */}
      <section className="py-16 lg:py-20 bg-[#F4EBDD]/55 border-b border-[#C9A35C]/25">
        <div className="max-w-[1380px] mx-auto px-4 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold tracking-widest uppercase text-[#581D32] mb-2">
                Our Craft & Expertise
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#292323]">
                Featured Creative & Culinary Services
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/services')}
              className="text-sm font-semibold text-[#581D32] hover:text-[#C9A35C] inline-flex items-center gap-1.5 cursor-pointer"
            >
              View All Services
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeServices.map((srv) => (
              <div
                key={srv.id}
                className="group bg-white border border-[#C9A35C]/30 rounded-xl overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md hover:border-[#581D32]/50 transition-all duration-300"
              >
                <div>
                  <div className="aspect-[4/3] overflow-hidden bg-[#F4EBDD]">
                    <SmartImage
                      src={srv.image}
                      alt={srv.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-6">
                    <h3 className="font-serif text-2xl font-bold text-[#292323] mb-2">
                      {srv.title}
                    </h3>
                    <p className="text-sm text-[#292323]/75 leading-relaxed">
                      {srv.summary}
                    </p>
                  </div>
                </div>
                <div className="px-6 pb-6 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => navigate(`/services/${srv.slug}`)}
                    className="text-sm font-semibold text-[#581D32] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    Explore Service
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/request-quote')}
                    className="text-xs font-medium px-3 py-1.5 rounded-lg border border-[#C9A35C] text-[#292323] hover:bg-[#F4EBDD] cursor-pointer"
                  >
                    Request Quote
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Dedicated Education & Gospel Ministry Callouts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
            <div className="bg-white border border-[#C9A35C]/30 rounded-xl p-6 flex flex-col justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#581D32] mb-1">Academic Excellence</p>
                <h3 className="font-serif text-2xl font-bold text-[#292323]">Educational Services</h3>
                <p className="text-sm text-[#292323]/75 mt-2 leading-relaxed">
                  Private lessons, academic support, tutorial services, and educational consultations tailored for measurable student progress.
                </p>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => navigate('/education')}
                  className="px-4 py-2 rounded-lg border border-[#581D32] text-[#581D32] text-sm font-medium hover:bg-[#F4EBDD] cursor-pointer"
                >
                  Visit Education Section
                </button>
              </div>
            </div>

            <div className="bg-[#581D32] text-[#FFF9F0] border border-[#C9A35C]/40 rounded-xl p-6 flex flex-col justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#C9A35C] mb-1">Faith & Community</p>
                <h3 className="font-serif text-2xl font-bold">Gospel Ministry</h3>
                <p className="text-sm text-[#FFF9F0]/85 mt-2 leading-relaxed">
                  Gospel messages, teaching resources, ministry programmes, and fellowship invitations shared in love and community service.
                </p>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => navigate('/ministry')}
                  className="px-4 py-2 rounded-lg bg-[#C9A35C] text-[#292323] text-sm font-semibold hover:bg-[#d8b572] cursor-pointer"
                >
                  Explore Gospel Ministry
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Featured Products */}
      <section className="py-16 lg:py-20 border-b border-[#C9A35C]/25">
        <div className="max-w-[1380px] mx-auto px-4 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold tracking-widest uppercase text-[#581D32] mb-2">
                Online Storefront
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#292323]">
                Featured Products
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="px-5 py-2.5 rounded-lg bg-[#581D32] text-[#FFF9F0] text-sm font-medium hover:bg-[#431425] cursor-pointer"
            >
              Browse Full Shop
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProducts.map((product) => (
              <div
                key={product.id}
                className="group bg-white border border-[#C9A35C]/30 rounded-xl overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300"
              >
                <div
                  onClick={() => navigate(`/shop/${product.id}`)}
                  className="cursor-pointer"
                >
                  <div className="aspect-[4/3] bg-[#F4EBDD] overflow-hidden">
                    <SmartImage
                      src={product.mainImage}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-5">
                    <div className="flex items-center gap-2 text-xs text-[#581D32]/80 mb-1">
                      <span>{product.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{product.stockStatus.replace(/_/g, ' ')}</span>
                    </div>
                    <h3 className="font-serif text-xl font-bold text-[#292323] line-clamp-1">
                      {product.name}
                    </h3>
                    <p className="text-xs text-[#292323]/70 mt-1.5 line-clamp-2">
                      {product.description}
                    </p>
                  </div>
                </div>
                <div className="px-5 pb-5 flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold tabular-nums text-[#581D32]">
                    {product.price > 0
                      ? formatNaira(
                          product.discountPrice && product.discountPrice > 0
                            ? product.discountPrice
                            : product.price
                        )
                      : 'Custom Quote'}
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate(`/shop/${product.id}`)}
                    className="px-3.5 py-2 rounded-lg bg-[#F4EBDD] text-[#581D32] text-xs font-semibold hover:bg-[#581D32] hover:text-[#FFF9F0] transition-colors cursor-pointer"
                  >
                    Select Options
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6, 7, 8, 9, 10. Dedicated Signature Collections Showcase */}
      <section className="py-16 lg:py-20 bg-[#F4EBDD]/50 border-b border-[#C9A35C]/25">
        <div className="max-w-[1380px] mx-auto px-4 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-semibold tracking-widest uppercase text-[#581D32] mb-2">
              Signature Specialties
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#292323]">
              Five Distinct Craft & Culinary Collections
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5">
            {[
              {
                title: 'Small Chops',
                subtitle: 'Puff Puff · Meat Pie · Egg Roll · Samosas',
                img: GENERATED_IMAGES.smallChops,
                path: '/services/small-chops',
              },
              {
                title: 'Cake Collection',
                subtitle: 'Wedding · Birthday · Anniversary',
                img: GENERATED_IMAGES.cake,
                path: '/services/cake-baking',
              },
              {
                title: 'Event Decoration',
                subtitle: 'Weddings · Church · Corporate',
                img: GENERATED_IMAGES.weddingDecor,
                path: '/services/event-decoration',
              },
              {
                title: 'Bridal Hand Fans',
                subtitle: 'Handmade · Beaded · Party Sets',
                img: GENERATED_IMAGES.bridalFan,
                path: '/services/bridal-hand-fans',
              },
              {
                title: 'Custard Products',
                subtitle: 'Retail Jars · Bulk Packs',
                img: GENERATED_IMAGES.custard,
                path: '/services/custard',
              },
            ].map((col) => (
              <button
                key={col.title}
                type="button"
                onClick={() => navigate(col.path)}
                className="group text-left bg-white border border-[#C9A35C]/30 rounded-xl overflow-hidden hover:border-[#581D32] transition-colors cursor-pointer"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#F4EBDD]">
                  <SmartImage
                    src={col.img}
                    alt={col.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-serif text-lg font-bold text-[#292323]">{col.title}</h3>
                  <p className="text-xs text-[#581D32]/80 mt-1">{col.subtitle}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 11. Why Choose Us? & 12. Our Creative Process */}
      <section className="py-16 lg:py-20 border-b border-[#C9A35C]/25">
        <div className="max-w-[1380px] mx-auto px-4 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="space-y-6">
            <div>
              <p className="text-xs font-semibold tracking-widest uppercase text-[#581D32] mb-2">
                Why Choose Miss Daily Kay
              </p>
              <h2 className="font-serif text-3xl font-bold text-[#292323]">
                Quality You Can Taste, Craftsmanship You Can See
              </h2>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                {
                  title: 'Freshly Prepared Food',
                  desc: 'Every batch of small chops, meat pies, puff puff, egg rolls, cakes, and custard is hygienically made fresh.',
                },
                {
                  title: 'Cohesive Styling',
                  desc: 'Event decorations and custom bridal hand fans are coordinated down to the exact colour palette and finishing.',
                },
                {
                  title: 'Transparent Quotes',
                  desc: 'Clear itemized quotations in Nigerian Naira with official invoices, deposits, and printable receipts.',
                },
                {
                  title: 'Responsive Support',
                  desc: 'Direct contact via 08156751979, WhatsApp, and our instant AI Customer Assistant.',
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="bg-white border border-[#C9A35C]/30 rounded-xl p-5"
                >
                  <CheckCircle2 className="w-5 h-5 text-[#581D32] mb-2" />
                  <h3 className="font-serif text-lg font-bold text-[#292323] mb-1">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#292323]/75 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <p className="text-xs font-semibold tracking-widest uppercase text-[#581D32] mb-2">
                Our Creative Process
              </p>
              <h2 className="font-serif text-3xl font-bold text-[#292323]">
                From First Enquiry to Celebration Day
              </h2>
            </div>
            <div className="space-y-3">
              {[
                {
                  step: '01. Share Your Vision or Order',
                  desc: 'Browse the Shop or complete our Event Booking / Quotation form with your date, colours, and guest count.',
                },
                {
                  step: '02. Tailored Quotation & Confirmation',
                  desc: 'Our team reviews availability, prepares an official PDF quotation, and confirms your booking upon deposit.',
                },
                {
                  step: '03. Artisan Crafting & Fresh Production',
                  desc: 'Cakes, small chops, custard, bridal fans, and event decor materials are prepared with strict attention to detail.',
                },
                {
                  step: '04. Timely Delivery, Styling & Joyful Memories',
                  desc: 'Delivered on schedule or styled flawlessly at your venue so you can celebrate with peace of mind.',
                },
              ].map((p) => (
                <div
                  key={p.step}
                  className="bg-[#F4EBDD] border border-[#C9A35C]/30 rounded-xl p-4"
                >
                  <h3 className="font-serif text-lg font-bold text-[#581D32]">{p.step}</h3>
                  <p className="text-xs text-[#292323]/80 mt-1 leading-relaxed">{p.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 13. Customer Testimonials & 16. Gallery */}
      <section className="py-16 lg:py-20 bg-[#F4EBDD]/50 border-b border-[#C9A35C]/25">
        <div className="max-w-[1380px] mx-auto px-4 lg:px-8 space-y-14">
          {/* Gallery */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-semibold tracking-widest uppercase text-[#581D32] mb-2">
                  Visual Portfolio
                </p>
                <h2 className="font-serif text-3xl font-bold text-[#292323]">
                  Gallery Showcase
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/gallery')}
                className="text-sm font-semibold text-[#581D32] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                Open Full Gallery
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {featuredGallery.map((item) => (
                <div
                  key={item.id}
                  onClick={() => navigate('/gallery')}
                  className="group bg-white border border-[#C9A35C]/30 rounded-xl overflow-hidden cursor-pointer shadow-sm hover:shadow-md hover:border-[#581D32]/50 transition-all duration-300"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#F4EBDD]">
                    <SmartImage
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-[#581D32] font-medium">{item.category}</p>
                    <h3 className="font-serif text-lg font-bold text-[#292323] mt-0.5">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#292323]/70 mt-1 line-clamp-2">{item.caption}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Testimonials */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-semibold tracking-widest uppercase text-[#581D32] mb-2">
                  Client Voices
                </p>
                <h2 className="font-serif text-3xl font-bold text-[#292323]">
                  Customer Testimonials
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/testimonials')}
                className="px-4 py-2 rounded-lg border border-[#581D32] text-[#581D32] text-xs font-semibold hover:bg-white cursor-pointer"
              >
                Submit a Review
              </button>
            </div>

            {testimonials.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {testimonials.slice(0, 3).map((t) => (
                  <div
                    key={t.id}
                    className="bg-white border border-[#C9A35C]/30 rounded-xl p-6 space-y-3"
                  >
                    <div className="flex items-center gap-1 text-[#C9A35C]">
                      {Array.from({ length: Math.round(t.rating) }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-[#C9A35C]" />
                      ))}
                    </div>
                    <p className="text-sm text-[#292323]/85 leading-relaxed">“{t.review}”</p>
                    <div className="pt-2 border-t border-[#C9A35C]/20 text-xs">
                      <span className="font-semibold text-[#581D32]">{t.customerName}</span>
                      {t.serviceType && (
                        <span className="text-[#292323]/60"> · {t.serviceType}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white border border-[#C9A35C]/30 rounded-xl p-8 text-center">
                <p className="font-serif text-xl font-bold text-[#581D32] mb-2">
                  Share Your Experience
                </p>
                <p className="text-sm text-[#292323]/75 max-w-xl mx-auto mb-4">
                  Ordered cakes, small chops, bridal hand fans, or event decoration from Miss Daily Kay? We would love to hear your feedback.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/testimonials')}
                  className="px-5 py-2.5 rounded-lg bg-[#581D32] text-[#FFF9F0] text-sm font-medium hover:bg-[#431425] cursor-pointer"
                >
                  Write a Review
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 14. Frequently Asked Questions & 17. AI Assistant Introduction */}
      <section className="py-16 lg:py-20 border-b border-[#C9A35C]/25">
        <div className="max-w-[1380px] mx-auto px-4 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold tracking-widest uppercase text-[#581D32] mb-1">
                  Helpful Answers
                </p>
                <h2 className="font-serif text-3xl font-bold text-[#292323]">
                  Frequently Asked Questions
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/faq')}
                className="text-xs font-semibold text-[#581D32] hover:underline cursor-pointer"
              >
                All FAQs
              </button>
            </div>

            <div className="space-y-3">
              {faqs.slice(0, 5).map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div
                    key={faq.id}
                    className="bg-white border border-[#C9A35C]/30 rounded-xl overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-semibold text-sm text-[#292323] cursor-pointer"
                    >
                      <span>{faq.question}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-[#581D32] shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#581D32] shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-sm text-[#292323]/80 leading-relaxed border-t border-[#C9A35C]/15 pt-3">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-[#581D32] text-[#FFF9F0] rounded-xl p-8 border border-[#C9A35C]/50 h-full flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-[#C9A35C]/20 border border-[#C9A35C]/50 flex items-center justify-center">
                  <Bot className="w-6 h-6 text-[#C9A35C]" />
                </div>
                <p className="text-xs font-semibold tracking-widest uppercase text-[#C9A35C]">
                  24/7 Concierge Support
                </p>
                <h2 className="font-serif text-3xl font-bold">
                  MISS DAILY KAY Virtual Concierge
                </h2>
                <p className="text-sm text-[#FFF9F0]/85 leading-relaxed">
                  Need help choosing a cake size, checking event date availability, planning small chops platters, or requesting a quote? Chat with our assistant anytime.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setIsChatOpen(true)}
                  className="px-5 py-2.5 rounded-lg bg-[#C9A35C] text-[#292323] text-sm font-semibold hover:bg-[#d8b572] cursor-pointer"
                >
                  Open Chat Assistant
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/assistant')}
                  className="px-5 py-2.5 rounded-lg border border-[#C9A35C] text-[#FFF9F0] text-sm font-medium hover:bg-white/10 cursor-pointer"
                >
                  Full Assistant Page
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 18. Contact & Enquiry Section */}
      <section className="py-16 lg:py-20 bg-[#F4EBDD]/60 border-b border-[#C9A35C]/25">
        <div className="max-w-[1380px] mx-auto px-4 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-semibold tracking-widest uppercase text-[#581D32]">
              Contact & Enquiries
            </p>
            <h2 className="font-serif text-3xl font-bold text-[#292323]">
              Let Us Plan Something Memorable Together
            </h2>
            <p className="text-sm text-[#292323]/80 leading-relaxed">
              Reach out directly via phone or WhatsApp on <strong>{settings.phone}</strong>, or send an enquiry directly to our team below.
            </p>
            <div className="bg-white border border-[#C9A35C]/30 rounded-xl p-5 space-y-2 text-sm">
              <p><strong>Phone / WhatsApp:</strong> {settings.phone}</p>
              <p><strong>Business Hours:</strong> {settings.openingHours}</p>
              <p><strong>Location:</strong> {settings.address}</p>
            </div>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1B6B3A] text-white text-sm font-semibold hover:bg-[#15562E]"
            >
              <MessageCircle className="w-4 h-4" />
              Message on WhatsApp ({settings.phone})
            </a>
          </div>

          <form
            onSubmit={handleHomeEnquiry}
            className="lg:col-span-7 bg-white border border-[#C9A35C]/30 rounded-xl p-6 sm:p-8 space-y-4"
          >
            <h3 className="font-serif text-2xl font-bold text-[#581D32]">Send a Direct Enquiry</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={enqName}
                  onChange={(e) => setEnqName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                  placeholder="Your full name"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Phone / WhatsApp *</label>
                <input
                  type="tel"
                  required
                  value={enqPhone}
                  onChange={(e) => setEnqPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                  placeholder="e.g. 080..."
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Enquiry Topic</label>
              <select
                value={enqSubject}
                onChange={(e) => setEnqSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
              >
                <option>General Service Enquiry</option>
                <option>Event Decoration Booking</option>
                <option>Custom Cake Order</option>
                <option>Small Chops & Pastries Bulk Order</option>
                <option>Bridal Hand Fans</option>
                <option>Custard Wholesale / Retail</option>
                <option>Educational Services</option>
                <option>Gospel Ministry Enquiry</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Message *</label>
              <textarea
                required
                rows={4}
                value={enqMessage}
                onChange={(e) => setEnqMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                placeholder="Tell us about your event date, product quantities, or questions..."
              />
            </div>
            <button
              type="submit"
              disabled={sendingEnq}
              className="px-6 py-3 rounded-lg bg-[#581D32] text-[#FFF9F0] text-sm font-semibold hover:bg-[#431425] cursor-pointer"
            >
              {sendingEnq ? 'Submitting...' : 'Submit Enquiry'}
            </button>
          </form>
        </div>
      </section>

      {/* 19. Final Call-to-Action Section */}
      <section className="py-16 bg-[#292323] text-[#FFF9F0]">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-5">
          <Sparkles className="w-7 h-7 text-[#C9A35C] mx-auto" />
          <h2 className="font-serif text-3xl sm:text-4xl font-bold">
            Ready to Order or Reserve Your Event Date?
          </h2>
          <p className="text-sm sm:text-base text-[#FFF9F0]/80 max-w-2xl mx-auto">
            Shop fresh cakes, small chops, bridal hand fans, and homemade custard online, or request a tailored event decoration quotation today.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="px-6 py-3 rounded-lg bg-[#C9A35C] text-[#292323] text-sm font-semibold hover:bg-[#d8b572] cursor-pointer"
            >
              Shop Online Store
            </button>
            <button
              type="button"
              onClick={() => navigate('/booking')}
              className="px-6 py-3 rounded-lg border border-[#C9A35C] text-[#FFF9F0] text-sm font-semibold hover:bg-[#581D32] cursor-pointer"
            >
              Book Event Decoration
            </button>
            <button
              type="button"
              onClick={() => navigate('/request-quote')}
              className="px-6 py-3 rounded-lg bg-[#FFF9F0] text-[#581D32] text-sm font-semibold hover:bg-[#F4EBDD] cursor-pointer"
            >
              Request Quotation
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
