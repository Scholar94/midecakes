import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore';
import { db } from '../../firebase';
import { useApp } from '../../context/AppContext';
import type {
  Administrator,
  AssistantKnowledgeRecord,
  AuditLogRecord,
  BookingRecord,
  CategoryRecord,
  CustomerRecord,
  EnquiryRecord,
  FAQRecord,
  GalleryItem,
  NotificationRecord,
  OrderItemRecord,
  OrderRecord,
  PaymentRecord,
  Product,
  QuotationRecord,
  ServiceRecord,
  TestimonialRecord,
} from '../../types';

interface AdminContextValue {
  loadingAdmin: boolean;
  orders: OrderRecord[];
  orderItems: OrderItemRecord[];
  bookings: BookingRecord[];
  quotations: QuotationRecord[];
  payments: PaymentRecord[];
  customers: CustomerRecord[];
  allProducts: Product[];
  allCategories: CategoryRecord[];
  allServices: ServiceRecord[];
  allGallery: GalleryItem[];
  allTestimonials: TestimonialRecord[];
  allFaqs: FAQRecord[];
  allKnowledge: AssistantKnowledgeRecord[];
  enquiries: EnquiryRecord[];
  notifications: NotificationRecord[];
  administrators: Administrator[];
  auditLogs: AuditLogRecord[];
  refreshAdminData: () => Promise<void>;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export const AdminProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { authReady, isAdmin, refreshPublicData } = useApp();
  const [loadingAdmin, setLoadingAdmin] = useState(false);

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [orderItems, setOrderItems] = useState<OrderItemRecord[]>([]);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [quotations, setQuotations] = useState<QuotationRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [allCategories, setAllCategories] = useState<CategoryRecord[]>([]);
  const [allServices, setAllServices] = useState<ServiceRecord[]>([]);
  const [allGallery, setAllGallery] = useState<GalleryItem[]>([]);
  const [allTestimonials, setAllTestimonials] = useState<TestimonialRecord[]>([]);
  const [allFaqs, setAllFaqs] = useState<FAQRecord[]>([]);
  const [allKnowledge, setAllKnowledge] = useState<AssistantKnowledgeRecord[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [administrators, setAdministrators] = useState<Administrator[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);

  const refreshAdminData = useCallback(async () => {
    if (!authReady || !isAdmin) return;
    setLoadingAdmin(true);
    try {
      const [
        ordSnap,
        oiSnap,
        bkgSnap,
        qteSnap,
        paySnap,
        custSnap,
        prodSnap,
        catSnap,
        srvSnap,
        galSnap,
        testSnap,
        faqSnap,
        akSnap,
        enqSnap,
        notifSnap,
        admSnap,
        logSnap,
      ] = await Promise.all([
        getDocs(query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(200))).catch(() => null),
        getDocs(query(collection(db, 'orderItems'), limit(300))).catch(() => null),
        getDocs(query(collection(db, 'bookings'), orderBy('createdAt', 'desc'), limit(200))).catch(() => null),
        getDocs(query(collection(db, 'quotations'), orderBy('createdAt', 'desc'), limit(150))).catch(() => null),
        getDocs(query(collection(db, 'payments'), orderBy('createdAt', 'desc'), limit(200))).catch(() => null),
        getDocs(query(collection(db, 'customers'), limit(200))).catch(() => null),
        getDocs(query(collection(db, 'products'), limit(200))).catch(() => null),
        getDocs(query(collection(db, 'categories'), limit(50))).catch(() => null),
        getDocs(query(collection(db, 'services'), limit(30))).catch(() => null),
        getDocs(query(collection(db, 'gallery'), limit(120))).catch(() => null),
        getDocs(query(collection(db, 'testimonials'), orderBy('createdAt', 'desc'), limit(120))).catch(() => null),
        getDocs(query(collection(db, 'FAQs'), limit(80))).catch(() => null),
        getDocs(query(collection(db, 'assistantKnowledge'), limit(80))).catch(() => null),
        getDocs(query(collection(db, 'enquiries'), orderBy('createdAt', 'desc'), limit(150))).catch(() => null),
        getDocs(query(collection(db, 'notifications'), orderBy('createdAt', 'desc'), limit(100))).catch(() => null),
        getDocs(query(collection(db, 'administrators'), limit(50))).catch(() => null),
        getDocs(query(collection(db, 'auditLogs'), orderBy('createdAt', 'desc'), limit(150))).catch(() => null),
      ]);

      const mapDocs = <T,>(snap: Awaited<ReturnType<typeof getDocs>> | null): (T & { id: string })[] =>
        snap ? snap.docs.map((d) => ({ id: d.id, ...(d.data() as T) })) : [];

      setOrders(mapDocs<Omit<OrderRecord, 'id'>>(ordSnap));
      setOrderItems(mapDocs<Omit<OrderItemRecord, 'id'>>(oiSnap));
      setBookings(mapDocs<Omit<BookingRecord, 'id'>>(bkgSnap));
      setQuotations(mapDocs<Omit<QuotationRecord, 'id'>>(qteSnap));
      setPayments(mapDocs<Omit<PaymentRecord, 'id'>>(paySnap));
      setCustomers(mapDocs<Omit<CustomerRecord, 'id'>>(custSnap));
      setAllProducts(mapDocs<Omit<Product, 'id'>>(prodSnap));
      setAllCategories(mapDocs<Omit<CategoryRecord, 'id'>>(catSnap).sort((a, b) => a.sortOrder - b.sortOrder));
      setAllServices(mapDocs<Omit<ServiceRecord, 'id'>>(srvSnap).sort((a, b) => a.sortOrder - b.sortOrder));
      setAllGallery(mapDocs<Omit<GalleryItem, 'id'>>(galSnap).sort((a, b) => a.sortOrder - b.sortOrder));
      setAllTestimonials(mapDocs<Omit<TestimonialRecord, 'id'>>(testSnap));
      setAllFaqs(mapDocs<Omit<FAQRecord, 'id'>>(faqSnap).sort((a, b) => a.sortOrder - b.sortOrder));
      setAllKnowledge(mapDocs<Omit<AssistantKnowledgeRecord, 'id'>>(akSnap));
      setEnquiries(mapDocs<Omit<EnquiryRecord, 'id'>>(enqSnap));
      setNotifications(mapDocs<Omit<NotificationRecord, 'id'>>(notifSnap));
      setAdministrators(mapDocs<Omit<Administrator, 'id'>>(admSnap));
      setAuditLogs(mapDocs<Omit<AuditLogRecord, 'id'>>(logSnap));
    } finally {
      setLoadingAdmin(false);
    }
  }, [authReady, isAdmin]);

  useEffect(() => {
    if (authReady && isAdmin) {
      refreshAdminData();
    }
  }, [authReady, isAdmin, refreshAdminData]);

  const combinedRefresh = useCallback(async () => {
    await Promise.all([refreshAdminData(), refreshPublicData()]);
  }, [refreshAdminData, refreshPublicData]);

  return (
    <AdminContext.Provider
      value={{
        loadingAdmin,
        orders,
        orderItems,
        bookings,
        quotations,
        payments,
        customers,
        allProducts,
        allCategories,
        allServices,
        allGallery,
        allTestimonials,
        allFaqs,
        allKnowledge,
        enquiries,
        notifications,
        administrators,
        auditLogs,
        refreshAdminData: combinedRefresh,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used inside AdminProvider');
  return ctx;
}
