import type {
  AssistantKnowledgeRecord,
  BookedDateRecord,
  FAQRecord,
  Product,
  ServiceRecord,
  WebsiteSettings,
} from '../types';
import { formatNaira } from '../types';

export interface AssistantReply {
  text: string;
  suggestedRoute?: { label: string; path: string };
  whatsappUrl?: string;
  unansweredQuery?: string;
  offerEnquiryCapture?: boolean;
}

interface AssistantContextData {
  settings: WebsiteSettings;
  products: Product[];
  services: ServiceRecord[];
  faqs: FAQRecord[];
  knowledge: AssistantKnowledgeRecord[];
  bookedDates: BookedDateRecord[];
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/smallchops/g, 'small chops')
    .replace(/puffpuff/g, 'puff puff')
    .replace(/meatpie/g, 'meat pie')
    .replace(/eggroll/g, 'egg roll')
    .replace(/handfan/g, 'hand fan')
    .replace(/[^\w\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(text: string): string[] {
  return normalize(text)
    .split(' ')
    .filter((w) => w.length > 1);
}

function overlapScore(tokensA: string[], keywords: string[]): number {
  if (!keywords.length) return 0;
  let score = 0;
  const joined = tokensA.join(' ');
  for (const kw of keywords) {
    const k = normalize(kw);
    if (!k) continue;
    if (joined.includes(k)) {
      score += k.split(' ').length * 2;
    } else if (tokensA.includes(k)) {
      score += 1;
    }
  }
  return score;
}

export function generateAssistantReply(
  userMessage: string,
  ctx: AssistantContextData
): AssistantReply {
  const norm = normalize(userMessage);
  const tokens = tokenize(userMessage);
  const waUrl = `https://wa.me/${ctx.settings.whatsapp || '2348156751979'}?text=${encodeURIComponent(
    `Hello Miss Daily Kay, I have a question: ${userMessage}`
  )}`;

  // 1. Check specific date availability query (YYYY-MM-DD)
  const dateMatch = userMessage.match(/\b(20\d{2}-\d{2}-\d{2})\b/);
  if (dateMatch) {
    const requestedDate = dateMatch[1];
    const conflict = ctx.bookedDates.find((b) => b.eventDate === requestedDate);
    if (conflict) {
      return {
        text: `Checking our confirmed calendar records: ${requestedDate} currently has a confirmed ${conflict.eventCategory} reservation. Please submit a Booking Enquiry for an alternative date or contact us on WhatsApp (${ctx.settings.phone}) to discuss availability.`,
        suggestedRoute: { label: 'Check Booking Calendar', path: '/booking' },
        whatsappUrl: waUrl,
      };
    }
    return {
      text: `According to our current event calendar, ${requestedDate} appears open. Dates are formally reserved upon quotation agreement and deposit verification. You can submit a Booking Request right away.`,
      suggestedRoute: { label: 'Book This Date', path: '/booking' },
      whatsappUrl: waUrl,
    };
  }

  // 2. Greeting check
  if (/^(hi|hello|hey|good morning|good afternoon|good evening|greetings)\b/.test(norm)) {
    const customGreeting = ctx.knowledge.find((k) => k.entryType === 'greeting' && k.active);
    return {
      text:
        customGreeting?.response ||
        `Welcome to ${ctx.settings.businessName}! I am your Miss Daily Kay Concierge. I can help you explore Event Decoration, Cakes, Small Chops, Bridal Hand Fans, Homemade Custard, Educational Services, or Gospel Ministry, check event availability, or capture an enquiry.`,
      suggestedRoute: { label: 'Explore Shop', path: '/shop' },
      whatsappUrl: waUrl,
    };
  }

  // 3. Check Education (strictly respects admin active flag!)
  if (/\b(education|lesson|lessons|tutor|tutorial|academic|school|study)\b/.test(norm)) {
    const eduService = ctx.services.find((s) => s.categoryGroup === 'education');
    if (eduService && eduService.active) {
      return {
        text: `${eduService.title}: ${eduService.summary} You can view available options and submit an educational consultation enquiry on our Education page.`,
        suggestedRoute: { label: 'View Education Services', path: '/education' },
        whatsappUrl: waUrl,
      };
    }
    return {
      text: `Miss Daily Kay's Educational Services (private lessons, academic support, tutorials, and consultations) are currently inactive and scheduled by special arrangement. You may submit an enquiry on the Education page or contact ${ctx.settings.phone} for upcoming schedules.`,
      suggestedRoute: { label: 'Visit Education Page', path: '/education' },
      whatsappUrl: waUrl,
      offerEnquiryCapture: true,
    };
  }

  // 4. Check Gospel Ministry (kept separate from commercial checkout)
  if (/\b(ministry|gospel|sermon|church|preach|fellowship|prayer|teaching|bible)\b/.test(norm)) {
    return {
      text: `Our Gospel Ministry is dedicated to sharing Christ through teachings, outreach programmes, and community encouragement — kept completely separate from our commercial shop. Visit the Ministry page to explore messages, programmes, or send a ministry invitation.`,
      suggestedRoute: { label: 'Visit Gospel Ministry', path: '/ministry' },
      whatsappUrl: waUrl,
    };
  }

  // 5. Order confirmation / status honesty guard
  if (/\b(confirm my order|is my order confirmed|track order|order status|mdk-)\b/.test(norm)) {
    return {
      text: `Order confirmations are processed personally by our team after payment verification. Once verified, your order status updates from Pending to Confirmed. For an immediate check, please message us on WhatsApp (${ctx.settings.phone}) with your MDK order reference.`,
      suggestedRoute: { label: 'View My Recent Orders', path: '/my-orders' },
      whatsappUrl: waUrl,
    };
  }

  // 6. Product lookup across live catalog (never invents prices!)
  const matchedProducts = ctx.products
    .filter((p) => p.active)
    .map((p) => {
      const hay = `${p.name} ${p.category} ${p.description}`;
      const score = overlapScore(tokens, hay.split(/\s+/));
      return { p, score };
    })
    .filter((x) => x.score >= 2)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  if (matchedProducts.length > 0 && /\b(price|cost|how much|buy|order|cake|chops|meat pie|puff puff|egg roll|fan|custard|product)\b/.test(norm)) {
    const lines = matchedProducts.map(({ p }) => {
      const priceStr =
        p.price > 0
          ? `${formatNaira(p.discountPrice && p.discountPrice > 0 ? p.discountPrice : p.price)}`
          : 'Custom Quote on Request';
      return `• ${p.name} (${p.category}): ${priceStr} — Min qty: ${p.minOrderQty}${p.preparationTime ? `, Prep: ${p.preparationTime}` : ''}`;
    });
    return {
      text: `Here are the matching items from our store:\n${lines.join('\n')}\n\nYou can add items directly to your Cart and complete checkout effortlessly.`,
      suggestedRoute: { label: 'Open Online Shop', path: '/shop' },
      whatsappUrl: waUrl,
    };
  }

  // 7. Specific service intents
  if (/\b(decor|decoration|wedding|birthday|anniversary|conference|corporate|naming|graduation|venue)\b/.test(norm)) {
    return {
      text: `Miss Daily Kay provides bespoke Event Decoration for Weddings, Birthdays, Anniversaries, Church Programmes, Conferences, Corporate Events, Naming Ceremonies, and Graduations. Share your event date, venue, guest count, and preferred colours on our Booking or Quote Request page so we can prepare an official quotation.`,
      suggestedRoute: { label: 'Book an Event', path: '/booking' },
      whatsappUrl: waUrl,
    };
  }

  if (/\b(quote|quotation|estimate|invoice)\b/.test(norm)) {
    return {
      text: `You can request an itemized quotation for Event Decoration, multi-tier Cakes, bulk Small Chops, or Bridal Party Fan sets. Click below to fill out your event or bulk-order specifications, and our team will generate a formal PDF quotation.`,
      suggestedRoute: { label: 'Request a Quote', path: '/request-quote' },
      whatsappUrl: waUrl,
    };
  }

  if (/\b(pay|payment|transfer|bank|cash|deposit|balance|receipt)\b/.test(norm)) {
    return {
      text: `${ctx.settings.paymentInstructions}\n\nAll bank transfers and deposits are verified by our team before final receipts are issued.`,
      suggestedRoute: { label: 'View Policies', path: '/policies/booking' },
      whatsappUrl: waUrl,
    };
  }

  if (/\b(deliver|delivery|pickup|collect|location|hours|open|address)\b/.test(norm)) {
    const feeNote =
      ctx.settings.deliveryFee > 0
        ? `Standard delivery fee is ${formatNaira(ctx.settings.deliveryFee)} (subject to location).`
        : 'Delivery charges are confirmed per location at checkout or via WhatsApp.';
    return {
      text: `We support both Delivery and Pickup (${ctx.settings.openingHours}). ${feeNote} Location: ${ctx.settings.address}.`,
      suggestedRoute: { label: 'Delivery & Cancellation Policy', path: '/policies/delivery-cancellation' },
      whatsappUrl: waUrl,
    };
  }

  if (/\b(whatsapp|phone|call|contact|number)\b/.test(norm)) {
    return {
      text: `You can call or message Miss Daily Kay directly on ${ctx.settings.phone}. Use the button below to open WhatsApp with your message pre-filled.`,
      suggestedRoute: { label: 'Contact Page', path: '/contact' },
      whatsappUrl: waUrl,
    };
  }

  // 8. Admin-managed Knowledge Base & FAQs lookup
  let bestKb: AssistantKnowledgeRecord | null = null;
  let bestKbScore = 0;
  for (const k of ctx.knowledge) {
    if (!k.active || k.entryType === 'unanswered_question') continue;
    const score = overlapScore(tokens, [...(k.keywords || []), ...k.title.split(' ')]);
    if (score > bestKbScore) {
      bestKbScore = score;
      bestKb = k;
    }
  }
  if (bestKb && bestKbScore >= 2) {
    return {
      text: bestKb.response,
      suggestedRoute: bestKb.targetRoute
        ? { label: 'Open Recommended Page', path: bestKb.targetRoute }
        : undefined,
      whatsappUrl: waUrl,
    };
  }

  let bestFaq: FAQRecord | null = null;
  let bestFaqScore = 0;
  for (const faq of ctx.faqs) {
    if (!faq.active) continue;
    const score = overlapScore(tokens, [...(faq.keywords || []), ...faq.question.split(' ')]);
    if (score > bestFaqScore) {
      bestFaqScore = score;
      bestFaq = faq;
    }
  }
  if (bestFaq && bestFaqScore >= 2) {
    return {
      text: `${bestFaq.question}\n\n${bestFaq.answer}`,
      suggestedRoute: { label: 'View All FAQs', path: '/faq' },
      whatsappUrl: waUrl,
    };
  }

  // 9. Escalate unanswered query honestly
  return {
    text: `Thank you for reaching out! I want to make sure you receive accurate pricing and availability details for your exact request. You can send this enquiry directly to our team right here, or message us immediately on WhatsApp (${ctx.settings.phone}).`,
    whatsappUrl: waUrl,
    unansweredQuery: userMessage,
    offerEnquiryCapture: true,
    suggestedRoute: { label: 'Contact Miss Daily Kay', path: '/contact' },
  };
}
