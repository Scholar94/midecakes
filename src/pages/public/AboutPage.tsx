import React from 'react';
import { Award, CheckCircle2, HeartHandshake, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SmartImage } from '../../components/SmartImage';
import { GENERATED_IMAGES } from '../../data/defaults';

export const AboutPage: React.FC = () => {
  const { settings, navigate } = useApp();

  return (
    <div className="bg-[#FFF9F0] text-[#292323] py-14">
      <div className="max-w-[1200px] mx-auto px-4 lg:px-8 space-y-14">
        {/* Header */}
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-semibold tracking-widest uppercase text-[#581D32]">
              Business Profile
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#292323]">
              About {settings.businessName}
            </h1>
            <p className="text-base text-[#292323]/85 leading-relaxed">
              {settings.aboutIntro}
            </p>
            <p className="text-sm text-[#292323]/75 leading-relaxed">
              {settings.aboutBackground}
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="rounded-xl overflow-hidden border border-[#C9A35C]/40 bg-white">
              <SmartImage
                src={GENERATED_IMAGES.hero}
                alt="MISS DAILY KAY creative events and culinary studio"
                className="w-full aspect-[4/3] object-cover"
              />
            </div>
          </div>
        </div>

        {/* Mission & Vision */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white border border-[#C9A35C]/40 rounded-xl p-7 space-y-3">
            <h2 className="font-serif text-2xl font-bold text-[#581D32]">Our Mission</h2>
            <p className="text-sm text-[#292323]/85 leading-relaxed">{settings.mission}</p>
          </div>
          <div className="bg-white border border-[#C9A35C]/40 rounded-xl p-7 space-y-3">
            <h2 className="font-serif text-2xl font-bold text-[#581D32]">Our Vision</h2>
            <p className="text-sm text-[#292323]/85 leading-relaxed">{settings.vision}</p>
          </div>
        </div>

        {/* Core Values */}
        <div className="bg-[#F4EBDD] border border-[#C9A35C]/30 rounded-xl p-8">
          <h2 className="font-serif text-2xl font-bold text-[#292323] mb-6">Core Values</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {settings.coreValues.map((val) => (
              <div key={val} className="bg-white rounded-lg p-4 border border-[#C9A35C]/30">
                <CheckCircle2 className="w-4 h-4 text-[#581D32] mb-2" />
                <p className="text-sm font-semibold text-[#292323]">{val}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Philosophy & Commitments */}
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white border border-[#C9A35C]/30 rounded-xl p-6 space-y-2">
            <HeartHandshake className="w-6 h-6 text-[#581D32]" />
            <h3 className="font-serif text-xl font-bold">Service Philosophy</h3>
            <p className="text-sm text-[#292323]/80 leading-relaxed">
              Every customer—whether ordering a family pack of puff puff or commissioning a full wedding reception decoration—receives attentive planning, honest communication, and pride in every finish.
            </p>
          </div>
          <div className="bg-white border border-[#C9A35C]/30 rounded-xl p-6 space-y-2">
            <ShieldCheck className="w-6 h-6 text-[#581D32]" />
            <h3 className="font-serif text-xl font-bold">Quality Commitment</h3>
            <p className="text-sm text-[#292323]/80 leading-relaxed">
              We uphold strict hygiene in food preparation (cakes, small chops, meat pies, egg rolls, and custard) and careful craftsmanship across bespoke bridal hand fans and event styling.
            </p>
          </div>
          <div className="bg-white border border-[#C9A35C]/30 rounded-xl p-6 space-y-2">
            <Award className="w-6 h-6 text-[#581D32]" />
            <h3 className="font-serif text-xl font-bold">Customer Satisfaction</h3>
            <p className="text-sm text-[#292323]/80 leading-relaxed">
              Clear quotation breakdowns, manual payment verification with official receipts, and direct accessibility via 08156751979 ensure peace of mind from enquiry to delivery.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => navigate('/services')}
            className="px-6 py-3 rounded-lg bg-[#581D32] text-[#FFF9F0] text-sm font-semibold cursor-pointer"
          >
            Explore Our Services
          </button>
          <button
            type="button"
            onClick={() => navigate('/contact')}
            className="px-6 py-3 rounded-lg border border-[#581D32] text-[#581D32] text-sm font-semibold cursor-pointer"
          >
            Contact Miss Daily Kay
          </button>
        </div>
      </div>
    </div>
  );
};
