import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { FloatingWidgets } from './components/FloatingWidgets';
import { BrandAudioPlayer } from './components/BrandAudioPlayer';
import { HomePage } from './pages/public/HomePage';
import { AboutPage } from './pages/public/AboutPage';
import {
  EducationPage,
  MinistryPage,
  ServiceDetailPage,
  ServicesHubPage,
} from './pages/public/ServicesPages';
import {
  CartPage,
  CheckoutPage,
  MyOrdersPage,
  OrderConfirmationPage,
  ProductDetailPage,
  ShopPage,
} from './pages/public/ShopPages';
import { BookingPage, RequestQuotePage } from './pages/public/BookingQuotePages';
import {
  AssistantPage,
  ContactPage,
  FaqPage,
  GalleryPage,
  PolicyPage,
  TestimonialsPage,
} from './pages/public/CommunityPages';
import { BrandIdentityPage } from './pages/public/BrandIdentityPage';
import { AdminLayout } from './pages/admin/AdminLayout';
import {
  AdminBookingsView,
  AdminCategoriesView,
  AdminOrdersView,
  AdminOverviewView,
  AdminPaymentsView,
  AdminProductsView,
  AdminQuotationsView,
} from './pages/admin/AdminCommerceViews';
import {
  AdminAiKnowledgeView,
  AdminCustomersView,
  AdminEnquiriesView,
  AdminGalleryView,
  AdminServicesView,
  AdminSettingsView,
  AdminTestimonialsView,
  AdminWebsiteContentView,
} from './pages/admin/AdminContentViews';
import {
  AdminAuditLogsView,
  AdminBackupView,
  AdminDocumentationView,
  AdminNotificationsView,
  AdminReportsView,
  AdminUsersView,
} from './pages/admin/AdminSystemViews';

function renderAdminContent(path: string): React.ReactNode {
  switch (path) {
    case '/admin':
      return <AdminOverviewView />;
    case '/admin/products':
      return <AdminProductsView />;
    case '/admin/categories':
      return <AdminCategoriesView />;
    case '/admin/orders':
      return <AdminOrdersView />;
    case '/admin/bookings':
      return <AdminBookingsView />;
    case '/admin/quotations':
      return <AdminQuotationsView />;
    case '/admin/payments':
      return <AdminPaymentsView />;
    case '/admin/customers':
      return <AdminCustomersView />;
    case '/admin/gallery':
      return <AdminGalleryView />;
    case '/admin/testimonials':
      return <AdminTestimonialsView />;
    case '/admin/services':
      return <AdminServicesView />;
    case '/admin/website-content':
      return <AdminWebsiteContentView />;
    case '/admin/branding':
      return <BrandIdentityPage />;
    case '/admin/ai-knowledge':
      return <AdminAiKnowledgeView />;
    case '/admin/enquiries':
      return <AdminEnquiriesView />;
    case '/admin/reports':
      return <AdminReportsView />;
    case '/admin/notifications':
      return <AdminNotificationsView />;
    case '/admin/settings':
      return <AdminSettingsView />;
    case '/admin/users':
      return <AdminUsersView />;
    case '/admin/backup':
      return <AdminBackupView />;
    case '/admin/audit-logs':
      return <AdminAuditLogsView />;
    case '/admin/documentation':
      return <AdminDocumentationView />;
    default:
      return <AdminOverviewView />;
  }
}

function renderPublicContent(path: string): React.ReactNode {
  if (path === '/' || path === '') return <HomePage />;
  if (path === '/about') return <AboutPage />;
  if (path === '/services') return <ServicesHubPage />;
  if (path.startsWith('/services/')) {
    const slug = path.replace('/services/', '').split('/')[0];
    return <ServiceDetailPage slug={slug} />;
  }
  if (path === '/education') return <EducationPage />;
  if (path === '/ministry') return <MinistryPage />;
  if (path === '/shop') return <ShopPage />;
  if (path.startsWith('/shop/')) {
    const productId = path.replace('/shop/', '').split('/')[0];
    return <ProductDetailPage productId={productId} />;
  }
  if (path === '/cart') return <CartPage />;
  if (path === '/checkout') return <CheckoutPage />;
  if (path.startsWith('/order-confirmation/')) {
    const orderRef = path.replace('/order-confirmation/', '').split('/')[0];
    return <OrderConfirmationPage orderRef={orderRef} />;
  }
  if (path === '/my-orders') return <MyOrdersPage />;
  if (path === '/booking') return <BookingPage />;
  if (path === '/request-quote') return <RequestQuotePage />;
  if (path === '/gallery') return <GalleryPage />;
  if (path === '/testimonials') return <TestimonialsPage />;
  if (path === '/contact') return <ContactPage />;
  if (path === '/assistant') return <AssistantPage />;
  if (path === '/faq') return <FaqPage />;
  if (path === '/brand-identity') return <BrandIdentityPage />;
  if (path.startsWith('/policies/')) {
    const policyRoute = path.replace('/policies/', '').split('/')[0];
    return <PolicyPage policyRoute={policyRoute} />;
  }

  return <HomePage />;
}

const AppRouter: React.FC = () => {
  const { currentPath } = useApp();
  const normalized = currentPath.length > 1 && currentPath.endsWith('/')
    ? currentPath.slice(0, -1)
    : currentPath;

  const isAdminPath = normalized === '/admin' || normalized.startsWith('/admin/');

  return (
    <>
      {isAdminPath ? (
        <AdminLayout>
          {renderAdminContent(normalized)}
        </AdminLayout>
      ) : (
        <div className="min-h-screen flex flex-col bg-[#FFF9F0] text-[#292323]">
          <Navbar />
          <main className="flex-1">
            {renderPublicContent(normalized)}
          </main>
          <Footer />
          <FloatingWidgets />
        </div>
      )}
      <BrandAudioPlayer />
    </>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppRouter />
      </AppProvider>
    </ErrorBoundary>
  );
}
