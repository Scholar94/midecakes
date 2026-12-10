import {
  resolveAssetUrl,
  type AssistantKnowledgeRecord,
  type BusinessPolicy,
  type CategoryRecord,
  type FAQRecord,
  type GalleryItem,
  type Product,
  type ServiceRecord,
  type WebsiteSettings,
} from '../types';

export const BRAND_COLORS = {
  champagneGold: '#C9A35C',
  deepWine: '#581D32',
  warmIvory: '#FFF9F0',
  softCream: '#F4EBDD',
  roseGold: '#B98278',
  darkCharcoal: '#292323',
} as const;

export const GENERATED_IMAGES = {
  hero: resolveAssetUrl('/src/assets/images/hero_miss_daily_kay_1796895614752.jpg'),
  cake: resolveAssetUrl('/src/assets/images/product_celebration_cake_1796895614293.jpg'),
  smallChops: resolveAssetUrl('/src/assets/images/product_small_chops_1796895614172.jpg'),
  bridalFan: resolveAssetUrl('/src/assets/images/product_bridal_fan_1796895615317.jpg'),
  custard: resolveAssetUrl('/src/assets/images/product_custard_jar_1796895614190.jpg'),
  weddingDecor: resolveAssetUrl('/src/assets/images/gallery_wedding_decor_1796895615911.jpg'),
} as const;

export const DEFAULT_SETTINGS: WebsiteSettings = {
  businessName: 'MISS DAILY KAY',
  slogan: 'Creating Beautiful Moments, Delicious Experiences and Lasting Impressions.',
  heroHeadline: 'Creating Beautiful Moments, Delicious Experiences and Lasting Impressions.',
  heroDescription:
    'From breathtaking event decorations and beautifully crafted bridal hand fans to delicious cakes, small chops and homemade custard, Miss Daily Kay brings creativity, quality and excellence to every occasion.',
  heroImage: GENERATED_IMAGES.hero,
  announcementText: 'Now accepting event decoration bookings, custom celebration cakes, and bulk small chops enquiries across Nigeria.',
  announcementActive: true,
  phone: '08156751979',
  whatsapp: '2348156751979',
  email: '',
  address: 'Nigeria · Nationwide Event Styling & Delivery',
  openingHours: 'Monday – Saturday · 8:00 AM – 6:00 PM WAT',
  deliveryFee: 0,
  paymentInstructions:
    'Bank Transfer, Cash, or POS payments are confirmed upon verification. Please share your Order or Booking Reference via WhatsApp (08156751979) when confirming transfer.',
  aboutIntro:
    'Miss Daily Kay is a multifaceted creative, culinary, craftsmanship, educational, and ministry-driven brand in Nigeria dedicated to bringing warmth, elegance, and dependable quality to families, couples, institutions, and celebrations.',
  aboutBackground:
    'Combining creative event styling with freshly prepared celebration foods, bespoke bridal accessories, homemade custard production, configurable educational support, and purposeful Gospel ministry outreach, Miss Daily Kay serves every client with care and integrity.',
  mission:
    'To deliver quality products and exceptional creative services that bring joy, beauty and memorable experiences to every customer.',
  vision:
    'To build a trusted and recognised brand known for excellence in food production, event creativity, craftsmanship, education and positive community impact.',
  coreValues: [
    'Uncompromising Quality',
    'Creative Craftsmanship',
    'Customer-First Care',
    'Integrity & Punctuality',
    'Community & Ministry Impact',
  ],
  socialInstagram: '',
  socialFacebook: '',
  socialTikTok: '',
  socialYouTube: '',
  seoTitle: 'MISS DAILY KAY | Event Decoration, Cakes, Small Chops & Bridal Fans',
  seoDescription:
    'Official website and online store for MISS DAILY KAY in Nigeria: event decoration, celebration cakes, small chops, meat pies, puff puff, egg rolls, bridal hand fans, custard, education, and ministry.',
  seoKeywords:
    'Miss Daily Kay, Small chops, Cake baking, Event decoration, Bridal hand fans, Meat pie, Puff puff, Egg roll, Custard production, Wedding decoration, Event planning',
  activeLogoVariant: 'primary',
};

