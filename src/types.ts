export const FIELD_LIMITS = {
  id: 128,
  name: 120,
  productName: 140,
  description: 2000,
  longContent: 8000,
  shortText: 80,
  phone: 30,
  email: 160,
  address: 300,
  url: 500,
  notes: 1000,
} as const;

export const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Processing',
  'Ready for Collection',
  'Out for Delivery',
  'Completed',
  'Cancelled',
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_STATUSES = ['Unpaid', 'Part Paid', 'Paid', 'Refunded'] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const BOOKING_STATUSES = [
  'Pending',
  'Info Requested',
  'Quoted',
  'Confirmed',
  'Completed',
  'Rejected',
  'Cancelled',
] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const EVENT_CATEGORIES = [
  'Wedding Decoration',
  'Birthday Decoration',
  'Anniversary Decoration',
  'Church Programme Decoration',
  'Conference Decoration',
  'Corporate Event Decoration',
  'Naming Ceremony Decoration',
  'Graduation Celebration Decoration',
  'Other Celebrations',
] as const;

export const PRODUCT_CATEGORIES = [
  'Cakes',
  'Small Chops',
  'Meat Pies',
  'Puff Puff',
  'Egg Rolls',
  'Bridal Fans',
  'Custard',
  'Other',
] as const;

export const GALLERY_CATEGORIES = [
  'Event Decorations',
  'Wedding Decorations',
  'Birthday Decorations',
  'Cakes',
  'Small Chops',
  'Meat Pies',
  'Puff Puff',
  'Egg Rolls',
  'Bridal Fans',
  'Custard',
] as const;

export type AdminRole = 'super_admin' | 'manager' | 'staff';

