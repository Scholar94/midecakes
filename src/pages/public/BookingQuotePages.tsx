import React, { useState } from 'react';
import { AlertTriangle, Calendar, CheckCircle2, FileText, MessageCircle } from 'lucide-react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { useApp } from '../../context/AppContext';
import { EVENT_CATEGORIES, sanitizeStr } from '../../types';

export const BookingPage: React.FC = () => {
  const { user, settings, bookedDates, showToast } = useApp();

  const [customerName, setCustomerName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [eventCategory, setEventCategory] = useState<string>(EVENT_CATEGORIES[0]);
  const [eventDate, setEventDate] = useState('');
  const [eventLocation, setEventLocation] = useState('');
  const [venue, setVenue] = useState('');
  const [guestCount, setGuestCount] = useState(100);
  const [decorationStyle, setDecorationStyle] = useState('');
  const [preferredColours, setPreferredColours] = useState('');
  const [budgetRange, setBudgetRange] = useState('');
  const [description, setDescription] = useState('');
  const [referenceLink, setReferenceLink] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const dateConflict = eventDate
    ? bookedDates.find((b) => b.eventDate === eventDate)
    : undefined;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (dateConflict) {
      showToast(`Selected date (${eventDate}) is already confirmed on our calendar. Please choose another date or contact us on WhatsApp.`, 'error');
      return;
    }
    setSubmitting(true);
    const bookingRef = `BKG-${Date.now().toString(36).toUpperCase()}`;
    try {
      await addDoc(collection(db, 'bookings'), {
        bookingRef,
        customerUid: user && user.emailVerified ? user.uid : '',
        customerName: sanitizeStr(customerName, 120),
        phone: sanitizeStr(phone, 30),
        email: sanitizeStr(email, 160),
        eventCategory: sanitizeStr(eventCategory, 80),
        eventDate,
        eventLocation: sanitizeStr(eventLocation, 200),
        venue: sanitizeStr(venue, 200),
        guestCount: Math.max(1, Number(guestCount) || 1),
        decorationStyle: sanitizeStr(decorationStyle, 120),
        preferredColours: sanitizeStr(preferredColours, 120),
        budgetRange: sanitizeStr(budgetRange, 80),
        description: sanitizeStr(description, 2000),
        referenceImages: referenceLink.trim() ? [sanitizeStr(referenceLink, 450)] : [],
        status: 'Pending',
        quotedTotal: 0,
        depositPaid: 0,
        balanceDue: 0,
        adminNotes: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSubmittedRef(bookingRef);
      showToast(`Booking enquiry ${bookingRef} submitted!`, 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'bookings');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FFF9F0] text-[#292323] py-14">
      <div className="max-w-[1150px] mx-auto px-4 lg:px-8 space-y-8">
        <div className="max-w-3xl space-y-2">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#581D32]">
            Event Calendar & Booking
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold">
            Book an Event with MISS DAILY KAY
          </h1>
          <p className="text-sm sm:text-base text-[#292323]/80">
            Reserve event decoration, celebration cakes, small chops catering, or bridal hand fan styling for your upcoming occasion.
          </p>
        </div>

        {submittedRef ? (
          <div className="bg-white border border-[#C9A35C] rounded-xl p-8 space-y-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-8 h-8 text-[#1B6B3A]" />
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#581D32]">
                  Booking Request Received — {submittedRef}
                </h2>
                <p className="text-sm text-[#292323]/80">
                  Our events team is reviewing your preferred date and specifications and will reach out shortly with a tailored quotation.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(
                  `Hello Miss Daily Kay, I submitted booking request ${submittedRef} for ${eventCategory} on ${eventDate}.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 rounded-lg bg-[#1B6B3A] text-white text-sm font-semibold inline-flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                Follow up on WhatsApp
              </a>
              <button
                type="button"
                onClick={() => setSubmittedRef(null)}
                className="px-5 py-2.5 rounded-lg border border-[#C9A35C] text-sm font-semibold cursor-pointer"
              >
                Submit Another Booking
              </button>
            </div>
          </div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleSubmit}
              className="lg:col-span-8 bg-white border border-[#C9A35C]/30 rounded-xl p-6 sm:p-8 space-y-4"
            >
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Phone / WhatsApp *</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Email (Optional)</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Event Category *</label>
                  <select
                    value={eventCategory}
                    onChange={(e) => setEventCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                  >
                    {EVENT_CATEGORIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Event Date *</label>
                  <input
                    type="date"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                  />
                  {dateConflict && (
                    <p className="mt-1 text-xs text-[#581D32] font-semibold flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Confirmed booking exists on {dateConflict.eventDate}. Choose another date.
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Estimated Guest Count *</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={guestCount}
                    onChange={(e) => setGuestCount(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Event City / Location *</label>
                  <input
                    type="text"
                    required
                    value={eventLocation}
                    onChange={(e) => setEventLocation(e.target.value)}
                    placeholder="City / State in Nigeria"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Venue Name</label>
                  <input
                    type="text"
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    placeholder="Hall, church, or garden name"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Decoration Style</label>
                  <input
                    type="text"
                    value={decorationStyle}
                    onChange={(e) => setDecorationStyle(e.target.value)}
                    placeholder="e.g. Floral Arch, Traditional, Minimalist"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Preferred Colours</label>
                  <input
                    type="text"
                    value={preferredColours}
                    onChange={(e) => setPreferredColours(e.target.value)}
                    placeholder="e.g. Champagne Gold & Deep Wine"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Budget Range (NGN)</label>
                  <input
                    type="text"
                    value={budgetRange}
                    onChange={(e) => setBudgetRange(e.target.value)}
                    placeholder="Optional estimated budget in ₦"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Reference Image URL (Optional)</label>
                  <input
                    type="url"
                    value={referenceLink}
                    onChange={(e) => setReferenceLink(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Event & Service Description *</label>
                <textarea
                  required
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your hall setup, cake tiers, small chops count, or bridal hand fan needs..."
                  className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || Boolean(dateConflict)}
                className="px-6 py-3 rounded-lg bg-[#581D32] text-[#FFF9F0] text-sm font-semibold hover:bg-[#431425] disabled:opacity-50 cursor-pointer"
              >
                {submitting ? 'Submitting Booking...' : 'Submit Booking Request'}
              </button>
            </form>

            <div className="lg:col-span-4 space-y-4">
              <div className="bg-white border border-[#C9A35C]/30 rounded-xl p-6 space-y-3">
                <div className="flex items-center gap-2 text-[#581D32] font-semibold text-sm">
                  <Calendar className="w-4 h-4" />
                  Event Calendar Availability
                </div>
                <p className="text-xs text-[#292323]/75">
                  Reserved dates appear below. All other calendar dates are open for enquiry.
                </p>
                {bookedDates.length === 0 ? (
                  <p className="text-xs text-[#1B6B3A] font-medium">
                    Upcoming dates are currently open — select your preferred date to enquire.
                  </p>
                ) : (
                  <ul className="space-y-1.5 text-xs">
                    {bookedDates.map((bd) => (
                      <li
                        key={bd.id}
                        className="px-3 py-1.5 rounded bg-[#F4EBDD] flex justify-between"
                      >
                        <span className="font-mono font-semibold text-[#581D32]">{bd.eventDate}</span>
                        <span>Reserved</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const RequestQuotePage: React.FC = () => {
  const { settings, showToast } = useApp();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [serviceType, setServiceType] = useState('Event Decoration Package');
  const [eventDate, setEventDate] = useState('');
  const [location, setLocation] = useState('');
  const [specs, setSpecs] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      await addDoc(collection(db, 'enquiries'), {
        name: sanitizeStr(name, 120),
        phone: sanitizeStr(phone, 30),
        email: sanitizeStr(email, 160),
        subject: `Quotation Request: ${serviceType}`,
        message: sanitizeStr(
          `Service: ${serviceType}\nTarget Date: ${eventDate || 'Flexible'}\nLocation: ${location || 'N/A'}\nSpecifications:\n${specs}`,
          2000
        ),
        source: 'service_page',
        status: 'New',
        adminReplyNote: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSent(true);
      showToast('Quotation request submitted!', 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'enquiries');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-[#FFF9F0] text-[#292323] py-14">
      <div className="max-w-3xl mx-auto px-4 space-y-8">
        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#581D32]">
            Itemized Naira Quotations
          </p>
          <h1 className="font-serif text-4xl font-bold">Request a Quotation</h1>
          <p className="text-sm text-[#292323]/80">
            Tell us what you need—event decoration, multi-tier cakes, small chops platters, bridal party fans, or bulk custard—and our team will prepare an official PDF quotation.
          </p>
        </div>

        {sent ? (
          <div className="bg-white border border-[#C9A35C] rounded-xl p-8 space-y-4">
            <FileText className="w-8 h-8 text-[#581D32]" />
            <h2 className="font-serif text-2xl font-bold text-[#581D32]">
              Quotation Request Received
            </h2>
            <p className="text-sm text-[#292323]/80">
              Our team will prepare your itemized quotation and reach out via phone/WhatsApp ({phone}).
            </p>
            <div className="flex gap-3">
              <a
                href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(
                  `Hello Miss Daily Kay, I just requested a quotation for ${serviceType} (${name}).`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 rounded-lg bg-[#1B6B3A] text-white text-sm font-semibold"
              >
                Chat on WhatsApp
              </a>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="px-5 py-2.5 rounded-lg border border-[#C9A35C] text-sm font-semibold"
              >
                New Quote Request
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-[#C9A35C]/30 rounded-xl p-6 sm:p-8 space-y-4"
          >
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Phone / WhatsApp *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Email (Optional)</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Category *</label>
                <select
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                >
                  <option>Event Decoration Package</option>
                  <option>Wedding / Celebration Cake</option>
                  <option>Bulk Small Chops, Meat Pies, Puff Puff & Egg Rolls</option>
                  <option>Bridal Hand Fans & Party Sets</option>
                  <option>Bulk Homemade Custard Supply</option>
                  <option>Combined Event Package</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Event / Delivery Date</label>
                <input
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Location / Venue</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Quantities & Specifications *</label>
              <textarea
                required
                rows={4}
                value={specs}
                onChange={(e) => setSpecs(e.target.value)}
                placeholder="List quantities, guest count, cake flavours/sizes, fan colours, or delivery requirements..."
                className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
              />
            </div>

            <button
              type="submit"
              disabled={sending}
              className="px-6 py-3 rounded-lg bg-[#581D32] text-[#FFF9F0] text-sm font-semibold cursor-pointer"
            >
              {sending ? 'Submitting...' : 'Request Official Quotation'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