export const DEFAULT_CATEGORIES: CategoryRecord[] = [
  { id: 'cat_cakes', name: 'Cakes', slug: 'cakes', description: 'Wedding, birthday, anniversary, and custom celebration cakes.', sortOrder: 1, active: true },
  { id: 'cat_small_chops', name: 'Small Chops', slug: 'small-chops', description: 'Mixed trays, samosas, spring rolls, and event platters.', sortOrder: 2, active: true },
  { id: 'cat_meat_pies', name: 'Meat Pies', slug: 'meat-pies', description: 'Flaky, golden baked savoury meat pies.', sortOrder: 3, active: true },
  { id: 'cat_puff_puff', name: 'Puff Puff', slug: 'puff-puff', description: 'Soft, golden, freshly fried Nigerian puff puff.', sortOrder: 4, active: true },
  { id: 'cat_egg_rolls', name: 'Egg Rolls', slug: 'egg-rolls', description: 'Crispy golden dough wrapped around seasoned boiled eggs.', sortOrder: 5, active: true },
  { id: 'cat_bridal_fans', name: 'Bridal Fans', slug: 'bridal-fans', description: 'Handcrafted custom bridal and wedding party hand fans.', sortOrder: 6, active: true },
  { id: 'cat_custard', name: 'Custard', slug: 'custard', description: 'Homemade smooth custard in retail and bulk packaging.', sortOrder: 7, active: true },
  { id: 'cat_other', name: 'Other', slug: 'other', description: 'Additional bespoke items configured by Miss Daily Kay.', sortOrder: 8, active: true },
];

