import { BrandCommitment, Product, PromoBanner } from '../types/commerce';

export const BRAND_IMAGES = {
  logo: '/assets/aistudio/image_1ed2b1bc.png',
  sweets: '/src/assets/images/sweets_collection_showcase_1796632100710.jpg',
  savouries: '/src/assets/images/savouries_collection_showcase_1796632100877.jpg',
  podis: '/src/assets/images/podis_collection_showcase_1796632101135.jpg',
  gifts: '/src/assets/images/festive_gift_hamper_1796632101922.jpg',
  kitchen: '/src/assets/images/traditional_kitchen_story_1796632103019.jpg',
  dryFruitAriselu: '/src/assets/images/dry_fruit_ariselu_hero_1796632101965.jpg',
} as const;

export const INITIAL_COMMITMENTS: BrandCommitment[] = [
  {
    id: 'no-palm-oil',
    title: 'No Palm Oil',
    subtitle: 'Crafted using traditional home-kitchen cooking mediums rather than industrial palm oil blends.',
    editableNote: 'Commitment verified per batch specification',
  },
  {
    id: 'no-preservatives',
    title: 'No Preservatives',
    subtitle: 'Prepared in small batches for authentic homemade freshness without chemical preservatives.',
    editableNote: 'Commitment verified per batch specification',
  },
  {
    id: 'no-added-colours',
    title: 'No Added Food Colours',
    subtitle: 'Natural golden, terracotta, and roasted hues derived solely from authentic ingredients.',
    editableNote: 'Commitment verified per batch specification',
  },
  {
    id: 'no-unwanted-chemicals',
    title: 'No Unwanted Chemicals',
    subtitle: 'Pure, straightforward pantry staples thoughtfully prepared and sealed in food-safe packaging.',
    editableNote: 'Commitment verified per batch specification',
  },
];

export const INITIAL_BANNERS: PromoBanner[] = [
  {
    id: 'welcome-banner',
    text: 'Handmade in small batches · Order directly via WhatsApp or Phone at +91 96663 52299',
    active: true,
  },
];

function makeProduct(
  partial: Omit<
    Product,
    | 'priceInr'
    | 'packSizes'
    | 'stock'
    | 'ingredients'
    | 'allergens'
    | 'shelfLife'
    | 'storageInstructions'
    | 'isAvailable'
  > &
    Partial<Product>
): Product {
  return {
    priceInr: null,
    packSizes: [{ label: 'Enquire for Pack Sizes', priceInr: null }],
    stock: null,
    ingredients: null,
    allergens: null,
    shelfLife: null,
    storageInstructions: null,
    isAvailable: true,
    ...partial,
  };
}

