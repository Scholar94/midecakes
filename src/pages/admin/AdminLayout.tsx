import React, { useState } from 'react';
import {
  Activity,
  BarChart3,
  Bell,
  BookOpen,
  Bot,
  Briefcase,
  Calendar,
  CreditCard,
  DatabaseBackup,
  FileText,
  FolderKanban,
  Globe,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Palette,
  RefreshCw,
  Settings,
  ShieldAlert,
  ShieldCheck,
  ShoppingCart,
  Star,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AdminProvider, useAdmin } from './AdminContext';
import { BrandMark } from '../../components/BrandMark';

const ADMIN_LINKS = [
  { label: 'Dashboard', path: '/admin', icon: LayoutDashboard },
  { label: 'Products', path: '/admin/products', icon: Package },
  { label: 'Categories', path: '/admin/categories', icon: FolderKanban },
  { label: 'Orders', path: '/admin/orders', icon: ShoppingCart },
  { label: 'Bookings', path: '/admin/bookings', icon: Calendar },
  { label: 'Quotations', path: '/admin/quotations', icon: FileText },
  { label: 'Payments', path: '/admin/payments', icon: CreditCard },
  { label: 'Customers', path: '/admin/customers', icon: Users },
  { label: 'Gallery', path: '/admin/gallery', icon: ImageIcon },
  { label: 'Testimonials', path: '/admin/testimonials', icon: Star },
  { label: 'Services', path: '/admin/services', icon: Briefcase },
  { label: 'Website Content', path: '/admin/website-content', icon: Globe },
  { label: 'Branding Studio', path: '/admin/branding', icon: Palette },
  { label: 'AI Knowledge Base', path: '/admin/ai-knowledge', icon: Bot },
  { label: 'Enquiries', path: '/admin/enquiries', icon: MessageSquare },
  { label: 'Reports & Analytics', path: '/admin/reports', icon: BarChart3 },
  { label: 'Notifications', path: '/admin/notifications', icon: Bell },
  { label: 'Business Settings', path: '/admin/settings', icon: Settings },
  { label: 'Users & Roles', path: '/admin/users', icon: ShieldCheck },
  { label: 'Backup & Recovery', path: '/admin/backup', icon: DatabaseBackup },
  { label: 'Audit Logs', path: '/admin/audit-logs', icon: Activity },
  { label: 'Docs & Test Report', path: '/admin/documentation', icon: BookOpen },
];

const AdminShellInner: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentPath, navigate, user, adminRole, logout } = useApp();
  const { loadingAdmin, refreshAdminData } = useAdmin();
  const [mobileMenu, setMobileMenu] = useState(false);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#292323] text-[#FFF9F0]">
      <div className="p-4 border-b border-[#FFF9F0]/10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BrandMark variation="icon" size={28} />
          <div>
            <p className="font-serif text-sm font-bold text-[#C9A35C]">MISS DAILY KAY</p>
            <p className="text-[10px] text-[#FFF9F0]/65 uppercase tracking-wider">
              Admin ({adminRole || 'staff'})
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenu(false)}
          className="lg:hidden p-1 text-[#FFF9F0]/70"
          aria-label="Close admin sidebar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
        {ADMIN_LINKS.map((link) => {
          const Icon = link.icon;
          const active = currentPath === link.path;
          return (
            <button
              key={link.path}
              type="button"
              onClick={() => {
                navigate(link.path);
                setMobileMenu(false);
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-[#581D32] text-[#FFF9F0] border border-[#C9A35C]/40'
                  : 'text-[#FFF9F0]/80 hover:bg-white/10'
              }`}
            >
              <Icon className="w-3.5 h-3.5 text-[#C9A35C] shrink-0" />
              <span className="truncate">{link.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-[#FFF9F0]/10 space-y-2 text-xs">
        <p className="truncate text-[#FFF9F0]/70 px-2">{user?.email}</p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex-1 py-1.5 rounded bg-white/10 hover:bg-white/20 text-center cursor-pointer"
          >
            Public Site
          </button>
          <button
            type="button"
            onClick={logout}
            className="px-3 py-1.5 rounded bg-[#581D32] hover:bg-[#431425] inline-flex items-center gap-1 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4EBDD]/50 text-[#292323] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-[#C9A35C]/30 no-print">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Sidebar */}
      {mobileMenu && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileMenu(false)} />
          <div className="relative w-64 h-full z-10">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-14 bg-white border-b border-[#C9A35C]/30 px-4 lg:px-8 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenu(true)}
              className="lg:hidden p-1.5 rounded-lg border border-[#C9A35C]/40"
              aria-label="Open admin sidebar"
            >
              <Menu className="w-4 h-4 text-[#581D32]" />
            </button>
            <span className="font-serif text-lg font-bold text-[#581D32] truncate">
              {ADMIN_LINKS.find((l) => l.path === currentPath)?.label || 'Administration'}
            </span>
          </div>
          <button
            type="button"
            onClick={refreshAdminData}
            disabled={loadingAdmin}
            className="px-3 py-1.5 rounded-lg border border-[#C9A35C]/50 text-xs font-semibold text-[#581D32] hover:bg-[#F4EBDD] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingAdmin ? 'animate-spin' : ''}`} />
            Sync Database
          </button>
        </header>

        <main className="flex-1 p-4 lg:p-8 max-w-[1400px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { authReady, user, isAdmin, signIn, logout, navigate } = useApp();

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#FFF9F0] flex items-center justify-center p-6">
        <p className="text-sm font-medium text-[#581D32]">Verifying authentication status...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#FFF9F0] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#C9A35C]/50 rounded-xl p-8 space-y-6 shadow-sm text-center">
          <BrandMark variation="stacked" className="h-28 w-auto mx-auto" />
          <div className="space-y-2">
            <h1 className="font-serif text-3xl font-bold text-[#581D32]">Administrator Login</h1>
            <p className="text-sm text-[#292323]/80">
              Sign in with your verified Google account authorized for MISS DAILY KAY Administration.
            </p>
          </div>
          <button
            type="button"
            onClick={signIn}
            className="w-full py-3 rounded-lg bg-[#581D32] text-[#FFF9F0] text-sm font-semibold hover:bg-[#431425] cursor-pointer"
          >
            Sign in with Google
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="text-xs text-[#581D32] hover:underline cursor-pointer"
          >
            Return to Public Website
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#FFF9F0] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#581D32]/40 rounded-xl p-8 space-y-5 text-center">
          <ShieldAlert className="w-10 h-10 text-[#581D32] mx-auto" />
          <h1 className="font-serif text-2xl font-bold text-[#581D32]">Access Restricted</h1>
          <p className="text-sm text-[#292323]/80">
            Signed in as <strong>{user.email}</strong>, which does not have an active Administrator role in Firestore.
          </p>
          <div className="flex gap-3 justify-center">
            <button
              type="button"
              onClick={logout}
              className="px-4 py-2 rounded-lg bg-[#581D32] text-[#FFF9F0] text-xs font-semibold cursor-pointer"
            >
              Switch Account
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-4 py-2 rounded-lg border border-[#C9A35C] text-xs font-semibold cursor-pointer"
            >
              Public Store
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AdminProvider>
      <AdminShellInner>{children}</AdminShellInner>
    </AdminProvider>
  );
};
