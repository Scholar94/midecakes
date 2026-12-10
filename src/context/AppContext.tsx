import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  OperationType,
  handleFirestoreError,
  signInWithGoogle,
  signOutUser,
  testConnection,
} from '../firebase';
import {
  DEFAULT_ASSISTANT_KNOWLEDGE,
  DEFAULT_CATEGORIES,
  DEFAULT_FAQS,
  DEFAULT_GALLERY,
  DEFAULT_POLICIES,
  DEFAULT_SERVICES,
  DEFAULT_SETTINGS,
  STARTER_PRODUCTS,
} from '../data/defaults';
import type {
  AdminRole,
  AssistantKnowledgeRecord,
  BookedDateRecord,
  BusinessPolicy,
  CartItem,
  CategoryRecord,
  FAQRecord,
  GalleryItem,
  OrderRecord,
  Product,
  ServiceRecord,
  TestimonialRecord,
  WebsiteSettings,
} from '../types';

const APP_BASE_PATH = '/midecakes';

function getAppPath(): string {
  const pathname = window.location.pathname || '/';
  if (pathname === APP_BASE_PATH || pathname === `${APP_BASE_PATH}/`) {
    return '/';
  }
  if (pathname.startsWith(`${APP_BASE_PATH}/`)) {
    return pathname.slice(APP_BASE_PATH.length) || '/';
  }
  return pathname;
}

function getHostedPath(appPath: string): string {
  const clean = appPath.startsWith('/') ? appPath : `/${appPath}`;
  return `${APP_BASE_PATH}${clean === '/' ? '/' : clean}`;
}

const OWNER_BOOTSTRAP_EMAILS = [
  'awopejumichaelo@gmail.com',
  'akingbadeabosede@gmail.com',
];

interface ToastMessage {
  id: number;
  text: string;
  type: 'success' | 'error' | 'info';
}