export const SEED_PRODUCTS: Product[] = [
  // ==========================================
  // CATEGORY A: TRADITIONAL SWEETS (17 ITEMS)
  // ==========================================
  makeProduct({
    id: 'sweet-besan-laddu',
    slug: 'besan-laddu',
    name: 'Besan Laddu',
    category: 'sweets',
    categoryLabel: 'Traditional Sweets',
    shortDescription: 'Slow-roasted gram flour spheres rich with aromatic ghee and traditional warmth.',
    description:
      'Hand-rolled golden Besan Laddu prepared in small batches for a melt-in-mouth texture and comforting homemade richness.',
    images: [BRAND_IMAGES.sweets],
    visualType: 'laddu-gold',
    accentHex: '#E0A12B',
    featured: true,
  }),
  makeProduct({
    id: 'sweet-boondi-laddu',
    slug: 'boondi-laddu',
    name: 'Boondi Laddu',
    category: 'sweets',
    categoryLabel: 'Traditional Sweets',
    shortDescription: 'Delicate golden gram-flour pearls steeped in fragrant syrup and shaped by hand.',
    description:
      'Festive Boondi Laddu featuring tender golden droplets folded together for celebratory occasions and family gatherings.',
    images: [BRAND_IMAGES.sweets],
    visualType: 'laddu-boondi',
    accentHex: '#D96B1B',
    featured: true,
  }),
  makeProduct({
    id: 'sweet-dry-fruit-laddu',
    slug: 'dry-fruit-laddu',
    name: 'Dry Fruit Laddu',
    category: 'sweets',
    categoryLabel: 'Traditional Sweets',
    shortDescription: 'Wholesome assortment of roasted nuts and dried fruits pressed into nourishing laddus.',
    description:
      'A rich, textured confection bringing together crunchy dry fruits and natural sweetness in every satisfying bite.',
    images: [BRAND_IMAGES.dryFruitAriselu],
    visualType: 'laddu-dryfruit',
    accentHex: '#8C5832',
    featured: true,
  }),
  makeProduct({
    id: 'sweet-nuvvula-laddu',
    slug: 'nuvvula-laddu',
    name: 'Nuvvula Laddu',
    category: 'sweets',
    categoryLabel: 'Traditional Sweets',
    shortDescription: 'Toasted sesame seed spheres bound with traditional jaggery warmth.',
    description:
      'Classic South Indian Nuvvula Laddu celebrating the nutty aroma of roasted sesame seeds in a timeless homemade sweet.',
    images: [BRAND_IMAGES.dryFruitAriselu],
    visualType: 'laddu-sesame',
    accentHex: '#7A5438',
    featured: false,
  }),
  makeProduct({
    id: 'sweet-murmura-laddu',
    slug: 'murmura-laddu',
    name: 'Murmura Laddu',
    category: 'sweets',
    categoryLabel: 'Traditional Sweets',
    shortDescription: 'Crisp puffed rice balls lightly glazed for an airy, nostalgic crunch.',
    description:
      'Light and crisp Murmura Laddu cherished across generations for its gentle sweetness and delightful crunch.',
    images: [BRAND_IMAGES.sweets],
    visualType: 'laddu-murmura',
    accentHex: '#D8A85B',
    featured: false,
  }),
  makeProduct({
    id: 'sweet-ragi-laddu',
    slug: 'ragi-laddu',
    name: 'Ragi Laddu',
    category: 'sweets',
    categoryLabel: 'Traditional Sweets',
    shortDescription: 'Earthy finger-millet laddus crafted for wholesome homemade indulgence.',
    description:
      'Traditional Ragi Laddu blending roasted finger millet richness with comforting kitchen-crafted warmth.',
    images: [BRAND_IMAGES.dryFruitAriselu],
    visualType: 'laddu-ragi',
    accentHex: '#6E3B2B',
    featured: false,
  }),
  makeProduct({
    id: 'sweet-boondi-achu',
    slug: 'boondi-achu',
    name: 'Boondi Achu',
    category: 'sweets',
    categoryLabel: 'Traditional Sweets',
    shortDescription: 'Traditional pressed sweet boondi squares with crisp caramelized edges.',
    description:
      'Cut into neat heritage squares, Boondi Achu pairs delicate boondi pearls with a pleasant, firm bite.',
    images: [BRAND_IMAGES.sweets],
    visualType: 'square-sweet',
    accentHex: '#C97B23',
    featured: false,
  }),
  makeProduct({
    id: 'sweet-palli-chikki',
    slug: 'palli-chikki',
    name: 'Palli Chikki',
    category: 'sweets',
    categoryLabel: 'Traditional Sweets',
    shortDescription: 'Crunchy roasted peanut brittle set in glossy golden caramel.',
    description:
      'Classic Palli Chikki made with crisp roasted peanuts and rich caramelized sweetness for an unmistakable snap.',
    images: [BRAND_IMAGES.sweets],
    visualType: 'chikki',
    accentHex: '#B66322',
    featured: true,
  }),
  makeProduct({
    id: 'sweet-kaja',
    slug: 'kaja',
    name: 'Kaja',
    category: 'sweets',
    categoryLabel: 'Traditional Sweets',
    shortDescription: 'Layered flaky pastry ribbons bathed in delicate sweet syrup.',
    description:
      'Authentic Andhra-style layered Kaja offering crisp golden folds with a luscious, balanced finish.',
    images: [BRAND_IMAGES.sweets],
    visualType: 'kaja',
    accentHex: '#C98A3A',
    featured: false,
  }),
  makeProduct({
    id: 'sweet-bellam-gavvalu',
    slug: 'bellam-gavvalu',
    name: 'Bellam Gavvalu',
    category: 'sweets',
    categoryLabel: 'Traditional Sweets',
    shortDescription: 'Shell-shaped crispy bites coated in deep, rich jaggery glaze.',
    description:
      'Traditional hand-rolled Bellam Gavvalu shells loved for their ridged crunch and comforting jaggery coating.',
    images: [BRAND_IMAGES.dryFruitAriselu],
    visualType: 'gavvalu',
    accentHex: '#9D4C1E',
    featured: true,
  }),
  makeProduct({
    id: 'sweet-mysore-pak',
    slug: 'mysore-pak',
    name: 'Mysore Pak',
    category: 'sweets',
    categoryLabel: 'Traditional Sweets',
    shortDescription: 'Royal South Indian gram-flour fudge with rich, crumbly golden warmth.',
    description:
      'Celebrated across South India, our homemade Mysore Pak balances delicate porosity and rich, comforting aroma.',
    images: [BRAND_IMAGES.sweets],
    visualType: 'square-sweet',
    accentHex: '#E6AA2E',
    featured: true,
  }),
  makeProduct({
    id: 'sweet-rose-cookies',
    slug: 'rose-cookies',
    name: 'Rose Cookies',
    category: 'sweets',
    categoryLabel: 'Traditional Sweets',
    shortDescription: 'Lacy floral-molded crisp cookies with delicate festive sweetness.',
    description:
      'Crafted using traditional flower-shaped irons, Rose Cookies deliver a light, crisp snap in every petal.',
    images: [BRAND_IMAGES.sweets],
    visualType: 'rose-cookie',
    accentHex: '#D89A4E',
    featured: false,
  }),
  makeProduct({
    id: 'sweet-shakarpara',
    slug: 'shakarpara',
    name: 'Shakarpara',
    category: 'sweets',
    categoryLabel: 'Traditional Sweets',
    shortDescription: 'Bite-sized golden diamond crisps dusted in subtle sweetness.',
    description:
      'Timeless tea-time Shakarpara diamonds baked/fried to crisp perfection for effortless snacking and sharing.',
    images: [BRAND_IMAGES.sweets],
    visualType: 'diamond-sweet',
    accentHex: '#CFA052',
    featured: false,
  }),
  makeProduct({
    id: 'sweet-chalimidi',
    slug: 'chalimidi',
    name: 'Chalimidi',
    category: 'sweets',
    categoryLabel: 'Traditional Sweets',
    shortDescription: 'Soft, fragrant traditional rice-flour sweet cherished for auspicious occasions.',
    description:
      'Prepared in the authentic homestyle tradition, Chalimidi carries gentle cardamom warmth and heritage pride.',
    images: [BRAND_IMAGES.dryFruitAriselu],
    visualType: 'chalimidi',
    accentHex: '#D7AD68',
    featured: false,
  }),
  makeProduct({
    id: 'sweet-ariselu',
    slug: 'ariselu',
    name: 'Ariselu',
    category: 'sweets',
    categoryLabel: 'Traditional Sweets',
    shortDescription: 'Golden festive discs kissed with sesame seeds and rich jaggery depth.',
    description:
      'A quintessential Sankranti & festive delicacy—tender inside, gently crisp outside, and topped with toasted sesame.',
    images: [BRAND_IMAGES.sweets],
    visualType: 'ariselu',
    accentHex: '#B66323',
    featured: true,
  }),
  makeProduct({
    id: 'sweet-sunnundalu-sugar',
    slug: 'sunnundalu-sugar',
    name: 'Sunnundalu (Sugar)',
    category: 'sweets',
    categoryLabel: 'Traditional Sweets',
    shortDescription: 'Velvety roasted urad-dal laddus finished with fine sugar sweetness.',
    description:
      'Nutty, aromatic Sunnundalu crafted from slow-roasted urad dal and delicately sweetened with sugar.',
    images: [BRAND_IMAGES.dryFruitAriselu],
    visualType: 'sunnundalu',
    accentHex: '#C79B56',
    featured: false,
  }),
  makeProduct({
    id: 'sweet-sunnundalu-bellam',
    slug: 'sunnundalu-bellam',
    name: 'Sunnundalu (Bellam)',
    category: 'sweets',
    categoryLabel: 'Traditional Sweets',
    shortDescription: 'Wholesome roasted urad-dal laddus enriched with traditional jaggery.',
    description:
      'Rich, earthy Bellam Sunnundalu bringing together roasted black gram and warm jaggery in a beloved family favourite.',
    images: [BRAND_IMAGES.dryFruitAriselu],
    visualType: 'sunnundalu',
    accentHex: '#A87439',
    featured: true,
  }),

  // ==========================================
  // CATEGORY B: CRISPY SAVOURIES (8 ITEMS)
  // ==========================================
  makeProduct({
    id: 'savoury-minapa-muruku',
    slug: 'minapa-muruku',
    name: 'Minapa Muruku',
    category: 'savouries',
    categoryLabel: 'Crispy Savouries',
    shortDescription: 'Hand-piped golden spirals bursting with roasted urad crunch.',
    description:
      'Classic South Indian Minapa Muruku spun into crisp concentric spirals for irresistible tea-time crunch.',
    images: [BRAND_IMAGES.savouries],
    visualType: 'muruku-spiral',
    accentHex: '#D58F32',
    featured: true,
  }),
  makeProduct({
    id: 'savoury-ribbon-muruku',
    slug: 'ribbon-muruku',
    name: 'Ribbon Muruku',
    category: 'savouries',
    categoryLabel: 'Crispy Savouries',
    shortDescription: 'Broad, flaky golden savoury ribbons with mild spice warmth.',
    description:
      'Crisp and airy Ribbon Muruku (Ribbon Pakoda) made for joyful snacking alongside hot filter coffee or chai.',
    images: [BRAND_IMAGES.savouries],
    visualType: 'muruku-ribbon',
    accentHex: '#DE9F3E',
    featured: true,
  }),
  makeProduct({
    id: 'savoury-butter-muruku',
    slug: 'butter-muruku',
    name: 'Butter Muruku',
    category: 'savouries',
    categoryLabel: 'Crispy Savouries',
    shortDescription: 'Light, melt-in-mouth crunchy twists infused with creamy butter richness.',
    description:
      'Delicately crisp Butter Muruku loved by children and adults alike for its gentle, buttery snap.',
    images: [BRAND_IMAGES.savouries],
    visualType: 'muruku-spiral',
    accentHex: '#E5B24C',
    featured: false,
  }),
  makeProduct({
    id: 'savoury-chegodilu',
    slug: 'chegodilu',
    name: 'Chegodilu',
    category: 'savouries',
    categoryLabel: 'Crispy Savouries',
    shortDescription: 'Crunchy spiced rings crafted in traditional Andhra style.',
    description:
      'Hand-shaped golden Chegodilu rings offering an addictive, audible crunch and subtle aromatic spice.',
    images: [BRAND_IMAGES.savouries],
    visualType: 'chegodilu',
    accentHex: '#CC6A28',
    featured: true,
  }),
  makeProduct({
    id: 'savoury-pappu-chekkalu',
    slug: 'pappu-chekkalu',
    name: 'Pappu Chekkalu',
    category: 'savouries',
    categoryLabel: 'Crispy Savouries',
    shortDescription: 'Crisp savoury rice crackers studded with lentils and curry leaves.',
    description:
      'Flattened golden Pappu Chekkalu discs bursting with crunchy chana dal bites and fragrant home spices.',
    images: [BRAND_IMAGES.savouries],
    visualType: 'chekkalu',
    accentHex: '#C88D38',
    featured: true,
  }),
  makeProduct({
    id: 'savoury-namakpara',
    slug: 'namakpara',
    name: 'Namakpara',
    category: 'savouries',
    categoryLabel: 'Crispy Savouries',
    shortDescription: 'Flaky, lightly salted diamond crisps with delicate carom aroma.',
    description:
      'Timeless crispy Namakpara strips fried golden for a clean, savoury crunch at any hour.',
    images: [BRAND_IMAGES.savouries],
    visualType: 'namakpara',
    accentHex: '#D1A054',
    featured: false,
  }),
  makeProduct({
    id: 'savoury-mixture',
    slug: 'mixture',
    name: 'Mixture',
    category: 'savouries',
    categoryLabel: 'Crispy Savouries',
    shortDescription: 'Vibrant South Indian medley of crisp sev, boondi, nuts, and curry leaves.',
    description:
      'A richly layered homemade Mixture combining crunchy strands, roasted peanuts, and aromatic tempered spices.',
    images: [BRAND_IMAGES.savouries],
    visualType: 'mixture',
    accentHex: '#C97829',
    featured: true,
  }),
  makeProduct({
    id: 'savoury-karaboondhi',
    slug: 'karaboondhi',
    name: 'Karaboondhi',
    category: 'savouries',
    categoryLabel: 'Crispy Savouries',
    shortDescription: 'Crunchy spiced gram-flour pearls tossed with aromatic curry leaves.',
    description:
      'Crisp golden Karaboondhi seasoned gently for snacking straight from the jar or pairing with traditional meals.',
    images: [BRAND_IMAGES.savouries],
    visualType: 'karaboondhi',
    accentHex: '#C45B24',
    featured: false,
  }),

  // ==========================================
  // CATEGORY C: AUTHENTIC PODIS (7 ITEMS)
  // ==========================================
  makeProduct({
    id: 'podi-idly-podi',
    slug: 'idly-podi',
    name: 'Idly Podi',
    category: 'podis',
    categoryLabel: 'Authentic Podis',
    shortDescription: 'Coarse, aromatic lentil and chilli powder crafted for hot idlis and dosas.',
    description:
      'Classic South Indian Idly Podi roasted slowly to unlock deep, smoky warmth—best paired with warm ghee or sesame oil.',
    images: [BRAND_IMAGES.podis],
    visualType: 'podi-red',
    accentHex: '#B63E22',
    featured: true,
  }),
  makeProduct({
    id: 'podi-kandhi-podi',
    slug: 'kandhi-podi',
    name: 'Kandhi Podi',
    category: 'podis',
    categoryLabel: 'Authentic Podis',
    shortDescription: 'Hearty golden roasted toor-dal spice powder for steamed rice and ghee.',
    description:
      'Beloved Andhra-style Kandhi Podi milled from roasted lentils for comforting homestyle warmth over hot rice.',
    images: [BRAND_IMAGES.podis],
    visualType: 'podi-gold',
    accentHex: '#D89626',
    featured: true,
  }),
  makeProduct({
    id: 'podi-karivepaku-podi',
    slug: 'karivepaku-podi',
    name: 'Karivepaku Podi',
    category: 'podis',
    categoryLabel: 'Authentic Podis',
    shortDescription: 'Fragrant, deep-green curry leaf spice blend rich with toasted aroma.',
    description:
      'Vibrant Karivepaku Podi capturing the unmistakable earthiness of sun-dried curry leaves and roasted lentils.',
    images: [BRAND_IMAGES.podis],
    visualType: 'podi-green',
    accentHex: '#4F6D3A',
    featured: true,
  }),
  makeProduct({
    id: 'podi-kakarakaya-podi',
    slug: 'kakarakaya-podi',
    name: 'Kakarakaya Podi',
    category: 'podis',
    categoryLabel: 'Authentic Podis',
    shortDescription: 'Bold traditional bitter-gourd spice powder balanced with roasted aromatics.',
    description:
      'Authentic homemade Kakarakaya Podi toasted crisp with spices to turn everyday meals into a traditional delight.',
    images: [BRAND_IMAGES.podis],
    visualType: 'podi-dark',
    accentHex: '#5D4A32',
    featured: false,
  }),
  makeProduct({
    id: 'podi-nuvvula-podi',
    slug: 'nuvvula-podi',
    name: 'Nuvvula Podi',
    category: 'podis',
    categoryLabel: 'Authentic Podis',
    shortDescription: 'Nutty roasted sesame spice powder full of comforting South Indian depth.',
    description:
      'Rich Nuvvula Podi ground from toasted sesame seeds and aromatic spices for rice, tiffins, and dry curries.',
    images: [BRAND_IMAGES.podis],
    visualType: 'podi-dark',
    accentHex: '#6A4E3D',
    featured: false,
  }),
  makeProduct({
    id: 'podi-rasam-podi',
    slug: 'rasam-podi',
    name: 'Rasam Podi',
    category: 'podis',
    categoryLabel: 'Authentic Podis',
    shortDescription: 'Freshly pounded peppercorn and cumin spice blend for soul-warming rasam.',
    description:
      'Aromatic homemade Rasam Podi roasted in small batches to bring instant homestyle fragrance to your kitchen.',
    images: [BRAND_IMAGES.podis],
    visualType: 'podi-red',
    accentHex: '#9C4026',
    featured: false,
  }),
  makeProduct({
    id: 'podi-sambhar-podi',
    slug: 'sambhar-podi',
    name: 'Sambhar Podi',
    category: 'podis',
    categoryLabel: 'Authentic Podis',
    shortDescription: 'Balanced traditional spice masala for authentic, fragrant South Indian sambhar.',
    description:
      'Slow-roasted Sambhar Podi crafted for depth, colour, and comforting family-kitchen aroma.',
    images: [BRAND_IMAGES.podis],
    visualType: 'podi-gold',
    accentHex: '#B85A24',
    featured: false,
  }),

  // ==========================================
  // CATEGORY D: FESTIVE GIFT SETS (CONFIGURABLE CONCEPTS)
  // ==========================================
  makeProduct({
    id: 'gift-premium-sweets-box',
    slug: 'premium-sweets-box',
    name: 'Premium Sweets Box',
    category: 'gifts',
    categoryLabel: 'Festive Gift Sets',
    shortDescription: 'Configurable kraft-paper sweets gift box filled with your chosen traditional laddus & sweets.',
    description:
      'A curated festive gift concept packed in our signature kraft-paper box with golden-yellow Magic Dabba crest. Configurable per occasion and quantity.',
    images: [BRAND_IMAGES.gifts],
    visualType: 'gift-box',
    accentHex: '#981B27',
    featured: true,
    isGiftConcept: true,
    packSizes: [
      { label: 'Curated Concept (Enquire for Pricing)', priceInr: null },
    ],
  }),
  makeProduct({
    id: 'gift-savoury-gift-box',
    slug: 'savoury-gift-box',
    name: 'Savoury Gift Box',
    category: 'gifts',
    categoryLabel: 'Festive Gift Sets',
    shortDescription: 'Configurable crisp savoury assortment featuring hand-spun murukus, chegodilu & mixture.',
    description:
      'Designed for tea-time hosts and festive gifting, showcasing crisp South Indian savouries in protective kraft-paper & jar packaging.',
    images: [BRAND_IMAGES.savouries],
    visualType: 'gift-box',
    accentHex: '#B98750',
    featured: false,
    isGiftConcept: true,
    packSizes: [
      { label: 'Curated Concept (Enquire for Pricing)', priceInr: null },
    ],
  }),
  makeProduct({
    id: 'gift-mixed-gift-hamper',
    slug: 'mixed-gift-hamper',
    name: 'Mixed Gift Hamper',
    category: 'gifts',
    categoryLabel: 'Festive Gift Sets',
    shortDescription: 'Signature festive hamper pairing homemade sweets, crunchy savouries, and aromatic podi jars.',
    description:
      'Our complete tasting journey in one luxury kraft hamper with reusable glass jars and personalised greeting card.',
    images: [BRAND_IMAGES.gifts],
    visualType: 'gift-box',
    accentHex: '#981B27',
    featured: true,
    isGiftConcept: true,
    packSizes: [
      { label: 'Curated Concept (Enquire for Pricing)', priceInr: null },
    ],
  }),
  makeProduct({
    id: 'gift-traditional-festive-box',
    slug: 'traditional-festive-box',
    name: 'Traditional Festive Box',
    category: 'gifts',
    categoryLabel: 'Festive Gift Sets',
    shortDescription: 'Celebration-ready assortment crafted for Diwali, Sankranti, weddings, and family milestones.',
    description:
      'Adorned with traditional Magic Dabba motifs, this configurable festive box celebrates South Indian heirloom flavours.',
    images: [BRAND_IMAGES.gifts],
    visualType: 'gift-box',
    accentHex: '#65151D',
    featured: true,
    isGiftConcept: true,
    packSizes: [
      { label: 'Curated Concept (Enquire for Pricing)', priceInr: null },
    ],
  }),
];

