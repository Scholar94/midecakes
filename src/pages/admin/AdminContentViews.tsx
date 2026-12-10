import React, { useEffect, useState } from 'react';
import {
  Check,
  MessageCircle,
  Plus,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  db,
  generateSafeId,
  handleFirestoreError,
  OperationType,
  uploadOptimizedMediaAsset,
} from '../../firebase';
import { useApp } from '../../context/AppContext';
import { useAdmin } from './AdminContext';
import { SmartImage } from '../../components/SmartImage';
import {
  DEFAULT_GALLERY,
  DEFAULT_POLICIES,
  DEFAULT_SERVICES,
  GENERATED_IMAGES,
} from '../../data/defaults';
import {
  formatNaira,
  formatTimestamp,
  GALLERY_CATEGORIES,
  sanitizeStr,
  type AssistantKnowledgeRecord,
  type BusinessPolicy,
  type EnquiryRecord,
  type ServiceRecord,
  type TestimonialRecord,
  type WebsiteSettings,
} from '../../types';

function buildWebsiteSettingsPayload(s: WebsiteSettings) {
  return {
    businessName: sanitizeStr(s.businessName || 'MISS DAILY KAY', 120),
    slogan: sanitizeStr(s.slogan || 'Creating Beautiful Moments, Delicious Experiences and Lasting Impressions.', 240),
    heroHeadline: sanitizeStr(s.heroHeadline || 'Creating Beautiful Moments, Delicious Experiences and Lasting Impressions.', 240),
    heroDescription: sanitizeStr(s.heroDescription || '', 800),
    heroImage: sanitizeStr(s.heroImage || GENERATED_IMAGES.hero, 500),
    announcementText: sanitizeStr(s.announcementText || '', 300),
    announcementActive: Boolean(s.announcementActive),
    phone: sanitizeStr(s.phone || '08156751979', 30),
    whatsapp: sanitizeStr(s.whatsapp || '2348156751979', 30),
    email: sanitizeStr(s.email || '', 160),
    address: sanitizeStr(s.address || '', 300),
    openingHours: sanitizeStr(s.openingHours || '', 200),
    deliveryFee: Math.max(0, Number(s.deliveryFee) || 0),
    paymentInstructions: sanitizeStr(s.paymentInstructions || '', 1200),
    aboutIntro: sanitizeStr(s.aboutIntro || '', 1500),
    aboutBackground: sanitizeStr(s.aboutBackground || '', 2000),
    mission: sanitizeStr(s.mission || '', 600),
    vision: sanitizeStr(s.vision || '', 600),
    coreValues: (s.coreValues || []).map((v) => sanitizeStr(v, 100)).filter(Boolean).slice(0, 15),
    socialInstagram: sanitizeStr(s.socialInstagram || '', 200),
    socialFacebook: sanitizeStr(s.socialFacebook || '', 200),
    socialTikTok: sanitizeStr(s.socialTikTok || '', 200),
    socialYouTube: sanitizeStr(s.socialYouTube || '', 200),
    seoTitle: sanitizeStr(s.seoTitle || '', 120),
    seoDescription: sanitizeStr(s.seoDescription || '', 300),
    seoKeywords: sanitizeStr(s.seoKeywords || '', 400),
    activeLogoVariant: sanitizeStr(s.activeLogoVariant || 'primary', 60),
    updatedAt: serverTimestamp(),
  };
}

