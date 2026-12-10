import React from 'react';
import { Phone, MessageCircle, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandMark } from './BrandMark';
import { PWAInstallButton } from './PWAInstallButton';

export const Footer: React.FC = () => {
  const { navigate, settings } = useApp();

  const socialLinks = [
    { label: 'Instagram', url: settings.socialInstagram },
    { label: 'Facebook', url: settings.socialFacebook },
    { label: 'TikTok', url: settings.socialTikTok },
    { label: 'YouTube', url: settings.socialYouTube },
  ].filter((s) => Boolean(s.url));

  return (
    <footer className="bg-[#292323] text-[#FFF9F0] border-t border-[#C9A35C]/30 no-print">
      <div className="max-w-[1380px] mx-auto px-4 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-10 border-b border-[#FFF9F0]/10">
          {/* Brand Summary */}
          <div className="space-y-4">
            <BrandMark variation="dark" className="w-60 max-w-full" />
            <p className="text-sm text-[#FFF9F0]/75 leading-relaxed">
              {settings.slogan}
            </p>
            <div className="space-y-1.5 text-xs text-[#FFF9F0]/80">
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#C9A35C]" />
                <a href={`tel:${settings.phone}`} className="hover:text-[#C9A35C]">
                  {settings.phone}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <MessageCircle className="w-3.5 h-3.5 text-[#C9A35C]" />
                <a
                  href={`https://wa.me/${settings.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#C9A35C]"
                >
                  WhatsApp: {settings.phone}
                </a>
              </div>
              <p className="text-[#FFF9F0]/65 pt-1">{settings.openingHours}</p>
            </div>
          </div>

          {/* Services & Store */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#C9A35C] mb-4">
              Services & Store
            </h3>
            <ul className="space-y-2 text-sm text-[#FFF9F0]/80">
              <li><button type="button" onClick={() => navigate('/services/event-decoration')} className="hover:text-[#C9A35C] cursor-pointer">Event Decoration</button></li>
              <li><button type="button" onClick={() => navigate('/services/cake-baking')} className="hover:text-[#C9A35C] cursor-pointer">Cake Baking</button></li>
              <li><button type="button" onClick={() => navigate('/services/small-chops')} className="hover:text-[#C9A35C] cursor-pointer">Small Chops, Meat Pie & Puff Puff</button></li>
              <li><button type="button" onClick={() => navigate('/services/bridal-hand-fans')} className="hover:text-[#C9A35C] cursor-pointer">Bridal Hand Fans</button></li>
              <li><button type="button" onClick={() => navigate('/services/custard')} className="hover:text-[#C9A35C] cursor-pointer">Homemade Custard</button></li>
              <li><button type="button" onClick={() => navigate('/shop')} className="hover:text-[#C9A35C] cursor-pointer">Online Store</button></li>
            </ul>
          </div>

          {/* Explore & Community */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#C9A35C] mb-4">
              Explore & Community
            </h3>
            <ul className="space-y-2 text-sm text-[#FFF9F0]/80">
              <li><button type="button" onClick={() => navigate('/about')} className="hover:text-[#C9A35C] cursor-pointer">About Miss Daily Kay</button></li>
              <li><button type="button" onClick={() => navigate('/booking')} className="hover:text-[#C9A35C] cursor-pointer">Book an Event</button></li>
              <li><button type="button" onClick={() => navigate('/request-quote')} className="hover:text-[#C9A35C] cursor-pointer">Request a Quotation</button></li>
              <li><button type="button" onClick={() => navigate('/gallery')} className="hover:text-[#C9A35C] cursor-pointer">Portfolio Gallery</button></li>
              <li><button type="button" onClick={() => navigate('/testimonials')} className="hover:text-[#C9A35C] cursor-pointer">Customer Reviews</button></li>
              <li><button type="button" onClick={() => navigate('/education')} className="hover:text-[#C9A35C] cursor-pointer">Educational Services</button></li>
              <li><button type="button" onClick={() => navigate('/ministry')} className="hover:text-[#C9A35C] cursor-pointer">Gospel Ministry</button></li>
              <li><button type="button" onClick={() => navigate('/brand-identity')} className="hover:text-[#C9A35C] cursor-pointer">Brand Identity & Templates</button></li>
            </ul>
          </div>

          {/* Policies & Portal */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#C9A35C] mb-4">
              Policies & Support
            </h3>
            <ul className="space-y-2 text-sm text-[#FFF9F0]/80">
              <li><button type="button" onClick={() => navigate('/faq')} className="hover:text-[#C9A35C] cursor-pointer">Frequently Asked Questions</button></li>
              <li><button type="button" onClick={() => navigate('/assistant')} className="hover:text-[#C9A35C] cursor-pointer">AI Customer Assistant</button></li>
              <li><button type="button" onClick={() => navigate('/my-orders')} className="hover:text-[#C9A35C] cursor-pointer">My Order Summaries</button></li>
              <li><button type="button" onClick={() => navigate('/policies/privacy')} className="hover:text-[#C9A35C] cursor-pointer">Privacy Policy</button></li>
              <li><button type="button" onClick={() => navigate('/policies/terms')} className="hover:text-[#C9A35C] cursor-pointer">Terms & Conditions</button></li>
              <li><button type="button" onClick={() => navigate('/policies/booking')} className="hover:text-[#C9A35C] cursor-pointer">Booking Policy</button></li>
              <li><button type="button" onClick={() => navigate('/policies/delivery-cancellation')} className="hover:text-[#C9A35C] cursor-pointer">Delivery, Cancellation & Refund</button></li>
            </ul>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <div className="bg-[#FFF9F0] rounded-lg p-0.5">
                <PWAInstallButton variant="compact" />
              </div>
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#C9A35C]/50 text-xs text-[#C9A35C] hover:bg-[#581D32] cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Admin Dashboard
              </button>
            </div>

            {socialLinks.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-3 text-xs text-[#FFF9F0]/70">
                {socialLinks.map((s) => (
                  <a
                    key={s.label}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#C9A35C] underline"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#FFF9F0]/60">
          <p>© {new Date().getFullYear()} {settings.businessName}. All Rights Reserved.</p>
          <p>Official Contact & WhatsApp: {settings.phone}</p>
        </div>
      </div>
    </footer>
  );
};