export const DEFAULT_SERVICES: ServiceRecord[] = [
  {
    id: 'srv_event_decoration',
    slug: 'event-decoration',
    categoryGroup: 'event_decoration',
    title: 'Event Decoration & Styling',
    summary: 'Bespoke venue styling for weddings, birthdays, anniversaries, church programmes, conferences, corporate events, naming ceremonies, and graduations.',
    description:
      'Every celebration deserves an unforgettable atmosphere. Miss Daily Kay transforms halls, sanctuaries, gardens, and reception venues with cohesive colour palettes, floral installations, luxury table settings, stage backdrops, and lighting tailored to your event size and theme.',
    image: GENERATED_IMAGES.weddingDecor,
    packages: [
      { name: 'Intimate Celebration Styling', summary: 'Backdrop, cake table, floral accents, and coordinated linens for small gatherings.', priceLabel: 'Quote on Request' },
      { name: 'Grand Wedding & Reception Styling', summary: 'Full venue draping, floral arches, aisle styling, bridal stage, and table centrepieces.', priceLabel: 'Quote on Request' },
      { name: 'Church, Conference & Corporate Setup', summary: 'Dignified stage styling, podium florals, welcome signage, and seating arrangement.', priceLabel: 'Quote on Request' },
    ],
    customisationOptions: ['Wedding', 'Birthday', 'Anniversary', 'Church Programme', 'Conference', 'Corporate Event', 'Naming Ceremony', 'Graduation', 'Custom Colour Palette'],
    active: true,
    featured: true,
    sortOrder: 1,
  },
  {
    id: 'srv_cake_baking',
    slug: 'cake-baking',
    categoryGroup: 'cake_baking',
    title: 'Artisan Cake Baking',
    summary: 'Custom birthday cakes, multi-tier wedding cakes, anniversary cakes, and celebration cakes baked fresh to your flavour and design specifications.',
    description:
      'Handcrafted celebration cakes combining rich, moist sponges with refined buttercream, fondant, or whipped cream finishes. Select your tiers, flavours, colours, and personalised inscription.',
    image: GENERATED_IMAGES.cake,
    packages: [
      { name: 'Single-Tier Celebration Cake', summary: 'Ideal for birthdays, graduations, and intimate family moments.', priceLabel: 'Set in Shop / Quote' },
      { name: 'Multi-Tier Wedding & Milestone Cake', summary: 'Architectural multi-tier centerpiece with custom floral or metallic finishes.', priceLabel: 'Quote on Request' },
    ],
    customisationOptions: ['Vanilla Bean', 'Rich Chocolate', 'Red Velvet', 'Fruit Cake', 'Coconut', 'Buttercream or Fondant', 'Personalised Message'],
    active: true,
    featured: true,
    sortOrder: 2,
  },
  {
    id: 'srv_small_chops',
    slug: 'small-chops',
    categoryGroup: 'small_chops',
    title: 'Small Chops & Savoury Pastries',
    summary: 'Fresh puff puff, meat pies, egg rolls, spring rolls, samosas, and mixed event platters prepared hygienically for personal cravings and bulk events.',
    description:
      'Crispy, golden, and richly seasoned small chops made fresh to order. Perfect for weddings, office meetings, church fellowships, birthday parties, and family weekend treats.',
    image: GENERATED_IMAGES.smallChops,
    packages: [
      { name: 'Individual & Family Packs', summary: 'Freshly prepared packs of puff puff, meat pies, egg rolls, and mixed bites.', priceLabel: 'Set in Shop / Quote' },
      { name: 'Event Bulk Platter Service', summary: 'Large-volume trays and event packs for 50 to 1,000+ guests.', priceLabel: 'Quote on Request' },
    ],
    customisationOptions: ['Puff Puff', 'Meat Pie', 'Egg Roll', 'Spring Rolls', 'Samosas', 'Peppered Gizzard/Protein Add-ons', 'Bulk Event Trays'],
    active: true,
    featured: true,
    sortOrder: 3,
  },
  {
    id: 'srv_bridal_fans',
    slug: 'bridal-hand-fans',
    categoryGroup: 'bridal_fans',
    title: 'Bespoke Bridal Hand Fans',
    summary: 'Handmade bridal fans, custom beaded & feathered fans, and coordinated wedding party sets crafted to match your attire.',
    description:
      'Each Miss Daily Kay bridal hand fan is carefully handcrafted with fine lace, feathers, pearls, stones, and embroidery to complement traditional engagements, white weddings, and bridesmaid ensembles.',
    image: GENERATED_IMAGES.bridalFan,
    packages: [
      { name: 'Signature Bride Hand Fan', summary: 'Custom colour palette with pearl, bead, or feather detailing.', priceLabel: 'Set in Shop / Quote' },
      { name: 'Bridal Train & Aso-Ebi Party Set', summary: 'Matching fan bundles for bridesmaids, mothers of the day, and wedding guests.', priceLabel: 'Quote on Request' },
    ],
    customisationOptions: ['Feather & Pearl', 'Beaded Lace', 'Champagne Gold & Wine', 'Custom Aso-Ebi Colour Match', 'Monogram Handle'],
    active: true,
    featured: true,
    sortOrder: 4,
  },
  {
    id: 'srv_custard',
    slug: 'custard',
    categoryGroup: 'custard',
    title: 'Homemade Custard Production',
    summary: 'Rich, smooth homemade custard packaged hygienically in retail jars, family tubs, and wholesale bulk quantities.',
    description:
      'Carefully formulated for velvety smoothness, rich aroma, and consistent quality for homes, schools, hospitality buyers, and gift hampers.',
    image: GENERATED_IMAGES.custard,
    packages: [
      { name: 'Home & Family Packs', summary: 'Sealed retail jars and pouches for everyday family enjoyment.', priceLabel: 'Set in Shop / Quote' },
      { name: 'Wholesale & Institutional Supply', summary: 'Bulk cartons and custom event souvenir packs.', priceLabel: 'Quote on Request' },
    ],
    customisationOptions: ['Classic Vanilla', 'Rich Creamy Blend', '500g / 1kg / Bulk Tubs', 'Event Souvenir Labelling'],
    active: true,
    featured: true,
    sortOrder: 5,
  },
  {
    id: 'srv_education',
    slug: 'education',
    categoryGroup: 'education',
    title: 'Educational Services',
    summary: 'Private lessons, academic support, tutorial services, educational consultation, and curated learning programmes.',
    description:
      'Structured academic guidance, private tutoring, and educational consultations designed to support learners with clarity, patience, and measurable progress.',
    packages: [
      { name: 'Private Lessons & Home Tutoring', summary: 'One-on-one structured learning support arranged by schedule.', priceLabel: 'Enquire for Availability' },
      { name: 'Academic Support & Tutorials', summary: 'Focused exam readiness and subject reinforcement.', priceLabel: 'Enquire for Availability' },
      { name: 'Educational Consultation & Resources', summary: 'Study planning and curated learning guidance.', priceLabel: 'Enquire for Availability' },
    ],
    customisationOptions: ['Private Lessons', 'Academic Support', 'Tutorial Services', 'Educational Consultation', 'Learning Resources'],
    active: false, // STRICTLY inactive until admin activates it per §5.F
    featured: false,
    sortOrder: 6,
  },
  {
    id: 'srv_ministry',
    slug: 'ministry',
    categoryGroup: 'ministry',
    title: 'Gospel Ministry',
    summary: 'Dedicated Gospel outreach, teachings, programmes, sermon resources, and fellowship enquiries — kept distinct from commercial commerce.',
    description:
      'Sharing the message of Christ through teaching, outreach programmes, prayer gatherings, and community encouragement. Ministry resources and programme invitations are offered freely and managed separately from our commercial store.',
    packages: [
      { name: 'Gospel Messages & Teachings', summary: 'Written devotionals, teaching outlines, and scripture reflections.', priceLabel: 'Ministry Outreach' },
      { name: 'Fellowship & Programme Invitations', summary: 'Church outreach, youth fellowships, and community programmes.', priceLabel: 'Ministry Enquiry' },
    ],
    customisationOptions: ['Gospel Teaching', 'Youth & Campus Outreach', 'Church Programme', 'Prayer & Encouragement'],
    active: true,
    featured: false,
    sortOrder: 7,
  },
];