// ==========================================
// 8. CUSTOMER MANAGEMENT
// ==========================================
export const AdminCustomersView: React.FC = () => {
  const { showToast, logAdminAction } = useApp();
  const { customers, orders, refreshAdminData } = useAdmin();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');

  const addCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = generateSafeId('cust');
    try {
      await setDoc(doc(db, 'customers', id), {
        fullName: sanitizeStr(fullName, 120),
        phone: sanitizeStr(phone, 30),
        whatsapp: sanitizeStr(whatsapp || phone, 30),
        email: sanitizeStr(email, 160),
        address: sanitizeStr(address, 300),
        notes: sanitizeStr(notes, 1000),
        totalOrders: 0,
        totalSpent: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await logAdminAction('create_customer', 'customers', id, `Added customer ${fullName}`);
      showToast('Customer profile saved.', 'success');
      setFullName('');
      setPhone('');
      setWhatsapp('');
      setEmail('');
      setAddress('');
      setNotes('');
      await refreshAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `customers/${id}`);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-2xl font-bold text-[#581D32]">Customer Directory</h1>

      <form onSubmit={addCustomer} className="bg-white border border-[#C9A35C]/30 rounded-xl p-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <input type="text" required placeholder="Full Name *" value={fullName} onChange={(e) => setFullName(e.target.value)} className="px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
        <input type="tel" required placeholder="Phone *" value={phone} onChange={(e) => setPhone(e.target.value)} className="px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
        <input type="tel" placeholder="WhatsApp" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} className="px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
        <input type="text" placeholder="Address" value={address} onChange={(e) => setAddress(e.target.value)} className="px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
        <button type="submit" className="py-2 px-4 rounded-lg bg-[#581D32] text-[#FFF9F0] text-xs font-semibold cursor-pointer">
          Add Customer Profile
        </button>
      </form>

      <div className="bg-white border border-[#C9A35C]/30 rounded-xl divide-y divide-[#C9A35C]/20">
        {customers.map((c) => {
          const linked = orders.filter((o) => o.phone === c.phone || o.customerName === c.fullName);
          return (
            <div key={c.id} className="p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
              <div>
                <p className="font-semibold text-sm text-[#581D32]">{c.fullName}</p>
                <p className="text-[#292323]/75">{c.phone} · {c.email || 'No email'} · {c.address || 'No address'}</p>
              </div>
              <div className="flex items-center gap-3 tabular-nums">
                <span>{linked.length || c.totalOrders} order(s)</span>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteDoc(doc(db, 'customers', c.id));
                    await refreshAdminData();
                  }}
                  className="p-1.5 text-[#581D32]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ==========================================
// 9. GALLERY MANAGEMENT
// ==========================================
export const AdminGalleryView: React.FC = () => {
  const { showToast, logAdminAction } = useApp();
  const { allGallery, refreshAdminData } = useAdmin();

  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [category, setCategory] = useState<string>(GALLERY_CATEGORIES[0]);
  const [imageUrl, setImageUrl] = useState('');
  const [sourceType, setSourceType] = useState<'real_project' | 'editorial_concept' | 'uploaded_asset'>('real_project');
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { assetRef } = await uploadOptimizedMediaAsset(file);
      setImageUrl(assetRef);
      setSourceType('uploaded_asset');
      showToast('Gallery photo compressed & saved.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const addGalleryItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !imageUrl.trim()) return;
    const id = generateSafeId('gal');
    try {
      await setDoc(doc(db, 'gallery', id), {
        title: sanitizeStr(title, 140),
        caption: sanitizeStr(caption || title, 500),
        category,
        imageUrl: sanitizeStr(imageUrl, 500),
        sourceType,
        featured: true,
        sortOrder: allGallery.length + 1,
        createdAt: serverTimestamp(),
      });
      await logAdminAction('create_gallery', 'gallery', id, `Added gallery item ${title}`);
      showToast('Gallery photo published.', 'success');
      setTitle('');
      setCaption('');
      setImageUrl('');
      await refreshAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `gallery/${id}`);
    }
  };

  const seedEditorial = async () => {
    const batch = writeBatch(db);
    for (const g of DEFAULT_GALLERY) {
      batch.set(doc(db, 'gallery', g.id), { ...g, createdAt: serverTimestamp() });
    }
    await batch.commit();
    showToast('Editorial concept gallery published.', 'success');
    await refreshAdminData();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-2xl font-bold text-[#581D32]">Gallery & Portfolio Management</h1>
        {allGallery.length === 0 && (
          <button type="button" onClick={seedEditorial} className="px-4 py-2 rounded-lg border border-[#581D32] text-xs font-semibold text-[#581D32] cursor-pointer">
            Publish Showcase Concepts
          </button>
        )}
      </div>

      <form onSubmit={addGalleryItem} className="bg-white border border-[#C9A35C]/30 rounded-xl p-5 space-y-4">
        <div className="grid sm:grid-cols-3 gap-4">
          <input type="text" required placeholder="Photo Title *" value={title} onChange={(e) => setTitle(e.target.value)} className="px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]">
            {GALLERY_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={sourceType} onChange={(e) => setSourceType(e.target.value as 'real_project' | 'editorial_concept' | 'uploaded_asset')} className="px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]">
            <option value="real_project">Real Client Project</option>
            <option value="uploaded_asset">Owner Uploaded Asset</option>
            <option value="editorial_concept">Editorial Concept</option>
          </select>
        </div>
        <div className="grid sm:grid-cols-12 gap-3 items-center">
          <input type="text" required placeholder="Image URL or Uploaded Asset Ref *" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="sm:col-span-8 px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
          <label className="sm:col-span-4 inline-flex items-center justify-center gap-2 py-2 px-3 rounded-lg border border-[#C9A35C] text-xs font-semibold cursor-pointer hover:bg-[#F4EBDD]">
            <Upload className="w-4 h-4 text-[#581D32]" />
            {uploading ? 'Optimizing...' : 'Upload Image File'}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleUpload} />
          </label>
        </div>
        <input type="text" placeholder="Caption / Description" value={caption} onChange={(e) => setCaption(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
        <button type="submit" className="px-5 py-2 rounded-lg bg-[#581D32] text-[#FFF9F0] text-xs font-semibold cursor-pointer">
          Publish to Gallery
        </button>
      </form>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {allGallery.map((g) => (
          <div key={g.id} className="bg-white border border-[#C9A35C]/30 rounded-xl overflow-hidden">
            <SmartImage src={g.imageUrl} alt={g.title} className="w-full h-40 object-cover" />
            <div className="p-4 flex items-start justify-between gap-2 text-xs">
              <div>
                <p className="font-semibold text-[#581D32]">{g.title}</p>
                <p className="text-[#292323]/70">{g.category} · {g.sourceType.replace(/_/g, ' ')}</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await deleteDoc(doc(db, 'gallery', g.id));
                  await refreshAdminData();
                }}
                className="p-1 text-[#581D32]"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ==========================================
// 10. TESTIMONIALS MODERATION
// ==========================================
export const AdminTestimonialsView: React.FC = () => {
  const { showToast, logAdminAction } = useApp();
  const { allTestimonials, refreshAdminData } = useAdmin();

  const updateStatus = async (t: TestimonialRecord, approved: boolean, status: 'approved' | 'rejected') => {
    try {
      await updateDoc(doc(db, 'testimonials', t.id), {
        approved,
        status,
        updatedAt: serverTimestamp(),
      });
      await logAdminAction('moderate_testimonial', 'testimonials', t.id, `${status} review by ${t.customerName}`);
      showToast(`Review marked ${status}.`, 'success');
      await refreshAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `testimonials/${t.id}`);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="font-serif text-2xl font-bold text-[#581D32]">Testimonials & Reviews Moderation</h1>
      {allTestimonials.length === 0 ? (
        <div className="bg-white border border-[#C9A35C]/30 rounded-xl p-8 text-xs text-[#292323]/75">
          No customer reviews submitted yet. Genuine reviews submitted on the public site appear here for moderation.
        </div>
      ) : (
        <div className="space-y-3">
          {allTestimonials.map((t) => (
            <div key={t.id} className="bg-white border border-[#C9A35C]/30 rounded-xl p-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm text-[#581D32]">{t.customerName}</span>
                  <span className="text-xs text-[#292323]/60">({t.serviceType || 'Service'})</span>
                  <span className="inline-flex items-center text-xs text-[#C9A35C]">
                    <Star className="w-3.5 h-3.5 fill-[#C9A35C] mr-0.5" />
                    {t.rating}
                  </span>
                </div>
                <span className="text-xs font-semibold uppercase text-[#581D32]">{t.status}</span>
              </div>
              <p className="text-sm text-[#292323]/85">“{t.review}”</p>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => updateStatus(t, true, 'approved')} className="px-3 py-1.5 rounded bg-[#1B6B3A] text-white text-xs font-semibold cursor-pointer">
                  Approve & Publish
                </button>
                <button type="button" onClick={() => updateStatus(t, false, 'rejected')} className="px-3 py-1.5 rounded border border-[#581D32] text-[#581D32] text-xs font-semibold cursor-pointer">
                  Reject / Hide
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteDoc(doc(db, 'testimonials', t.id));
                    await refreshAdminData();
                  }}
                  className="px-3 py-1.5 rounded text-xs text-[#581D32]"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ==========================================
// 11. SERVICES & EDUCATIONAL ACTIVATION
// ==========================================
export const AdminServicesView: React.FC = () => {
  const { showToast, logAdminAction } = useApp();
  const { allServices, refreshAdminData } = useAdmin();

  const [editing, setEditing] = useState<ServiceRecord | null>(null);

  const seedServices = async () => {
    const batch = writeBatch(db);
    for (const s of DEFAULT_SERVICES) {
      batch.set(doc(db, 'services', s.id), { ...s, updatedAt: serverTimestamp() });
    }
    await batch.commit();
    showToast('Default services saved to Firestore (Educational Services kept inactive by default).', 'success');
    await refreshAdminData();
  };

  const toggleActive = async (s: ServiceRecord) => {
    try {
      await setDoc(doc(db, 'services', s.id), {
        slug: s.slug,
        categoryGroup: s.categoryGroup,
        title: s.title,
        summary: s.summary,
        description: s.description,
        image: s.image || GENERATED_IMAGES.hero,
        packages: s.packages || [],
        customisationOptions: s.customisationOptions || [],
        active: !s.active,
        featured: s.featured,
        sortOrder: s.sortOrder,
        updatedAt: serverTimestamp(),
      });
      await logAdminAction('toggle_service', 'services', s.id, `${s.title} set active=${!s.active}`);
      showToast(`${s.title} is now ${!s.active ? 'Active' : 'Inactive'}.`, 'success');
      await refreshAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `services/${s.id}`);
    }
  };

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      await setDoc(doc(db, 'services', editing.id), {
        slug: editing.slug,
        categoryGroup: editing.categoryGroup,
        title: sanitizeStr(editing.title, 140),
        summary: sanitizeStr(editing.summary, 600),
        description: sanitizeStr(editing.description, 2500),
        image: sanitizeStr(editing.image || GENERATED_IMAGES.hero, 500),
        packages: editing.packages || [],
        customisationOptions: editing.customisationOptions || [],
        active: Boolean(editing.active),
        featured: Boolean(editing.featured),
        sortOrder: Number(editing.sortOrder) || 0,
        updatedAt: serverTimestamp(),
      });
      showToast('Service updated.', 'success');
      setEditing(null);
      await refreshAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `services/${editing.id}`);
    }
  };

  const displayList = allServices.length > 0 ? allServices : DEFAULT_SERVICES;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#581D32]">Services, Education & Ministry Controls</h1>
          <p className="text-xs text-[#292323]/75">
            Educational Services remain inactive publicly until you toggle them Active here.
          </p>
        </div>
        {allServices.length === 0 && (
          <button type="button" onClick={seedServices} className="px-4 py-2 rounded-lg bg-[#581D32] text-[#FFF9F0] text-xs font-semibold cursor-pointer">
            Publish Default Services to Firestore
          </button>
        )}
      </div>

      {editing && (
        <form onSubmit={saveEdit} className="bg-white border border-[#581D32]/40 rounded-xl p-5 space-y-3">
          <div className="flex justify-between">
            <h2 className="font-serif text-lg font-bold text-[#581D32]">Edit {editing.title}</h2>
            <button type="button" onClick={() => setEditing(null)}><X className="w-5 h-5" /></button>
          </div>
          <input type="text" required value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
          <textarea rows={2} required value={editing.summary} onChange={(e) => setEditing({ ...editing, summary: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
          <textarea rows={3} required value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
          <button type="submit" className="px-4 py-2 rounded-lg bg-[#581D32] text-[#FFF9F0] text-xs font-semibold cursor-pointer">
            Save Service
          </button>
        </form>
      )}

      <div className="space-y-3">
        {displayList.map((s) => (
          <div key={s.id} className="bg-white border border-[#C9A35C]/30 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="max-w-xl">
              <p className="text-[11px] font-semibold uppercase text-[#581D32]">{s.categoryGroup.replace('_', ' ')}</p>
              <h2 className="font-serif text-xl font-bold">{s.title}</h2>
              <p className="text-xs text-[#292323]/75">{s.summary}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleActive(s)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                  s.active ? 'bg-[#1B6B3A] text-white' : 'bg-[#F4EBDD] text-[#581D32] border border-[#581D32]'
                }`}
              >
                {s.active ? 'Active (Public)' : 'Inactive (Hidden / Pending)'}
              </button>
              <button
                type="button"
                onClick={() => setEditing(s)}
                className="px-3 py-2 rounded-lg border border-[#C9A35C] text-xs font-semibold cursor-pointer"
              >
                Edit Copy
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ==========================================
// 12. WEBSITE CONTENT & FAQS MANAGEMENT
// ==========================================
export const AdminWebsiteContentView: React.FC = () => {
  const { settings, showToast, refreshPublicData } = useApp();
  const { allFaqs, refreshAdminData } = useAdmin();

  const [form, setForm] = useState<WebsiteSettings>(settings);
  const [faqQ, setFaqQ] = useState('');
  const [faqA, setFaqA] = useState('');
  const [faqCat, setFaqCat] = useState('Ordering');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const saveContent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await setDoc(doc(db, 'websiteSettings', 'main'), buildWebsiteSettingsPayload(form));
      showToast('Website hero, announcement & about content updated.', 'success');
      await refreshPublicData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'websiteSettings/main');
    } finally {
      setSaving(false);
    }
  };

  const addFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = generateSafeId('faq');
    try {
      await setDoc(doc(db, 'FAQs', id), {
        question: sanitizeStr(faqQ, 300),
        answer: sanitizeStr(faqA, 2000),
        category: sanitizeStr(faqCat, 80),
        keywords: faqQ.toLowerCase().split(/\s+/).filter(Boolean).slice(0, 15),
        active: true,
        sortOrder: allFaqs.length + 1,
        updatedAt: serverTimestamp(),
      });
      showToast('FAQ published.', 'success');
      setFaqQ('');
      setFaqA('');
      await refreshAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `FAQs/${id}`);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <h1 className="font-serif text-2xl font-bold text-[#581D32]">Website Content & FAQ Manager</h1>

      <form onSubmit={saveContent} className="bg-white border border-[#C9A35C]/30 rounded-xl p-6 space-y-4">
        <h2 className="font-serif text-xl font-bold text-[#581D32]">Homepage Hero, Announcement & About Copy</h2>
        <div>
          <label className="block text-xs font-semibold mb-1">Hero Headline</label>
          <input type="text" required value={form.heroHeadline} onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Hero Description</label>
          <textarea rows={2} required value={form.heroDescription} onChange={(e) => setForm({ ...form, heroDescription: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Announcement Banner Text</label>
            <input type="text" value={form.announcementText} onChange={(e) => setForm({ ...form, announcementText: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-semibold pt-6 cursor-pointer">
            <input type="checkbox" checked={form.announcementActive} onChange={(e) => setForm({ ...form, announcementActive: e.target.checked })} className="accent-[#581D32]" />
            Show Announcement Banner
          </label>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">About Us Introduction</label>
          <textarea rows={2} value={form.aboutIntro} onChange={(e) => setForm({ ...form, aboutIntro: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Mission Statement</label>
            <textarea rows={2} value={form.mission} onChange={(e) => setForm({ ...form, mission: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Vision Statement</label>
            <textarea rows={2} value={form.vision} onChange={(e) => setForm({ ...form, vision: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
          </div>
        </div>
        <button type="submit" disabled={saving} className="px-6 py-2.5 rounded-lg bg-[#581D32] text-[#FFF9F0] text-xs font-semibold cursor-pointer">
          {saving ? 'Saving...' : 'Save Website Content'}
        </button>
      </form>

      <div className="bg-white border border-[#C9A35C]/30 rounded-xl p-6 space-y-4">
        <h2 className="font-serif text-xl font-bold text-[#581D32]">Manage FAQs</h2>
        <form onSubmit={addFaq} className="space-y-3">
          <div className="grid sm:grid-cols-3 gap-3">
            <input type="text" required placeholder="Question *" value={faqQ} onChange={(e) => setFaqQ(e.target.value)} className="sm:col-span-2 px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
            <input type="text" required placeholder="Category" value={faqCat} onChange={(e) => setFaqCat(e.target.value)} className="px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
          </div>
          <textarea rows={2} required placeholder="Answer *" value={faqA} onChange={(e) => setFaqA(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
          <button type="submit" className="px-4 py-2 rounded-lg bg-[#581D32] text-[#FFF9F0] text-xs font-semibold cursor-pointer">
            Add FAQ
          </button>
        </form>
        <div className="divide-y divide-[#C9A35C]/20">
          {allFaqs.map((f) => (
            <div key={f.id} className="py-3 flex justify-between gap-3 text-xs">
              <div>
                <p className="font-semibold text-[#581D32]">{f.question}</p>
                <p className="text-[#292323]/75">{f.answer}</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await deleteDoc(doc(db, 'FAQs', f.id));
                  await refreshAdminData();
                }}
                className="p-1 text-[#581D32]"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 13. AI ASSISTANT KNOWLEDGE BASE
// ==========================================
export const AdminAiKnowledgeView: React.FC = () => {
  const { showToast, logAdminAction } = useApp();
  const { allKnowledge, enquiries, refreshAdminData } = useAdmin();

  const [title, setTitle] = useState('');
  const [entryType, setEntryType] = useState<AssistantKnowledgeRecord['entryType']>('intent_rule');
  const [keywordsStr, setKeywordsStr] = useState('');
  const [response, setResponse] = useState('');
  const [targetRoute, setTargetRoute] = useState('/shop');

  const saveRule = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = generateSafeId('ak');
    try {
      await setDoc(doc(db, 'assistantKnowledge', id), {
        entryType,
        title: sanitizeStr(title, 160),
        keywords: keywordsStr.split(',').map((k) => k.trim()).filter(Boolean).slice(0, 30),
        response: sanitizeStr(response, 2500),
        targetRoute: sanitizeStr(targetRoute, 120),
        resolved: true,
        active: true,
        updatedAt: serverTimestamp(),
      });
      await logAdminAction('create_ai_knowledge', 'assistantKnowledge', id, `Added AI rule ${title}`);
      showToast('AI knowledge rule published.', 'success');
      setTitle('');
      setKeywordsStr('');
      setResponse('');
      await refreshAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `assistantKnowledge/${id}`);
    }
  };

  const aiEscalated = enquiries.filter((e) => e.source === 'ai_assistant');

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="font-serif text-2xl font-bold text-[#581D32]">AI Assistant Knowledge Base</h1>
        <p className="text-xs text-[#292323]/75">
          Train the local-first AI assistant with custom keyword triggers, business responses, and direct page shortcuts.
        </p>
      </div>

      <form onSubmit={saveRule} className="bg-white border border-[#C9A35C]/30 rounded-xl p-6 space-y-4">
        <div className="grid sm:grid-cols-3 gap-3">
          <input type="text" required placeholder="Rule Title *" value={title} onChange={(e) => setTitle(e.target.value)} className="px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
          <select value={entryType} onChange={(e) => setEntryType(e.target.value as AssistantKnowledgeRecord['entryType'])} className="px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]">
            <option value="intent_rule">Intent Rule</option>
            <option value="greeting">Greeting</option>
            <option value="service_guide">Service Guide</option>
            <option value="policy_summary">Policy Summary</option>
          </select>
          <input type="text" placeholder="Route (e.g. /booking)" value={targetRoute} onChange={(e) => setTargetRoute(e.target.value)} className="px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
        </div>
        <input type="text" placeholder="Trigger Keywords (comma-separated: cake price, icing, fondant)" value={keywordsStr} onChange={(e) => setKeywordsStr(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
        <textarea rows={3} required placeholder="Assistant Response *" value={response} onChange={(e) => setResponse(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
        <button type="submit" className="px-5 py-2 rounded-lg bg-[#581D32] text-[#FFF9F0] text-xs font-semibold cursor-pointer">
          Save AI Rule
        </button>
      </form>

      <div className="bg-white border border-[#C9A35C]/30 rounded-xl p-5 space-y-3">
        <h2 className="font-serif text-lg font-bold text-[#581D32]">Active Rules ({allKnowledge.length})</h2>
        <div className="divide-y divide-[#C9A35C]/20">
          {allKnowledge.map((k) => (
            <div key={k.id} className="py-3 flex justify-between gap-3 text-xs">
              <div>
                <p className="font-semibold text-[#581D32]">{k.title} ({k.entryType})</p>
                <p className="text-[#292323]/75">{k.response}</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await deleteDoc(doc(db, 'assistantKnowledge', k.id));
                  await refreshAdminData();
                }}
                className="p-1 text-[#581D32]"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {aiEscalated.length > 0 && (
        <div className="bg-white border border-[#C9A35C]/30 rounded-xl p-5 space-y-3">
          <h2 className="font-serif text-lg font-bold text-[#581D32]">Escalated Questions from AI Chat</h2>
          {aiEscalated.map((e) => (
            <div key={e.id} className="p-3 rounded-lg bg-[#FFF9F0] text-xs space-y-1">
              <p className="font-semibold text-[#581D32]">{e.subject} — {e.name} ({e.phone})</p>
              <p>{e.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ==========================================
// 14. ENQUIRIES & CONTACT SUBMISSIONS
// ==========================================
export const AdminEnquiriesView: React.FC = () => {
  const { settings, showToast } = useApp();
  const { enquiries, refreshAdminData } = useAdmin();

  const updateEnquiry = async (eq: EnquiryRecord, status: EnquiryRecord['status'], note: string) => {
    try {
      await updateDoc(doc(db, 'enquiries', eq.id), {
        status,
        adminReplyNote: sanitizeStr(note, 1000),
        updatedAt: serverTimestamp(),
      });
      showToast('Enquiry updated.', 'success');
      await refreshAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `enquiries/${eq.id}`);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-2xl font-bold text-[#581D32]">Customer Enquiries</h1>
      <div className="space-y-3">
        {enquiries.map((e) => (
          <div key={e.id} className="bg-white border border-[#C9A35C]/30 rounded-xl p-5 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-semibold text-sm text-[#581D32]">{e.subject}</span>
                <p className="text-[#292323]/70">
                  {e.name} · {e.phone} · Source: {e.source} · {formatTimestamp(e.createdAt)}
                </p>
              </div>
              <span className="px-2.5 py-1 rounded bg-[#F4EBDD] font-semibold text-[#581D32]">
                {e.status}
              </span>
            </div>
            <p className="text-sm text-[#292323]/85 whitespace-pre-line">{e.message}</p>
            <div className="flex flex-wrap gap-2">
              {(['New', 'In Progress', 'Resolved'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => updateEnquiry(e, st, e.adminReplyNote || '')}
                  className={`px-3 py-1.5 rounded border text-xs font-semibold cursor-pointer ${
                    e.status === st ? 'bg-[#581D32] text-white border-[#581D32]' : 'border-[#C9A35C]'
                  }`}
                >
                  Mark {st}
                </button>
              ))}
              <a
                href={`https://wa.me/${e.phone.replace(/[^0-9]/g, '') || settings.whatsapp}?text=${encodeURIComponent(
                  `Hello ${e.name}, thank you for contacting MISS DAILY KAY regarding "${e.subject}".`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded bg-[#1B6B3A] text-white font-semibold inline-flex items-center gap-1"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Reply via WhatsApp
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ==========================================
// 15. BUSINESS SETTINGS & POLICIES
// ==========================================
export const AdminSettingsView: React.FC = () => {
  const { settings, policies, showToast, refreshPublicData, logAdminAction } = useApp();

  const [form, setForm] = useState<WebsiteSettings>(settings);
  const [policyList, setPolicyList] = useState<BusinessPolicy[]>(policies.length ? policies : DEFAULT_POLICIES);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  useEffect(() => {
    if (policies.length > 0) setPolicyList(policies);
  }, [policies]);

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await setDoc(doc(db, 'websiteSettings', 'main'), buildWebsiteSettingsPayload(form));
      await logAdminAction('update_settings', 'websiteSettings', 'main', 'Updated business profile & settings');
      showToast('Business settings saved!', 'success');
      await refreshPublicData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'websiteSettings/main');
    } finally {
      setSaving(false);
    }
  };

  const savePolicies = async () => {
    setSaving(true);
    try {
      const batch = writeBatch(db);
      for (const p of policyList) {
        batch.set(doc(db, 'businessPolicies', p.policyKey), {
          policyKey: p.policyKey,
          title: sanitizeStr(p.title, 140),
          content: sanitizeStr(p.content, 8000),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      showToast('All 6 business policies saved.', 'success');
      await refreshPublicData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'businessPolicies');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <h1 className="font-serif text-2xl font-bold text-[#581D32]">Business Settings & Legal Policies</h1>

      <form onSubmit={saveSettings} className="bg-white border border-[#C9A35C]/30 rounded-xl p-6 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Business Name</label>
            <input type="text" required value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Slogan / Tagline</label>
            <input type="text" required value={form.slogan} onChange={(e) => setForm({ ...form, slogan: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Official Phone Number</label>
            <input type="text" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">WhatsApp International Digits (e.g. 2348156751979)</label>
            <input type="text" required value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Business Email (Optional)</label>
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Standard Delivery Fee (NGN ₦)</label>
            <input type="number" min={0} value={form.deliveryFee} onChange={(e) => setForm({ ...form, deliveryFee: Number(e.target.value) })} className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Business Address</label>
            <input type="text" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Opening Hours</label>
            <input type="text" value={form.openingHours} onChange={(e) => setForm({ ...form, openingHours: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Bank Transfer & Payment Instructions (Shown at Checkout)</label>
          <textarea rows={3} value={form.paymentInstructions} onChange={(e) => setForm({ ...form, paymentInstructions: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <input type="url" placeholder="Instagram URL" value={form.socialInstagram} onChange={(e) => setForm({ ...form, socialInstagram: e.target.value })} className="px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
          <input type="url" placeholder="Facebook URL" value={form.socialFacebook} onChange={(e) => setForm({ ...form, socialFacebook: e.target.value })} className="px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
          <input type="url" placeholder="TikTok URL" value={form.socialTikTok} onChange={(e) => setForm({ ...form, socialTikTok: e.target.value })} className="px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
          <input type="url" placeholder="YouTube URL" value={form.socialYouTube} onChange={(e) => setForm({ ...form, socialYouTube: e.target.value })} className="px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
        </div>

        <button type="submit" disabled={saving} className="px-6 py-2.5 rounded-lg bg-[#581D32] text-[#FFF9F0] text-xs font-semibold cursor-pointer">
          {saving ? 'Saving...' : 'Save Business Settings'}
        </button>
      </form>

      <div className="bg-white border border-[#C9A35C]/30 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-bold text-[#581D32]">Editable Business Policies</h2>
          <button type="button" onClick={savePolicies} disabled={saving} className="px-4 py-2 rounded-lg bg-[#581D32] text-[#FFF9F0] text-xs font-semibold cursor-pointer">
            Save All Policies
          </button>
        </div>
        {policyList.map((p, idx) => (
          <div key={p.policyKey} className="space-y-1.5 pb-3 border-b border-[#C9A35C]/20">
            <label className="block text-xs font-bold text-[#581D32]">{p.title}</label>
            <textarea
              rows={3}
              value={p.content}
              onChange={(e) =>
                setPolicyList((prev) => prev.map((it, i) => (i === idx ? { ...it, content: e.target.value } : it)))
              }
              className="w-full px-3 py-2 text-xs border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
            />
          </div>
        ))}
      </div>
    </div>
  );
};