export interface Administrator {
  id: string;
  uid: string;
  email: string;
  displayName: string;
  role: AdminRole;
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CustomerRecord {
  id: string;
  fullName: string;
  phone: string;
  whatsapp?: string;
  email?: string;
  address?: string;
  notes?: string;
  totalOrders: number;
  totalSpent: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CategoryRecord {
  id: string;
  name: string;
  slug: string;
  description?: string;
  sortOrder: number;
  active: boolean;
  updatedAt?: unknown;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  mainImage: string;
  additionalImages?: string[];
  price: number;
  discountPrice?: number;
  variations?: string[];
  sizes?: string[];
  stockQuantity: number;
  stockStatus: 'in_stock' | 'low_stock' | 'out_of_stock' | 'made_to_order';
  preparationTime?: string;
  minOrderQty: number;
  maxOrderQty?: number;
  allowCustomisation: boolean;
  featured: boolean;
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CartItem {
  cartKey: string;
  productId: string;
  productName: string;
  image: string;
  unitPrice: number;
  discountPrice?: number;
  quantity: number;
  minOrderQty: number;
  maxOrderQty?: number;
  variation?: string;
  size?: string;
  instructions?: string;
}

export interface OrderRecord {
  id: string;
  orderRef: string;
  customerUid?: string;
  customerName: string;
  phone: string;
  whatsapp: string;
  email?: string;
  fulfilmentType: 'delivery' | 'pickup';
  deliveryAddress?: string;
  preferredDate: string;
  preferredTime: string;
  instructions?: string;
  subtotal: number;
  discountTotal: number;
  deliveryFee: number;
  totalAmount: number;
  amountPaid: number;
  balanceDue: number;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  adminNotes?: string;
  itemCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
  items?: OrderItemRecord[];
}

export interface OrderItemRecord {
  id: string;
  orderId: string;
  orderRef: string;
  productId: string;
  productName: string;
  variation?: string;
  size?: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  instructions?: string;
  createdAt?: unknown;
}

export interface BookingRecord {
  id: string;
  bookingRef: string;
  customerUid?: string;
  customerName: string;
  phone: string;
  email?: string;
  eventCategory: string;
  eventDate: string;
  eventLocation: string;
  venue?: string;
  guestCount: number;
  decorationStyle?: string;
  preferredColours?: string;
  budgetRange?: string;
  description: string;
  referenceImages?: string[];
  status: BookingStatus;
  quotedTotal?: number;
  depositPaid: number;
  balanceDue: number;
  adminNotes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BookedDateRecord {
  id: string;
  eventDate: string;
  bookingId: string;
  eventCategory: string;
  updatedAt?: unknown;
}

export interface QuotationLineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface QuotationRecord {
  id: string;
  quoteRef: string;
  bookingId?: string;
  customerName: string;
  phone: string;
  email?: string;
  eventTitle: string;
  eventDate?: string;
  items: QuotationLineItem[];
  labourCharge: number;
  transportCharge: number;
  additionalCosts: number;
  discount: number;
  grandTotal: number;
  validityDate: string;
  terms?: string;
  status: 'Draft' | 'Sent' | 'Accepted' | 'Expired' | 'Declined';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PaymentRecord {
  id: string;
  receiptRef: string;
  targetType: 'order' | 'booking';
  targetId: string;
  targetRef: string;
  customerName: string;
  amount: number;
  method: 'Cash' | 'Bank Transfer' | 'POS' | 'Other';
  paymentKind: 'Deposit' | 'Part Payment' | 'Balance' | 'Full Payment';
  verifiedByAdmin: boolean;
  referenceNote?: string;
  recordedByUid: string;
  createdAt?: unknown;
}

export interface ServicePackage {
  name: string;
  summary: string;
  priceLabel: string;
}

export interface ServiceRecord {
  id: string;
  slug: string;
  categoryGroup:
    | 'event_decoration'
    | 'cake_baking'
    | 'small_chops'
    | 'bridal_fans'
    | 'custard'
    | 'education'
    | 'ministry';
  title: string;
  summary: string;
  description: string;
  image?: string;
  packages?: ServicePackage[];
  customisationOptions?: string[];
  active: boolean;
  featured: boolean;
  sortOrder: number;
  updatedAt?: unknown;
}

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  category: string;
  imageUrl: string;
  sourceType: 'real_project' | 'editorial_concept' | 'uploaded_asset';
  featured: boolean;
  sortOrder: number;
  createdAt?: unknown;
}

export interface TestimonialRecord {
  id: string;
  customerName: string;
  serviceType?: string;
  rating: number;
  review: string;
  photoUrl?: string;
  approved: boolean;
  status: 'pending' | 'approved' | 'rejected';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface EnquiryRecord {
  id: string;
  name: string;
  phone: string;
  email?: string;
  subject: string;
  message: string;
  source: 'contact_form' | 'ai_assistant' | 'service_page' | 'ministry' | 'education';
  status: 'New' | 'In Progress' | 'Resolved';
  adminReplyNote?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface NotificationRecord {
  id: string;
  title: string;
  message: string;
  kind: 'order' | 'booking' | 'enquiry' | 'low_stock' | 'testimonial' | 'system';
  targetId?: string;
  read: boolean;
  createdAt?: unknown;
}

export interface FAQRecord {
  id: string;
  question: string;
  answer: string;
  category: string;
  keywords?: string[];
  active: boolean;
  sortOrder: number;
  updatedAt?: unknown;
}

export interface AssistantKnowledgeRecord {
  id: string;
  entryType: 'greeting' | 'intent_rule' | 'service_guide' | 'policy_summary' | 'unanswered_question';
  title: string;
  keywords?: string[];
  response: string;
  targetRoute?: string;
  resolved?: boolean;
  active: boolean;
  updatedAt?: unknown;
}

export interface WebsiteSettings {
  businessName: string;
  slogan: string;
  heroHeadline: string;
  heroDescription: string;
  heroImage: string;
  announcementText: string;
  announcementActive: boolean;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  openingHours: string;
  deliveryFee: number;
  paymentInstructions: string;
  aboutIntro: string;
  aboutBackground: string;
  mission: string;
  vision: string;
  coreValues: string[];
  socialInstagram: string;
  socialFacebook: string;
  socialTikTok: string;
  socialYouTube: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  activeLogoVariant: string;
  updatedAt?: unknown;
}

export interface BusinessPolicy {
  id: string;
  policyKey: 'privacy' | 'terms' | 'booking' | 'cancellation' | 'delivery' | 'refund';
  title: string;
  content: string;
  updatedAt?: unknown;
}

export interface AuditLogRecord {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  targetCollection: string;
  targetId: string;
  summary: string;
  createdAt?: unknown;
}

export function sanitizeStr(val: string, maxLen: number): string {
  return val.replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, maxLen);
}

export function isSafeHttpOrLocalUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return true;
  if (trimmed.startsWith('mdk-media:')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function resolveAssetUrl(url: string): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('mdk-media:')
  ) {
    return trimmed;
  }
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  if (normalizedBase !== '/' && trimmed.startsWith(normalizedBase)) {
    return trimmed;
  }
  return `${normalizedBase}${trimmed.replace(/^\/+/, '')}`;
}

export function formatNaira(amount: number): string {
  if (!Number.isFinite(amount)) return '₦0';
  return `₦${amount.toLocaleString('en-NG', { maximumFractionDigits: 0 })}`;
}

export function formatTimestamp(ts: unknown): string {
  if (!ts) return 'Just now';
  if (typeof ts === 'object' && ts !== null && 'toDate' in ts && typeof (ts as { toDate: () => Date }).toDate === 'function') {
    return (ts as { toDate: () => Date }).toDate().toLocaleString('en-NG', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  }
  if (typeof ts === 'string') {
    const d = new Date(ts);
    return Number.isNaN(d.getTime()) ? ts : d.toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' });
  }
  return 'Recorded';
}