/**
 * Starter catalogue templates: Prices are intentionally 0 ("Price Set by Owner / Request Quote")
 * per prompt rule §6: "Do not invent actual prices. The owner must control all pricing."
 */
export const STARTER_PRODUCTS: Omit<Product, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'prod_custom_celebration_cake',
    name: 'Signature Celebration Cake (Custom Order)',
    description: 'Freshly baked multi-flavour celebration cake finished in buttercream or fondant. Configure your size, flavour, colours, and custom inscription.',
    category: 'Cakes',
    mainImage: GENERATED_IMAGES.cake,
    additionalImages: [GENERATED_IMAGES.hero],
    price: 0,
    variations: ['Vanilla Bean', 'Rich Chocolate', 'Red Velvet', 'Fruit Cake'],
    sizes: ['6-inch', '8-inch', '10-inch', '2-Tier', '3-Tier'],
    stockQuantity: 25,
    stockStatus: 'made_to_order',
    preparationTime: '48–72 hours notice',
    minOrderQty: 1,
    allowCustomisation: true,
    featured: true,
    active: true,
  },
  {
    id: 'prod_mixed_small_chops',
    name: 'Mixed Small Chops Platter',
    description: 'Assorted freshly made puff puff, samosas, spring rolls, and meat pies prepared for parties, meetings, and celebrations.',
    category: 'Small Chops',
    mainImage: GENERATED_IMAGES.smallChops,
    additionalImages: [],
    price: 0,
    variations: ['Standard Mix', 'Deluxe Protein Mix', 'Vegetarian Mix'],
    sizes: ['Single Pack', 'Box of 25', 'Event Tray (50+)', 'Bulk Catering'],
    stockQuantity: 40,
    stockStatus: 'made_to_order',
    preparationTime: '24 hours notice',
    minOrderQty: 1,
    allowCustomisation: true,
    featured: true,
    active: true,
  },
  {
    id: 'prod_flaky_meat_pie',
    name: 'Golden Flaky Meat Pies',
    description: 'Rich, buttery shortcrust pastry filled with seasoned minced beef, potatoes, and carrots baked golden brown.',
    category: 'Meat Pies',
    mainImage: GENERATED_IMAGES.smallChops,
    additionalImages: [],
    price: 0,
    variations: ['Classic Beef', 'Spicy Beef'],
    sizes: ['Pack of 6', 'Pack of 12', 'Bulk Tray (30+)'],
    stockQuantity: 60,
    stockStatus: 'in_stock',
    preparationTime: 'Same day / 24 hours',
    minOrderQty: 1,
    allowCustomisation: true,
    featured: true,
    active: true,
  },
  {
    id: 'prod_golden_puff_puff',
    name: 'Fresh Golden Puff Puff',
    description: 'Soft, airy, lightly sweetened Nigerian puff puff fried fresh to order.',
    category: 'Puff Puff',
    mainImage: GENERATED_IMAGES.smallChops,
    additionalImages: [],
    price: 0,
    variations: ['Classic', 'Spiced Pepper', 'Cinnamon Sugar'],
    sizes: ['Small Pack', 'Party Bowl', 'Bulk Event Batch'],
    stockQuantity: 80,
    stockStatus: 'in_stock',
    preparationTime: 'Same day',
    minOrderQty: 1,
    allowCustomisation: true,
    featured: false,
    active: true,
  },
  {
    id: 'prod_crispy_egg_roll',
    name: 'Savory Nigerian Egg Rolls',
    description: 'Golden fried dough wrapped snugly around seasoned boiled eggs for breakfast, events, and snack packs.',
    category: 'Egg Rolls',
    mainImage: GENERATED_IMAGES.smallChops,
    additionalImages: [],
    price: 0,
    variations: ['Standard', 'Extra Spiced'],
    sizes: ['Pack of 6', 'Pack of 12', 'Bulk Box'],
    stockQuantity: 50,
    stockStatus: 'in_stock',
    preparationTime: 'Same day / 24 hours',
    minOrderQty: 1,
    allowCustomisation: false,
    featured: false,
    active: true,
  },
  {
    id: 'prod_handmade_bridal_fan',
    name: 'Handcrafted Luxury Bridal Hand Fan',
    description: 'Artisanal beaded and feathered bridal hand fan crafted to match your wedding colours and attire.',
    category: 'Bridal Fans',
    mainImage: GENERATED_IMAGES.bridalFan,
    additionalImages: [],
    price: 0,
    variations: ['Champagne & Wine', 'Ivory & Pearl', 'Custom Aso-Ebi Match'],
    sizes: ['Bride Standard', 'Bride Grand', 'Bridal Party Set (5+)'],
    stockQuantity: 15,
    stockStatus: 'made_to_order',
    preparationTime: '5–7 working days',
    minOrderQty: 1,
    allowCustomisation: true,
    featured: true,
    active: true,
  },
  {
    id: 'prod_homemade_custard',
    name: 'Artisanal Homemade Vanilla Custard',
    description: 'Smooth, rich, freshly produced homemade custard packaged cleanly for family kitchens and bulk distribution.',
    category: 'Custard',
    mainImage: GENERATED_IMAGES.custard,
    additionalImages: [],
    price: 0,
    variations: ['Classic Vanilla', 'Extra Creamy'],
    sizes: ['500g Jar', '1kg Family Tub', '5kg Bulk Pack'],
    stockQuantity: 35,
    stockStatus: 'in_stock',
    preparationTime: 'Ready for dispatch / 24 hours',
    minOrderQty: 1,
    allowCustomisation: false,
    featured: true,
    active: true,
  },
];

