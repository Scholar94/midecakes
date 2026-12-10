import React, { useState } from 'react';
import { Check, Copy, Download, Printer } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  BrandMark,
  downloadLogoPng,
  downloadLogoSvg,
  type LogoVariation,
} from '../../components/BrandMark';
import { BRAND_COLORS } from '../../data/defaults';

const LOGO_VARIATIONS: { id: LogoVariation; label: string; darkPreview?: boolean }[] = [
  { id: 'primary', label: '01. Primary Brand Logo' },
  { id: 'secondary', label: '02. Secondary Logo' },
  { id: 'horizontal', label: '03. Horizontal Logo' },
  { id: 'stacked', label: '04. Stacked Logo' },
  { id: 'monogram', label: '05. Brand Monogram (MDK)' },
  { id: 'symbol', label: '06. Brand Symbol Crest' },
  { id: 'icon', label: '07. Icon-Only Logo' },
  { id: 'transparent', label: '08. Transparent-Background Logo' },
  { id: 'light', label: '09. Light-Background Variation' },
  { id: 'dark', label: '10. Dark-Background Variation', darkPreview: true },
  { id: 'website', label: '11. Website Header Logo' },
  { id: 'app-icon', label: '12. Application Icon (PWA)', darkPreview: true },
  { id: 'favicon', label: '13. Browser Favicon', darkPreview: true },
  { id: 'social', label: '14. Social Media Profile Logo', darkPreview: true },
];

