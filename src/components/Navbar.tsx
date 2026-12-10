import React, { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandMark } from './BrandMark';
import { PWAInstallButton } from './PWAInstallButton';

const NAV_ITEMS = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Services', path: '/services' },
  { label: 'Shop', path: '/shop' },
  { label: 'Gallery', path: '/gallery' },
  { label: 'Education', path: '/education' },
  { label: 'Ministry', path: '/ministry' },
  { label: 'Contact', path: '/contact' },
  { label: 'AI Assistant', path: '/assistant' },
];

export const Navbar: React.FC = () => {
  const { currentPath, navigate, cart, settings } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);

  const handleNav = (path: string) => {
    navigate(path);
    setDrawerOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FFF9F0]/95 backdrop-blur-md border-b border-[#C9A35C]/30 no-print">
      <div className="max-w-[1380px] mx-auto px-4 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('/')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A35C] rounded-md"
        >
          <BrandMark variation="icon" size={34} />
          <span className="font-serif text-xl font-bold tracking-wide text-[#581D32] whitespace-nowrap shrink-0">
            {settings.businessName}
          </span>
        </button>

        {/* Zone 2: Concise single-line text navigation */}
        <nav className="hidden xl:flex items-center gap-5 text-sm font-medium text-[#292323]/80">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.path === '/'
                ? currentPath === '/'
                : currentPath.startsWith(item.path);
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNav(item.path)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  isActive
                    ? 'border-[#581D32] text-[#581D32] font-semibold'
                    : 'border-transparent hover:border-[#C9A35C] hover:text-[#581D32]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action + Cart + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('/cart')}
            aria-label="Shopping Cart"
            className="relative p-2 rounded-lg text-[#581D32] hover:bg-[#F4EBDD] transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-5 h-5" />
            {totalItems > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#581D32] text-[#FFF9F0] text-[10px] font-bold flex items-center justify-center tabular-nums">
                {totalItems}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleNav('/shop')}
            className="hidden sm:inline-flex items-center px-4 py-2 text-xs font-semibold tracking-wide bg-[#581D32] text-[#FFF9F0] rounded-lg hover:bg-[#431425] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Order Now
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            className="xl:hidden p-2 rounded-lg text-[#581D32] hover:bg-[#F4EBDD] transition-colors cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Navigation Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 xl:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative ml-auto w-80 max-w-[85vw] h-full bg-[#FFF9F0] border-l border-[#C9A35C]/40 flex flex-col justify-between p-6 overflow-y-auto shadow-2xl">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#C9A35C]/30 mb-5">
                <div className="flex items-center gap-2">
                  <BrandMark variation="icon" size={30} />
                  <span className="font-serif text-lg font-bold text-[#581D32]">
                    {settings.businessName}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2 rounded-lg text-[#292323] hover:bg-[#F4EBDD]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex flex-col gap-1">
                {NAV_ITEMS.map((item) => {
                  const isActive =
                    item.path === '/'
                      ? currentPath === '/'
                      : currentPath.startsWith(item.path);
                  return (
                    <button
                      key={item.path}
                      type="button"
                      onClick={() => handleNav(item.path)}
                      className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-[#581D32] text-[#FFF9F0]'
                          : 'text-[#292323] hover:bg-[#F4EBDD]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => handleNav('/booking')}
                  className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#292323] hover:bg-[#F4EBDD]"
                >
                  Book an Event
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('/request-quote')}
                  className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#292323] hover:bg-[#F4EBDD]"
                >
                  Request a Quote
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('/my-orders')}
                  className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#292323] hover:bg-[#F4EBDD]"
                >
                  My Recent Orders
                </button>
              </div>
            </div>

            <div className="pt-6 border-t border-[#C9A35C]/30 space-y-3">
              <button
                type="button"
                onClick={() => handleNav('/shop')}
                className="w-full py-2.5 bg-[#581D32] text-[#FFF9F0] rounded-lg text-sm font-semibold"
              >
                Order Now
              </button>
              <div className="flex items-center justify-between gap-2">
                <PWAInstallButton variant="compact" />
                <button
                  type="button"
                  onClick={() => handleNav('/admin')}
                  className="text-xs font-medium text-[#581D32] hover:underline"
                >
                  Admin Portal
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}
    </header>
  );
};