export const DEFAULT_GALLERY: Omit<GalleryItem, 'createdAt'>[] = [
  {
    id: 'gal_hero_banquet',
    title: 'Champagne & Wine Celebration Table',
    caption: 'Champagne gold floral arches, deep wine drapery, and celebration centrepieces.',
    category: 'Event Decorations',
    imageUrl: GENERATED_IMAGES.hero,
    sourceType: 'editorial_concept',
    featured: true,
    sortOrder: 1,
  },
  {
    id: 'gal_wedding_hall',
    title: 'Grand Wedding Reception Styling',
    caption: 'Luxury reception table settings with burgundy florals and gold seating accents.',
    category: 'Wedding Decorations',
    imageUrl: GENERATED_IMAGES.weddingDecor,
    sourceType: 'editorial_concept',
    featured: true,
    sortOrder: 2,
  },
  {
    id: 'gal_tiered_cake',
    title: 'Multi-Tier Champagne & Wine Cake',
    caption: 'Handcrafted tiered celebration cake with sugar florals and edible gold detailing.',
    category: 'Cakes',
    imageUrl: GENERATED_IMAGES.cake,
    sourceType: 'editorial_concept',
    featured: true,
    sortOrder: 3,
  },
  {
    id: 'gal_small_chops',
    title: 'Assorted Small Chops & Pastries Platter',
    caption: 'Freshly prepared puff puff, flaky meat pies, egg rolls, samosas, and spring rolls.',
    category: 'Small Chops',
    imageUrl: GENERATED_IMAGES.smallChops,
    sourceType: 'editorial_concept',
    featured: true,
    sortOrder: 4,
  },
  {
    id: 'gal_bridal_fan',
    title: 'Beaded Burgundy & Gold Bridal Hand Fan',
    caption: 'Custom pearl-trimmed lace and feather bridal hand fan crafted to match attire.',
    category: 'Bridal Fans',
    imageUrl: GENERATED_IMAGES.bridalFan,
    sourceType: 'editorial_concept',
    featured: true,
    sortOrder: 5,
  },
  {
    id: 'gal_custard_jars',
    title: 'Artisanal Homemade Vanilla Custard',
    caption: 'Sealed homemade vanilla custard jars prepared for family kitchens and bulk orders.',
    category: 'Custard',
    imageUrl: GENERATED_IMAGES.custard,
    sourceType: 'editorial_concept',
    featured: true,
    sortOrder: 6,
  },
];