interface AppContextValue {
  currentPath: string;
  navigate: (path: string) => void;
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  adminRole: AdminRole | null;
  signIn: () => Promise<void>;
  logout: () => Promise<void>;
  loadingPublic: boolean;
  settings: WebsiteSettings;
  products: Product[];
  productsFromDb: boolean;
  categories: CategoryRecord[];
  services: ServiceRecord[];
  gallery: GalleryItem[];
  testimonials: TestimonialRecord[];
  faqs: FAQRecord[];
  assistantKnowledge: AssistantKnowledgeRecord[];
  policies: BusinessPolicy[];
  bookedDates: BookedDateRecord[];
  refreshPublicData: () => Promise<void>;
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, 'cartKey'>) => void;
  removeFromCart: (cartKey: string) => void;
  updateCartQty: (cartKey: string, qty: number) => void;
  updateCartInstructions: (cartKey: string, instructions: string) => void;
  clearCart: () => void;
  recentOrders: OrderRecord[];
  saveRecentOrder: (order: OrderRecord) => void;
  logAdminAction: (
    action: string,
    targetCollection: string,
    targetId: string,
    summary: string
  ) => Promise<void>;
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;
  isChatOpen: boolean;
  setIsChatOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPath, setCurrentPath] = useState<string>(() => getAppPath());
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminRole, setAdminRole] = useState<AdminRole | null>(null);

  const [loadingPublic, setLoadingPublic] = useState(true);
  const [settings, setSettings] = useState<WebsiteSettings>(DEFAULT_SETTINGS);
  const [products, setProducts] = useState<Product[]>(
    STARTER_PRODUCTS.map((p) => ({ ...p }))
  );
  const [productsFromDb, setProductsFromDb] = useState(false);
  const [categories, setCategories] = useState<CategoryRecord[]>(DEFAULT_CATEGORIES);
  const [services, setServices] = useState<ServiceRecord[]>(DEFAULT_SERVICES);
  const [gallery, setGallery] = useState<GalleryItem[]>(
    DEFAULT_GALLERY.map((g) => ({ ...g }))
  );
  const [testimonials, setTestimonials] = useState<TestimonialRecord[]>([]);
  const [faqs, setFaqs] = useState<FAQRecord[]>(DEFAULT_FAQS);
  const [assistantKnowledge, setAssistantKnowledge] = useState<AssistantKnowledgeRecord[]>(
    DEFAULT_ASSISTANT_KNOWLEDGE
  );
  const [policies, setPolicies] = useState<BusinessPolicy[]>(DEFAULT_POLICIES);
  const [bookedDates, setBookedDates] = useState<BookedDateRecord[]>([]);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('mdk_cart_v1');
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [recentOrders, setRecentOrders] = useState<OrderRecord[]>(() => {
    try {
      const saved = localStorage.getItem('mdk_recent_orders_v1');
      return saved ? (JSON.parse(saved) as OrderRecord[]) : [];
    } catch {
      return [];
    }
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isChatOpen, setIsChatOpen] = useState(false);

  const showToast = useCallback(
    (text: string, type: 'success' | 'error' | 'info' = 'info') => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev, { id, text, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const navigate = useCallback((path: string) => {
    const clean = path.startsWith('/') ? path : `/${path}`;
    window.history.pushState({}, '', getHostedPath(clean));
    setCurrentPath(clean);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const handlePop = () => {
      setCurrentPath(getAppPath());
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('mdk_cart_v1', JSON.stringify(cart));
    } catch {
      // ignore quota errors
    }
  }, [cart]);

  const saveRecentOrder = useCallback((order: OrderRecord) => {
    setRecentOrders((prev) => {
      const next = [order, ...prev.filter((o) => o.orderRef !== order.orderRef)].slice(0, 15);
      try {
        localStorage.setItem('mdk_recent_orders_v1', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  // Auth Readiness Gate
  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser && firebaseUser.emailVerified) {
        if (OWNER_BOOTSTRAP_EMAILS.includes((firebaseUser.email || '').toLowerCase())) {
          setIsAdmin(true);
          setAdminRole('super_admin');
        } else {
          try {
            const adminSnap = await getDoc(doc(db, 'administrators', firebaseUser.uid));
            if (adminSnap.exists() && adminSnap.data().active === true) {
              setIsAdmin(true);
              setAdminRole((adminSnap.data().role as AdminRole) || 'staff');
            } else {
              setIsAdmin(false);
              setAdminRole(null);
            }
          } catch {
            setIsAdmin(false);
            setAdminRole(null);
          }
        }
      } else {
        setIsAdmin(false);
        setAdminRole(null);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const refreshPublicData = useCallback(async () => {
    setLoadingPublic(true);
    try {
      const [
        settingsSnap,
        productsSnap,
        categoriesSnap,
        servicesSnap,
        gallerySnap,
        testimonialsSnap,
        faqsSnap,
        knowledgeSnap,
        policiesSnap,
        bookedDatesSnap,
      ] = await Promise.all([
        getDoc(doc(db, 'websiteSettings', 'main')).catch(() => null),
        getDocs(query(collection(db, 'products'), where('active', '==', true), limit(100))).catch(() => null),
        getDocs(query(collection(db, 'categories'), where('active', '==', true), limit(50))).catch(() => null),
        getDocs(query(collection(db, 'services'), limit(30))).catch(() => null),
        getDocs(query(collection(db, 'gallery'), limit(80))).catch(() => null),
        getDocs(query(collection(db, 'testimonials'), where('approved', '==', true), limit(50))).catch(() => null),
        getDocs(query(collection(db, 'FAQs'), where('active', '==', true), limit(50))).catch(() => null),
        getDocs(query(collection(db, 'assistantKnowledge'), where('active', '==', true), limit(50))).catch(() => null),
        getDocs(query(collection(db, 'businessPolicies'), limit(20))).catch(() => null),
        getDocs(query(collection(db, 'bookedDates'), limit(100))).catch(() => null),
      ]);

      if (settingsSnap && settingsSnap.exists()) {
        setSettings({ ...DEFAULT_SETTINGS, ...(settingsSnap.data() as Partial<WebsiteSettings>) });
      }
      if (productsSnap && !productsSnap.empty) {
        setProducts(productsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) })));
        setProductsFromDb(true);
      } else {
        setProducts(STARTER_PRODUCTS.map((p) => ({ ...p })));
        setProductsFromDb(false);
      }
      if (categoriesSnap && !categoriesSnap.empty) {
        const list = categoriesSnap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<CategoryRecord, 'id'>) }))
          .sort((a, b) => a.sortOrder - b.sortOrder);
        setCategories(list);
      }
      if (servicesSnap && !servicesSnap.empty) {
        const list = servicesSnap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceRecord, 'id'>) }))
          .sort((a, b) => a.sortOrder - b.sortOrder);
        setServices(list);
      }
      if (gallerySnap && !gallerySnap.empty) {
        const list = gallerySnap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryItem, 'id'>) }))
          .sort((a, b) => a.sortOrder - b.sortOrder);
        setGallery(list);
      }
      if (testimonialsSnap) {
        setTestimonials(
          testimonialsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TestimonialRecord, 'id'>) }))
        );
      }
      if (faqsSnap && !faqsSnap.empty) {
        const list = faqsSnap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<FAQRecord, 'id'>) }))
          .sort((a, b) => a.sortOrder - b.sortOrder);
        setFaqs(list);
      }
      if (knowledgeSnap && !knowledgeSnap.empty) {
        setAssistantKnowledge(
          knowledgeSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AssistantKnowledgeRecord, 'id'>) }))
        );
      }
      if (policiesSnap && !policiesSnap.empty) {
        setPolicies(
          policiesSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BusinessPolicy, 'id'>) }))
        );
      }
      if (bookedDatesSnap) {
        setBookedDates(
          bookedDatesSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BookedDateRecord, 'id'>) }))
        );
      }
    } finally {
      setLoadingPublic(false);
    }
  }, []);

  useEffect(() => {
    refreshPublicData();
  }, [refreshPublicData]);

  // Dynamic Document Title & SEO Meta Sync
  useEffect(() => {
    if (settings.seoTitle) {
      document.title = settings.seoTitle;
    }
  }, [settings.seoTitle]);

  const signIn = useCallback(async () => {
    try {
      await signInWithGoogle();
      showToast('Signed in successfully.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Sign-in cancelled or failed.', 'error');
    }
  }, [showToast]);

  const logout = useCallback(async () => {
    await signOutUser();
    showToast('Signed out.', 'info');
  }, [showToast]);

  const addToCart = useCallback(
    (item: Omit<CartItem, 'cartKey'>) => {
      const cartKey = `${item.productId}__${item.size || ''}__${item.variation || ''}`;
      setCart((prev) => {
        const existing = prev.find((c) => c.cartKey === cartKey);
        if (existing) {
          const nextQty = existing.quantity + item.quantity;
          const clamped = item.maxOrderQty ? Math.min(nextQty, item.maxOrderQty) : nextQty;
          return prev.map((c) =>
            c.cartKey === cartKey
              ? { ...c, quantity: clamped, instructions: item.instructions || c.instructions }
              : c
          );
        }
        return [...prev, { ...item, cartKey }];
      });
      showToast(`Added "${item.productName}" to cart.`, 'success');
    },
    [showToast]
  );

  const removeFromCart = useCallback((cartKey: string) => {
    setCart((prev) => prev.filter((c) => c.cartKey !== cartKey));
  }, []);

  const updateCartQty = useCallback((cartKey: string, qty: number) => {
    setCart((prev) =>
      prev.map((c) => {
        if (c.cartKey !== cartKey) return c;
        const clamped = Math.max(c.minOrderQty || 1, c.maxOrderQty ? Math.min(qty, c.maxOrderQty) : qty);
        return { ...c, quantity: clamped };
      })
    );
  }, []);

  const updateCartInstructions = useCallback((cartKey: string, instructions: string) => {
    setCart((prev) => prev.map((c) => (c.cartKey === cartKey ? { ...c, instructions } : c)));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const logAdminAction = useCallback(
    async (action: string, targetCollection: string, targetId: string, summary: string) => {
      if (!auth.currentUser) return;
      try {
        await addDoc(collection(db, 'auditLogs'), {
          actorUid: auth.currentUser.uid,
          actorEmail: auth.currentUser.email || 'admin',
          action: action.slice(0, 120),
          targetCollection: targetCollection.slice(0, 80),
          targetId: targetId.slice(0, 128),
          summary: summary.slice(0, 500),
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'auditLogs');
      }
    },
    []
  );

  return (
    <AppContext.Provider
      value={{
        currentPath,
        navigate,
        authReady,
        user,
        isAdmin,
        adminRole,
        signIn,
        logout,
        loadingPublic,
        settings,
        products,
        productsFromDb,
        categories,
        services,
        gallery,
        testimonials,
        faqs,
        assistantKnowledge,
        policies,
        bookedDates,
        refreshPublicData,
        cart,
        addToCart,
        removeFromCart,
        updateCartQty,
        updateCartInstructions,
        clearCart,
        recentOrders,
        saveRecentOrder,
        logAdminAction,
        showToast,
        isChatOpen,
        setIsChatOpen,
      }}
    >
      {children}
      {/* Toast Notifications */}
      <div className="fixed top-20 right-4 z-50 flex flex-col gap-2 max-w-sm pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={`pointer-events-auto px-4 py-3 rounded-lg shadow-md border text-sm font-medium transition-all ${
              t.type === 'success'
                ? 'bg-[#FFF9F0] border-[#C9A35C] text-[#292323]'
                : t.type === 'error'
                ? 'bg-[#581D32] border-[#B98278] text-[#FFF9F0]'
                : 'bg-[#292323] border-[#C9A35C]/40 text-[#FFF9F0]'
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