export const BrandIdentityPage: React.FC = () => {
  const { settings, showToast } = useApp();
  const [activeTab, setActiveTab] = useState<
    'logos' | 'guidelines' | 'stationery' | 'social'
  >('logos');
  const [copiedSig, setCopiedSig] = useState(false);

  const emailSignatureHtml = `<table cellpadding="0" cellspacing="0" style="font-family: Georgia, serif; color: #292323; border-left: 3px solid #C9A35C; padding-left: 12px;">
  <tr><td><strong style="font-size:16px; color:#581D32;">${settings.businessName}</strong></td></tr>
  <tr><td style="font-family: Arial, sans-serif; font-size:12px; color:#581D32;">${settings.slogan}</td></tr>
  <tr><td style="font-family: Arial, sans-serif; font-size:12px; padding-top:6px;">Phone / WhatsApp: ${settings.phone} | Nigeria</td></tr>
</table>`;

  return (
    <div className="bg-[#FFF9F0] text-[#292323] py-14">
      <div className="max-w-[1380px] mx-auto px-4 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 no-print">
          <div className="space-y-2 max-w-3xl">
            <p className="text-xs font-semibold tracking-widest uppercase text-[#581D32]">
              Brand Identity & Studio
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold">
              MISS DAILY KAY Brand Studio & Guidelines
            </h1>
            <p className="text-sm text-[#292323]/80">
              Original monogram crest, all 14 downloadable SVG/PNG logo variations, colour & typography rules, print stationery, and promotional templates.
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2.5 rounded-lg bg-[#581D32] text-[#FFF9F0] text-xs font-semibold inline-flex items-center gap-2 self-start cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Print / Save Brand Sheet
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#C9A35C]/30 pb-3 no-print">
          {[
            { id: 'logos', label: '14 Logo Variations (SVG / PNG)' },
            { id: 'guidelines', label: 'Brand Guidelines, Colours & Type' },
            { id: 'stationery', label: 'Business Card, Letterhead, Invoice & Signature' },
            { id: 'social', label: 'Instagram, Facebook, WhatsApp & Price-List Templates' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#581D32] text-[#FFF9F0]'
                  : 'bg-[#F4EBDD] text-[#292323] hover:bg-[#C9A35C]/30'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: ALL 14 LOGOS */}
        {activeTab === 'logos' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {LOGO_VARIATIONS.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-[#C9A35C]/30 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div
                  className={`p-8 flex items-center justify-center min-h-[170px] ${
                    item.darkPreview
                      ? 'bg-[#292323]'
                      : item.id === 'transparent'
                      ? 'bg-[radial-gradient(#e5dccb_1px,transparent_1px)] [background-size:12px_12px]'
                      : 'bg-[#FFF9F0]'
                  }`}
                >
                  <BrandMark variation={item.id} className="max-h-28 w-auto" size={96} />
                </div>
                <div className="p-4 border-t border-[#C9A35C]/25 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#292323]">{item.label}</span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => downloadLogoSvg(item.id)}
                      className="px-2.5 py-1 rounded border border-[#C9A35C] text-[11px] font-semibold text-[#581D32] hover:bg-[#F4EBDD] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Download className="w-3 h-3" />
                      SVG
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadLogoPng(item.id)}
                      className="px-2.5 py-1 rounded bg-[#581D32] text-[#FFF9F0] text-[11px] font-semibold hover:bg-[#431425] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Download className="w-3 h-3" />
                      PNG
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 2: BRAND GUIDELINES */}
        {activeTab === 'guidelines' && (
          <div className="space-y-8">
            <div className="bg-white border border-[#C9A35C]/30 rounded-xl p-6 sm:p-8 space-y-6">
              <h2 className="font-serif text-2xl font-bold text-[#581D32]">
                Brand Colour System
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                {[
                  { name: 'Champagne Gold', hex: BRAND_COLORS.champagneGold, role: 'Primary Accent & Crest' },
                  { name: 'Deep Burgundy / Wine', hex: BRAND_COLORS.deepWine, role: 'Primary Brand Authority' },
                  { name: 'Warm Ivory', hex: BRAND_COLORS.warmIvory, role: 'Primary Page Canvas' },
                  { name: 'Soft Cream', hex: BRAND_COLORS.softCream, role: 'Secondary Structural Surface' },
                  { name: 'Rose Gold', hex: BRAND_COLORS.roseGold, role: 'Delicate Accents' },
                  { name: 'Dark Charcoal', hex: BRAND_COLORS.darkCharcoal, role: 'Body Copy & Contrast' },
                ].map((c) => (
                  <div key={c.hex} className="border border-[#C9A35C]/30 rounded-lg overflow-hidden">
                    <div className="h-20" style={{ backgroundColor: c.hex }} />
                    <div className="p-3 bg-white">
                      <p className="text-xs font-bold">{c.name}</p>
                      <p className="text-[11px] font-mono text-[#581D32]">{c.hex}</p>
                      <p className="text-[11px] text-[#292323]/70 mt-0.5">{c.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white border border-[#C9A35C]/30 rounded-xl p-6 space-y-3">
                <h2 className="font-serif text-2xl font-bold text-[#581D32]">Typography Hierarchy</h2>
                <ul className="space-y-2 text-sm">
                  <li><strong>Display & Headings:</strong> Cormorant Garamond (Serif, 600–700)</li>
                  <li><strong>Body & UI Controls:</strong> Plus Jakarta Sans (Sans-Serif, 400–600)</li>
                  <li><strong>Invoices, Codes & Numerals:</strong> JetBrains Mono / Tabular Numerals</li>
                  <li><strong>Brand Tone:</strong> Warm, hospitable, dignified, creative, and trustworthy.</li>
                </ul>
              </div>

              <div className="bg-white border border-[#C9A35C]/30 rounded-xl p-6 space-y-3">
                <h2 className="font-serif text-2xl font-bold text-[#581D32]">
                  Logo Usage & Spacing Rules
                </h2>
                <ul className="space-y-2 text-sm text-[#292323]/85">
                  <li><strong>Clear Space:</strong> Maintain at least 25% of emblem height around all sides of the logo.</li>
                  <li><strong>Correct Usage:</strong> Use Dark-Background variation on Wine/Charcoal surfaces; Light or Transparent variation on Ivory/Cream surfaces.</li>
                  <li><strong>Incorrect Usage:</strong> Never stretch, distort proportions, apply neon drop shadows, or place the dark wordmark over dark photos without contrast scrims.</li>
                  <li><strong>Image Treatment:</strong> Warm, natural daylight with ivory and champagne tones for an elevated, cohesive editorial finish.</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: STATIONERY & DOCUMENTS */}
        {activeTab === 'stationery' && (
          <div className="space-y-8">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Business Card Front & Back */}
              <div className="bg-white border border-[#C9A35C]/30 rounded-xl p-6 space-y-4">
                <h2 className="font-serif text-xl font-bold text-[#581D32]">
                  Business Card (Front & Back)
                </h2>
                <div className="aspect-[1.75/1] rounded-xl bg-[#581D32] text-[#FFF9F0] p-6 flex flex-col justify-between border border-[#C9A35C]">
                  <BrandMark variation="dark" className="h-12 w-auto self-start" />
                  <div>
                    <p className="text-xs text-[#C9A35C] tracking-widest uppercase">Official Contact</p>
                    <p className="text-sm font-semibold mt-1">{settings.phone} · WhatsApp Available</p>
                    <p className="text-xs text-[#FFF9F0]/75">{settings.address}</p>
                  </div>
                </div>
                <div className="aspect-[1.75/1] rounded-xl bg-[#FFF9F0] text-[#292323] p-6 flex flex-col items-center justify-center text-center border border-[#C9A35C]">
                  <BrandMark variation="stacked" className="h-24 w-auto" />
                  <p className="text-[11px] text-[#581D32] mt-2 max-w-xs">{settings.slogan}</p>
                </div>
              </div>

              {/* Letterhead & Document Header/Footer */}
              <div className="bg-white border border-[#C9A35C]/30 rounded-xl p-6 space-y-4">
                <h2 className="font-serif text-xl font-bold text-[#581D32]">
                  Digital & Printable Letterhead
                </h2>
                <div className="border border-[#C9A35C]/50 rounded-lg overflow-hidden bg-white">
                  <div className="bg-[#581D32] text-[#FFF9F0] px-5 py-4 flex items-center justify-between border-b-2 border-[#C9A35C]">
                    <BrandMark variation="dark" className="h-10 w-auto" />
                    <div className="text-right text-[11px]">
                      <p>Tel/WhatsApp: {settings.phone}</p>
                      <p>Nigeria</p>
                    </div>
                  </div>
                  <div className="p-6 text-xs text-[#292323]/75 space-y-3 min-h-[160px]">
                    <p className="font-semibold text-[#292323]">Date: ____________________</p>
                    <p>Dear Valued Client,</p>
                    <p>
                      Official correspondence, quotations, and formal documentation from {settings.businessName}.
                    </p>
                  </div>
                  <div className="bg-[#F4EBDD] px-5 py-2.5 text-[10px] text-[#581D32] flex justify-between border-t border-[#C9A35C]/30">
                    <span>{settings.businessName}</span>
                    <span>{settings.slogan}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Branded Invoice / Quotation / Receipt Preview + Email Signature */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white border border-[#C9A35C]/30 rounded-xl p-6 space-y-3">
                <h2 className="font-serif text-xl font-bold text-[#581D32]">
                  Branded Invoice, Quotation & Receipt Standard
                </h2>
                <p className="text-xs text-[#292323]/80">
                  Live orders, quotations, and verified payment receipts automatically generate branded PDF documents using this exact header, NGN tabular formatting, and payment terms.
                </p>
                <div className="border border-[#C9A35C]/40 rounded-lg p-4 bg-[#FFF9F0] text-xs space-y-2">
                  <div className="flex justify-between font-bold text-[#581D32] border-b border-[#C9A35C]/30 pb-2">
                    <span>INVOICE / RECEIPT TEMPLATE</span>
                    <span className="font-mono">REF: MDK-XXXX</span>
                  </div>
                  <div className="flex justify-between"><span>Description</span><span>Amount (₦)</span></div>
                  <div className="flex justify-between text-[#292323]/70"><span>Bespoke Service / Product</span><span className="font-mono">₦0.00</span></div>
                </div>
              </div>

              <div className="bg-white border border-[#C9A35C]/30 rounded-xl p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-xl font-bold text-[#581D32]">
                    Branded Email Signature
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(emailSignatureHtml);
                      setCopiedSig(true);
                      showToast('Email signature HTML copied!', 'success');
                      setTimeout(() => setCopiedSig(false), 2000);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#581D32] text-[#FFF9F0] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedSig ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    Copy HTML
                  </button>
                </div>
                <div className="border border-[#C9A35C]/40 rounded-lg p-4 bg-[#FFF9F0] border-l-4">
                  <p className="font-serif text-base font-bold text-[#581D32]">{settings.businessName}</p>
                  <p className="text-xs text-[#292323]/75">{settings.slogan}</p>
                  <p className="text-xs mt-2">Phone / WhatsApp: {settings.phone} · Nigeria</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: SOCIAL & PROMOTIONAL TEMPLATES */}
        {activeTab === 'social' && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Instagram Post Template */}
            <div className="bg-[#581D32] text-[#FFF9F0] rounded-xl p-6 aspect-square flex flex-col justify-between border-2 border-[#C9A35C]">
              <BrandMark variation="dark" className="h-10 w-auto self-start" />
              <div className="space-y-2">
                <p className="text-xs uppercase tracking-widest text-[#C9A35C]">Instagram Square Post</p>
                <h3 className="font-serif text-3xl font-bold">Celebrate in Style & Taste</h3>
                <p className="text-xs text-[#FFF9F0]/80">
                  Event Decoration · Custom Cakes · Small Chops · Bridal Fans · Homemade Custard
                </p>
              </div>
              <div className="text-xs font-semibold text-[#C9A35C]">
                Order / Book on WhatsApp: {settings.phone}
              </div>
            </div>

            {/* WhatsApp Promotional Flyer */}
            <div className="bg-[#FFF9F0] text-[#292323] rounded-xl p-6 aspect-square flex flex-col justify-between border-2 border-[#581D32]">
              <div className="flex justify-between items-center">
                <BrandMark variation="icon" size={44} />
                <span className="text-xs font-semibold text-[#581D32]">WhatsApp Flyer</span>
              </div>
              <div className="space-y-2">
                <h3 className="font-serif text-3xl font-bold text-[#581D32]">
                  Fresh Small Chops & Custom Cakes
                </h3>
                <p className="text-xs text-[#292323]/80">
                  Puff Puff · Meat Pies · Egg Rolls · Spring Rolls · Samosas · Homemade Custard
                </p>
              </div>
              <div className="bg-[#581D32] text-[#FFF9F0] rounded-lg px-4 py-2.5 text-xs font-semibold text-center">
                Call or WhatsApp {settings.phone}
              </div>
            </div>

            {/* Product Price-List & Facebook Event Template */}
            <div className="bg-[#F4EBDD] text-[#292323] rounded-xl p-6 aspect-square flex flex-col justify-between border-2 border-[#C9A35C]">
              <div className="border-b border-[#581D32]/25 pb-2 flex justify-between items-center">
                <span className="font-serif text-lg font-bold text-[#581D32]">Price List Template</span>
                <span className="text-[11px] font-mono">NGN (₦)</span>
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between"><span>Signature Celebration Cakes</span><span>Custom Quote</span></div>
                <div className="flex justify-between"><span>Mixed Small Chops Trays</span><span>Custom Quote</span></div>
                <div className="flex justify-between"><span>Meat Pies / Puff Puff / Egg Rolls</span><span>Custom Quote</span></div>
                <div className="flex justify-between"><span>Handmade Bridal Hand Fans</span><span>Custom Quote</span></div>
                <div className="flex justify-between"><span>Homemade Vanilla Custard</span><span>Custom Quote</span></div>
              </div>
              <div className="text-[11px] text-[#581D32] font-semibold">
                {settings.businessName} · {settings.phone}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