export const DEFAULT_FAQS: FAQRecord[] = [
  {
    id: 'faq_1',
    question: 'How do I place an order or request a quote?',
    answer:
      'Browse our Shop, add your preferred items (with size, flavour, or custom instructions) to your cart, and submit your order seamlessly. For custom orders and event packages, our team confirms exact Naira pricing via WhatsApp or phone (08156751979).',
    category: 'Ordering',
    keywords: ['order', 'price', 'how to buy', 'checkout', 'quote'],
    active: true,
    sortOrder: 1,
  },
  {
    id: 'faq_2',
    question: 'How far in advance should I book Event Decoration or Wedding Cakes?',
    answer:
      'For weddings, conferences, and multi-tier cakes, we recommend booking 2 to 6 weeks in advance so we can reserve your event date on our calendar and prepare a tailored quotation.',
    category: 'Bookings',
    keywords: ['book', 'advance', 'wedding', 'event', 'date', 'decoration'],
    active: true,
    sortOrder: 2,
  },
  {
    id: 'faq_3',
    question: 'Do you handle bulk orders for Small Chops, Meat Pies, Puff Puff, Egg Rolls, and Custard?',
    answer:
      'Yes! We prepare fresh bulk trays and wholesale packages for parties, church programmes, corporate events, schools, and family celebrations.',
    category: 'Small Chops & Food',
    keywords: ['bulk', 'small chops', 'meat pie', 'puff puff', 'egg roll', 'custard', 'party'],
    active: true,
    sortOrder: 3,
  },
  {
    id: 'faq_4',
    question: 'Can Bridal Hand Fans be customised to match my Aso-Ebi or wedding colours?',
    answer:
      'Yes. Our handmade bridal hand fans can be tailored with specific colour combinations, lace, pearls, stones, and feathers for both brides and bridal trains.',
    category: 'Bridal Fans',
    keywords: ['bridal fan', 'hand fan', 'aso ebi', 'colour', 'custom'],
    active: true,
    sortOrder: 4,
  },
  {
    id: 'faq_5',
    question: 'How are payments confirmed?',
    answer:
      'We accept Bank Transfers, Cash, and POS arrangements. All bank transfers are verified directly before an order or event booking is marked Confirmed, with official receipts issued.',
    category: 'Payments',
    keywords: ['payment', 'transfer', 'cash', 'deposit', 'receipt'],
    active: true,
    sortOrder: 5,
  },
  {
    id: 'faq_6',
    question: 'How are Educational Services and Gospel Ministry structured?',
    answer:
      'Educational services and Gospel Ministry outreach operate as dedicated divisions separate from our commercial online store.',
    category: 'Education & Ministry',
    keywords: ['education', 'lessons', 'tutorial', 'ministry', 'gospel', 'church'],
    active: true,
    sortOrder: 6,
  },
];