export const FAQ_ITEMS = [
  {
    question: 'How do I place an order with The Magic Dabba?',
    answer:
      'You can add items directly to your bag and send the pre-filled order summary via WhatsApp to +91 96663 52299, call us directly on +91 96663 52299, or complete checkout when item prices and payment gateways are configured.',
  },
  {
    question: 'Are pack sizes and custom gift boxes customizable?',
    answer:
      'Yes. Use our interactive Build Your Own Magic Dabba studio or WhatsApp us directly for bespoke assortments, wedding favours, Diwali & Sankranti hampers, and corporate gifting.',
  },
  {
    question: 'How are the sweets, savouries, and podis packed?',
    answer:
      'Items are thoughtfully packed in food-safe kraft-paper packaging, protective boxes, and reusable glass jars designed to preserve freshness and aroma.',
  },
  {
    question: 'Do you accept bulk and corporate gifting enquiries?',
    answer:
      'Yes. Visit our Festive Gifting section or Contact page, or tap "WhatsApp for Bulk Orders" to coordinate quantities, custom branding cards, and delivery timelines directly with our team.',
  },
];

export const POLICY_TEMPLATES = {
  shipping: {
    title: 'Shipping Policy',
    updatedNote: 'Editable Policy Template — Update with final dispatch & courier SLAs before launch.',
    sections: [
      {
        heading: 'Dispatch & Preparation',
        body: 'All sweets, savouries, and podis are prepared in small homemade batches. Orders confirmed via WhatsApp (+91 96663 52299) or checkout are scheduled for fresh preparation and dispatch.',
      },
      {
        heading: 'Delivery Coverage & Timelines',
        body: 'Delivery coverage, courier partners, and estimated transit times across India are confirmed at the time of order confirmation based on destination pincode.',
      },
      {
        heading: 'Packaging Care',
        body: 'Fragile sweets and crunchy savouries are cushioned inside kraft-paper boxes and sealed containers to protect texture during transit.',
      },
    ],
  },
  returns: {
    title: 'Returns & Refunds Policy',
    updatedNote: 'Editable Policy Template — Finalize perishable food terms before launch.',
    sections: [
      {
        heading: 'Perishable Food Items',
        body: 'Because homemade sweets, savouries, and podis are perishable culinary goods, opened or consumed packages cannot be returned.',
      },
      {
        heading: 'Transit Damage or Order Discrepancy',
        body: 'If your dabba arrives damaged or with an incorrect item, please share photographs within 24 hours of delivery on WhatsApp (+91 96663 52299) so our team can assist promptly.',
      },
      {
        heading: 'Cancellations',
        body: 'Order modifications or cancellations may be requested before fresh-batch preparation begins by calling +91 96663 52299.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    updatedNote: 'Editable Policy Template — Customize legal entity & grievance officer details before launch.',
    sections: [
      {
        heading: 'Information We Collect',
        body: 'When you submit an enquiry, create an account, or place an order, we collect only the contact and delivery details necessary to fulfill your request (name, phone number, email, and delivery address).',
      },
      {
        heading: 'How We Use Your Information',
        body: 'Your details are used exclusively to confirm orders, coordinate delivery, and respond to enquiries. We never sell customer contact information to third parties.',
      },
      {
        heading: 'Payment Security',
        body: 'Online payments, when enabled, are processed through verified payment gateways with server-side signature verification. Card or UPI credentials are never stored on our servers.',
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    updatedNote: 'Editable Policy Template — Review with business counsel before commercial launch.',
    sections: [
      {
        heading: 'Orders & Availability',
        body: 'All orders and custom gift box requests are subject to batch availability and confirmation. Enquiries sent via WhatsApp do not constitute a completed payment until confirmed by The Magic Dabba.',
      },
      {
        heading: 'Product Information',
        body: 'Ingredient details, shelf life, allergen disclosures, and pricing are maintained in the catalog and confirmed prior to dispatch.',
      },
      {
        heading: 'Contact',
        body: 'For any clarifications regarding these terms, please call or message +91 96663 52299.',
      },
    ],
  },
};
