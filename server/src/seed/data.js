// Catalogue seed data. Images are optional — the storefront draws bottle art from `accent`.
const sizes = (a, b, c) =>
  [
    a && { ml: 30, price: a, stock: 25 },
    b && { ml: 50, price: b, stock: 30 },
    c && { ml: 100, price: c, stock: 20 },
  ].filter(Boolean);

export const products = [
  {
    name: "L'Or Noir",
    tagline: 'Saffron, Cambodian oud and warm amber',
    description:
      "Our signature. A dark, resinous heart of aged Cambodian oud wrapped in threads of Persian saffron and finished with a slow-burning amber. L'Or Noir is worn like a silk lining — felt long before it is noticed.",
    category: 'Unisex', family: 'Oriental', concentration: 'Extrait de Parfum',
    notes: { top: ['Saffron', 'Pink Pepper'], heart: ['Cambodian Oud', 'Rose Absolute'], base: ['Amber', 'Vanilla', 'Patchouli'] },
    sizes: sizes(null, 160, 240), accent: '#8A5A12', longevity: 5, sillage: 5, season: ['Autumn', 'Winter'],
    featured: true, newArrival: false, sold: 142,
  },
  {
    name: 'Velours de Rose',
    tagline: 'Damask rose on a bed of cashmere',
    description:
      'Petals harvested at dawn in the Valley of Roses, softened with pink pepper and laid over a cashmere-woody base. Romantic without sweetness; powdery without nostalgia.',
    category: 'Women', family: 'Floral', concentration: 'Eau de Parfum',
    notes: { top: ['Pink Pepper', 'Bergamot'], heart: ['Damask Rose', 'Peony'], base: ['Cashmeran', 'White Musk'] },
    sizes: sizes(95, 140, 195), accent: '#C2587A', longevity: 4, sillage: 4, season: ['Spring', 'Autumn'],
    featured: true, newArrival: false, sold: 118,
  },
  {
    name: "Bois d'Argent",
    tagline: 'Smoked cedar, vetiver and silver light',
    description:
      'A cool, architectural woody. Bright Calabrian bergamot opens onto Haitian vetiver and a plume of smoked cedar, drying down to a clean mineral amber.',
    category: 'Men', family: 'Woody', concentration: 'Eau de Parfum',
    notes: { top: ['Bergamot', 'Juniper'], heart: ['Vetiver', 'Smoked Cedar'], base: ['Ambroxan', 'Oakmoss'] },
    sizes: sizes(null, 150, 210), accent: '#6F8591', longevity: 4, sillage: 4, season: ['Spring', 'Summer', 'Autumn'],
    featured: true, newArrival: false, sold: 97,
  },
  {
    name: 'Santal Crème',
    tagline: 'Creamy Australian sandalwood and iris',
    description:
      'Sandalwood from Mysore-replanted Australian groves, lifted with cardamom and a powdery iris butter. A skin scent that smells like the best version of you.',
    category: 'Unisex', family: 'Woody', concentration: 'Extrait de Parfum',
    notes: { top: ['Cardamom', 'Mandarin'], heart: ['Iris Butter', 'Violet Leaf'], base: ['Australian Sandalwood', 'Tonka'] },
    sizes: sizes(80, 175, null), accent: '#D9B88F', longevity: 4, sillage: 3, season: ['Spring', 'Winter'],
    featured: false, newArrival: false, sold: 76,
  },
  {
    name: "Fleur d'Oranger",
    tagline: 'Sun-warmed neroli and wild honey',
    description:
      'Neroli and orange blossom from Tunisian orchards, softened by white musk and a drop of acacia honey. Luminous, clean, quietly sensual.',
    category: 'Women', family: 'Floral', concentration: 'Eau de Parfum',
    notes: { top: ['Neroli', 'Mandarin'], heart: ['Orange Blossom', 'Jasmine Sambac'], base: ['White Musk', 'Honey'] },
    sizes: sizes(75, 125, 185), accent: '#E8A33D', longevity: 3, sillage: 3, season: ['Spring', 'Summer'],
    featured: false, newArrival: false, sold: 88,
  },
  {
    name: 'Cuir Impérial',
    tagline: 'Tuscan leather, black tea and tonka',
    description:
      'Supple Tuscan leather steeped in smoky Lapsang black tea, sweetened by tonka and a thread of birch tar. Worn like a tailored coat.',
    category: 'Men', family: 'Leather', concentration: 'Extrait de Parfum',
    notes: { top: ['Black Tea', 'Cardamom'], heart: ['Tuscan Leather', 'Birch Tar'], base: ['Tonka Bean', 'Cedarwood'] },
    sizes: sizes(null, 170, 255), accent: '#4A2E22', longevity: 5, sillage: 4, season: ['Autumn', 'Winter'],
    featured: true, newArrival: false, sold: 64,
  },
  {
    name: 'Jardin de Minuit',
    tagline: 'Night-blooming jasmine and green fig',
    description:
      'A moonlit garden after rain: night-blooming jasmine, crushed fig leaf and a damp, mossy earth. Green, narcotic, and entirely nocturnal.',
    category: 'Women', family: 'Floral', concentration: 'Eau de Parfum',
    notes: { top: ['Fig Leaf', 'Green Mandarin'], heart: ['Night Jasmine', 'Tuberose'], base: ['Moss', 'Cedar', 'Musk'] },
    sizes: sizes(90, 150, 205), accent: '#4F7A5A', longevity: 4, sillage: 4, season: ['Spring', 'Summer'],
    featured: false, newArrival: true, sold: 21,
  },
  {
    name: 'Écume de Mer',
    tagline: 'Sea salt, sage and driftwood',
    description:
      'Wild sage and sea salt spray over bleached driftwood and ambergris. The feeling of the Mediterranean at 6 a.m., bottled.',
    category: 'Unisex', family: 'Fresh', concentration: 'Eau de Toilette',
    notes: { top: ['Sea Salt', 'Grapefruit'], heart: ['Sage', 'Marine Accord'], base: ['Driftwood', 'Ambergris'] },
    sizes: sizes(65, 110, 160), accent: '#58A6B8', longevity: 3, sillage: 3, season: ['Spring', 'Summer'],
    featured: false, newArrival: true, sold: 34,
  },
  {
    name: 'Noir Absolu',
    tagline: 'Black pepper, incense and dark patchouli',
    description:
      'Smouldering Omani frankincense, cracked black pepper and a deep earthy patchouli. A fragrance for after midnight.',
    category: 'Men', family: 'Oriental', concentration: 'Extrait de Parfum',
    notes: { top: ['Black Pepper', 'Elemi'], heart: ['Frankincense', 'Labdanum'], base: ['Patchouli', 'Oud', 'Benzoin'] },
    sizes: sizes(null, 165, 245), accent: '#2D2926', longevity: 5, sillage: 5, season: ['Autumn', 'Winter'],
    featured: false, newArrival: true, sold: 29,
  },
  {
    name: 'Lait de Figue',
    tagline: 'Milky fig, coconut water and cedar',
    description:
      'Creamy fig skin and coconut water rest on a base of pale cedar and sun-dried hay. Soft, gourmand, deeply wearable.',
    category: 'Unisex', family: 'Gourmand', concentration: 'Eau de Parfum',
    notes: { top: ['Fig', 'Coconut Water'], heart: ['Fig Milk', 'Hay Absolute'], base: ['Cedar', 'Sandalwood'] },
    sizes: sizes(70, 120, 175), accent: '#B9A27C', longevity: 3, sillage: 3, season: ['Spring', 'Summer'],
    featured: false, newArrival: false, sold: 52,
  },
  {
    name: 'Rose Éternelle',
    tagline: 'Tea rose, lychee and white amber',
    description:
      'A modern rose for those who think they dislike rose. Dewy lychee and tea-rose petals over a glowing white amber.',
    category: 'Women', family: 'Floral', concentration: 'Eau de Parfum',
    notes: { top: ['Lychee', 'Rhubarb'], heart: ['Tea Rose', 'Magnolia'], base: ['White Amber', 'Musk'] },
    sizes: sizes(85, 135, 190), accent: '#E39AA7', longevity: 4, sillage: 3, season: ['Spring', 'Summer'],
    featured: false, newArrival: false, sold: 45,
  },
  {
    name: 'Havane Royale',
    tagline: 'Cured tobacco, rum and dried fruit',
    description:
      'Cured Cuban tobacco leaf, Caribbean rum and honeyed dried fruit above a base of cocoa and vanilla. A cigar lounge in a flacon.',
    category: 'Men', family: 'Gourmand', concentration: 'Eau de Parfum',
    notes: { top: ['Rum', 'Dried Fruit'], heart: ['Tobacco Leaf', 'Honey'], base: ['Cocoa', 'Vanilla', 'Tonka'] },
    sizes: sizes(null, 145, 205), accent: '#7A4A22', longevity: 4, sillage: 4, season: ['Autumn', 'Winter'],
    featured: false, newArrival: false, sold: 38,
  },
];

export const coupons = [
  { code: 'WELCOME10', description: '10% off your first order', type: 'percent', value: 10, minSubtotal: 0, active: true },
  { code: 'AURELIA20', description: '$20 off orders over $200', type: 'fixed', value: 20, minSubtotal: 200, active: true },
];

export const reviewSamples = [
  { rating: 5, title: 'Unforgettable', comment: 'Compliments every single time I wear it. The dry-down is intoxicating and lasted well over twelve hours.' },
  { rating: 5, title: 'Pure luxury', comment: 'The packaging, the scent, the longevity — everything feels considered. Worth every cent.' },
  { rating: 4, title: 'Beautiful and refined', comment: 'Elegant opening and a gorgeous heart. Slightly quieter on my skin after the first hours, but still lovely.' },
  { rating: 5, title: 'My new signature', comment: 'I have tried a lot of niche houses; this is among the best I have owned. Projects beautifully.' },
];