export const DEFAULT_ASSISTANT_KNOWLEDGE: AssistantKnowledgeRecord[] = [
  {
    id: 'ak_greeting',
    entryType: 'greeting',
    title: 'Welcome Greeting',
    keywords: ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening'],
    response:
      'Welcome to MISS DAILY KAY! I can help you explore our Event Decoration, Cakes, Small Chops (Meat Pies, Puff Puff, Egg Rolls), Bridal Hand Fans, Homemade Custard, Educational Services, or Gospel Ministry, check event date availability, or help you submit an enquiry. How may I assist you today?',
    active: true,
  },
  {
    id: 'ak_whatsapp',
    entryType: 'service_guide',
    title: 'Direct Phone & WhatsApp',
    keywords: ['whatsapp', 'phone', 'call', 'number', 'contact', 'reach'],
    response:
      'You can reach Miss Daily Kay directly on 08156751979 or chat on WhatsApp at https://wa.me/2348156751979.',
    targetRoute: '/contact',
    active: true,
  },
  {
    id: 'ak_delivery',
    entryType: 'policy_summary',
    title: 'Delivery & Pickup Arrangements',
    keywords: ['delivery', 'pickup', 'collect', 'shipping', 'dispatch', 'location'],
    response:
      'Both Delivery and Pickup options are available at Checkout. Delivery charges and dispatch times are confirmed for your location.',
    targetRoute: '/policies/delivery-cancellation',
    active: true,
  },
];

export const DEFAULT_POLICIES: BusinessPolicy[] = [
  {
    id: 'policy_privacy',
    policyKey: 'privacy',
    title: 'Privacy Policy',
    content:
      'MISS DAILY KAY respects your privacy. Information submitted during checkout, event booking, quotation requests, or enquiries (such as your name, phone number, WhatsApp number, optional email, and delivery address) is used solely to process your orders, prepare quotations, and coordinate your requested services. Customer records are protected by strict access controls and are never sold or shared publicly.',
  },
  {
    id: 'policy_terms',
    policyKey: 'terms',
    title: 'Terms and Conditions',
    content:
      'All orders, custom cakes, small chops trays, bridal fans, custard packs, and event decoration bookings are confirmed once reviewed and verified by MISS DAILY KAY. Prices are listed in Nigerian Naira (₦) or provided by bespoke quotation. Customised food and handmade craft items require accurate specifications prior to production.',
  },
  {
    id: 'policy_booking',
    policyKey: 'booking',
    title: 'Event Booking Policy',
    content:
      'Submitting an event booking request initiates an availability check and quotation review. An event date is formally reserved on our calendar once your quotation is agreed and the required booking deposit is verified.',
  },
  {
    id: 'policy_cancellation',
    policyKey: 'cancellation',
    title: 'Cancellation Policy',
    content:
      'For custom baked cakes, small chops, bespoke bridal fans, and event decorations, cancellations or date adjustments must be communicated promptly via 08156751979. Costs already incurred for sourced materials or perishable preparation may be deducted from deposits as outlined in your confirmed quotation.',
  },
  {
    id: 'policy_delivery',
    policyKey: 'delivery',
    title: 'Delivery Policy',
    content:
      'Customers may select Delivery or Pickup during checkout. Delivery charges depend on location and order volume. Please ensure a reachable phone and WhatsApp number (and accurate venue/delivery address) for smooth dispatch coordination.',
  },
  {
    id: 'policy_refund',
    policyKey: 'refund',
    title: 'Refund Policy',
    content:
      'Because food items and custom event/bridal crafts are made fresh to specification, refunds are handled on a case-by-case basis if an order cannot be fulfilled as confirmed. Any verified refund is documented with an official payment record.',
  },
];
