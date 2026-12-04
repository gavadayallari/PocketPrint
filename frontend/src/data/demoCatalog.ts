import type { CategoryItem, DemoStoryCard, DemoTestimonial, Product } from '../types';

/**
 * DEMO / SAMPLE STOREFRONT DATA (Phase 2–3 UI Preview)
 * ----------------------------------------------------
 * Note: Prices, product titles, sample specs, ratings, and descriptions below are
 * placeholder demo data created strictly to showcase the PocketPrint storefront
 * layout prior to Phase 4 MongoDB catalog & admin seeding.
 * Replace with verified PocketPrint inventory, specifications, and pricing in Phase 4+.
 */

export const DEMO_CATEGORIES: CategoryItem[] = [
  {
    id: 'cat-portable-thermal',
    name: 'Portable Thermal Printers',
    slug: 'portable-thermal-printers',
    eyebrow: 'Flagship Series',
    description:
      'Compact inkless printers crafted for everyday notes, study sheets, and mobile workflows.',
    image: '/images/hero-printer.jpg',
    isDemo: true,
  },
  {
    id: 'cat-mini-bluetooth',
    name: 'Mini Bluetooth Printers',
    slug: 'mini-bluetooth-printers',
    eyebrow: 'Pocket Carry',
    description:
      'Palm-sized wireless companions designed for quick snapshots, checklists, and journaling.',
    image: '/images/mini-bluetooth-printer.jpg',
    isDemo: true,
  },
  {
    id: 'cat-label-printers',
    name: 'Label Printers',
    slug: 'label-printers',
    eyebrow: 'Studio & Desk',
    description:
      'Clean adhesive label printing for small business packaging, cables, and home organization.',
    image: '/images/label-printer.jpg',
    isDemo: true,
  },
  {
    id: 'cat-thermal-paper',
    name: 'Thermal Paper Rolls',
    slug: 'thermal-paper-rolls',
    eyebrow: 'Media & Refills',
    description:
      'Smooth thermal rolls and adhesive label packs tailored for PocketPrint hardware.',
    image: '/images/thermal-paper-rolls.jpg',
    isDemo: true,
  },
  {
    id: 'cat-accessories',
    name: 'Printer Accessories',
    slug: 'printer-accessories',
    eyebrow: 'Cases & Clips',
    description:
      'Protective travel sleeves and compact desk accessories built for clean portability.',
    image: '/images/printer-accessories.jpg',
    isDemo: true,
  },
];

export const DEMO_PRODUCTS: Product[] = [
  {
    id: 'demo-prod-1',
    slug: 'pocketprint-one-portable-thermal',
    name: 'PocketPrint One (Sample)',
    subtitle: 'Portable Thermal Printer • Matte Charcoal',
    description:
      'Sample flagship portable thermal printer designed for clean monochrome prints on the move. Placeholder description for Phase 3 UI layout preview.',
    category: 'portable-thermal-printers',
    categoryLabel: 'Portable Thermal Printers',
    price: 3999,
    compareAtPrice: 4499,
    badge: 'Demo Bestseller',
    image: '/images/hero-printer.jpg',
    gallery: [
      '/images/hero-printer.jpg',
      '/images/mini-bluetooth-printer.jpg',
      '/images/thermal-paper-rolls.jpg',
    ],
    swatches: [
      { name: 'Charcoal', hex: '#20221F' },
      { name: 'Sage Green', hex: '#B8C8B4' },
      { name: 'Warm White', hex: '#F7F6F1' },
    ],
    highlights: [
      'Inkless direct thermal printing (sample feature)',
      'Wireless mobile pairing (sample feature)',
      'Compact travel-ready silhouette',
    ],
    sampleSpecs: [
      { label: 'Print Technology', value: 'Direct Thermal (Sample Placeholder)' },
      { label: 'Connectivity', value: 'Wireless Bluetooth / USB-C (Sample)' },
      { label: 'Media Support', value: 'Standard Thermal Rolls (Sample)' },
      { label: 'Finish Options', value: 'Charcoal, Sage Green, Warm White' },
    ],
    inTheBox: [
      'PocketPrint One unit (Sample)',
      'Starter thermal paper roll (Sample)',
      'Quick-start card (Sample)',
    ],
    inStock: true,
    rating: 4.9,
    reviewCount: 42,
    isDemo: true,
  },
  {
    id: 'demo-prod-2',
    slug: 'pocketprint-mini-bluetooth',
    name: 'PocketPrint Mini BT (Sample)',
    subtitle: 'Mini Bluetooth Printer • Warm White & Sage',
    description:
      'Ultra-compact pocket printer layout sample built for journaling, quick reminders, and creative notes without ink cartridges.',
    category: 'mini-bluetooth-printers',
    categoryLabel: 'Mini Bluetooth Printers',
    price: 2799,
    badge: 'Demo New',
    image: '/images/mini-bluetooth-printer.jpg',
    gallery: [
      '/images/mini-bluetooth-printer.jpg',
      '/images/hero-printer.jpg',
      '/images/printer-accessories.jpg',
    ],
    swatches: [
      { name: 'Warm White', hex: '#F7F6F1' },
      { name: 'Sage Green', hex: '#B8C8B4' },
    ],
    highlights: [
      'Pocket-sized everyday form (sample feature)',
      'Quick sticker & memo output (sample feature)',
      'USB-C rechargeable design (sample feature)',
    ],
    sampleSpecs: [
      { label: 'Print Technology', value: 'Inkless Thermal (Sample Placeholder)' },
      { label: 'Connectivity', value: 'Bluetooth Mobile App (Sample)' },
      { label: 'Use Case', value: 'Journals, Study Notes & Checklists' },
    ],
    inTheBox: [
      'PocketPrint Mini BT unit (Sample)',
      'Starter adhesive roll (Sample)',
      'Setup leaflet (Sample)',
    ],
    inStock: true,
    rating: 4.8,
    reviewCount: 28,
    isDemo: true,
  },
  {
    id: 'demo-prod-3',
    slug: 'pocketprint-studio-label-pro',
    name: 'Studio Label Maker (Sample)',
    subtitle: 'Label Printer • Matte Charcoal',
    description:
      'Minimalist desktop label printer sample created for parcel tags, pantry organization, and small studio packaging.',
    category: 'label-printers',
    categoryLabel: 'Label Printers',
    price: 3499,
    compareAtPrice: 3899,
    badge: 'Demo Studio Pick',
    image: '/images/label-printer.jpg',
    gallery: ['/images/label-printer.jpg', '/images/thermal-paper-rolls.jpg'],
    swatches: [
      { name: 'Charcoal', hex: '#20221F' },
      { name: 'Soft Beige', hex: '#E9E7DD' },
    ],
    highlights: [
      'Crisp adhesive label printing (sample feature)',
      'Ideal for parcels & pantry jars (sample feature)',
      'Minimal desk footprint',
    ],
    sampleSpecs: [
      { label: 'Print Technology', value: 'Direct Thermal Label (Sample)' },
      { label: 'Media Type', value: 'Die-Cut & Continuous Adhesive Labels' },
      { label: 'Recommended For', value: 'Home Organization & Small Studios' },
    ],
    inTheBox: [
      'Studio Label Maker unit (Sample)',
      'Sample adhesive label strip roll',
      'User guide (Sample)',
    ],
    inStock: true,
    rating: 4.9,
    reviewCount: 19,
    isDemo: true,
  },
  {
    id: 'demo-prod-4',
    slug: 'archival-thermal-paper-pack',
    name: 'Thermal Roll Trio Pack (Sample)',
    subtitle: 'Thermal Paper Rolls • Matte White & Pastel',
    description:
      'Sample refill bundle featuring matte white thermal paper and pastel sticker rolls for everyday creative printing.',
    category: 'thermal-paper-rolls',
    categoryLabel: 'Thermal Paper Rolls',
    price: 599,
    image: '/images/thermal-paper-rolls.jpg',
    gallery: ['/images/thermal-paper-rolls.jpg', '/images/mini-bluetooth-printer.jpg'],
    highlights: [
      'Smooth matte finish paper (sample feature)',
      'Standard & adhesive roll formats (sample feature)',
      'Packaged for clean storage',
    ],
    sampleSpecs: [
      { label: 'Pack Contents', value: '3 Sample Thermal Rolls' },
      { label: 'Finish', value: 'Matte Warm White & Pastel Sage' },
      { label: 'Compatibility', value: 'Demo PocketPrint Printers' },
    ],
    inTheBox: ['3 × Thermal Paper Rolls (Sample)'],
    inStock: true,
    rating: 4.7,
    reviewCount: 64,
    isDemo: true,
  },
  {
    id: 'demo-prod-5',
    slug: 'sage-felt-travel-kit',
    name: 'Sage Travel Sleeve Kit (Sample)',
    subtitle: 'Printer Accessories • Felt Pouch & Studio Clips',
    description:
      'Structured matte sage felt carry sleeve paired with minimalist anodized desk clips for daily travel protection.',
    category: 'printer-accessories',
    categoryLabel: 'Printer Accessories',
    price: 899,
    image: '/images/printer-accessories.jpg',
    gallery: ['/images/printer-accessories.jpg', '/images/hero-printer.jpg'],
    swatches: [{ name: 'Sage Green', hex: '#B8C8B4' }],
    highlights: [
      'Soft protective sleeve (sample feature)',
      'Compact studio clips included (sample feature)',
      'Designed for daily carry',
    ],
    sampleSpecs: [
      { label: 'Material', value: 'Compressed Felt & Anodized Aluminum (Sample)' },
      { label: 'Colorway', value: 'Sage Green & Matte Charcoal' },
      { label: 'Fit', value: 'PocketPrint Compact Printers (Sample)' },
    ],
    inTheBox: ['Sage Felt Travel Pouch (Sample)', '2 × Desk Cable Clips (Sample)'],
    inStock: true,
    rating: 4.8,
    reviewCount: 15,
    isDemo: true,
  },
  {
    id: 'demo-prod-6',
    slug: 'adhesive-studio-label-rolls',
    name: 'Adhesive Label Rolls (Sample)',
    subtitle: 'Thermal Paper Rolls • Die-Cut Stickers',
    description:
      'Sample die-cut adhesive label refill pack crafted for crisp monochrome labeling across jars, folders, and parcels.',
    category: 'thermal-paper-rolls',
    categoryLabel: 'Thermal Paper Rolls',
    price: 699,
    badge: 'Demo Refill',
    image: '/images/thermal-paper-rolls.jpg',
    gallery: ['/images/thermal-paper-rolls.jpg', '/images/label-printer.jpg'],
    highlights: [
      'Clean peel backing (sample feature)',
      'Smudge-resistant surface (sample feature)',
      'Compatible with demo label units',
    ],
    sampleSpecs: [
      { label: 'Format', value: 'Adhesive Die-Cut Labels (Sample)' },
      { label: 'Backing', value: 'Easy-Peel Liner (Sample)' },
      { label: 'Compatibility', value: 'Studio Label Maker (Sample)' },
    ],
    inTheBox: ['2 × Adhesive Label Rolls (Sample)'],
    inStock: true,
    rating: 4.8,
    reviewCount: 31,
    isDemo: true,
  },
  {
    id: 'demo-prod-7',
    slug: 'pocketprint-air-portable',
    name: 'PocketPrint Air (Sample)',
    subtitle: 'Portable Thermal Printer • Warm White',
    description:
      'Lightweight portable thermal printer variant designed for students and field notes. Placeholder item to demonstrate price and category filtering.',
    category: 'portable-thermal-printers',
    categoryLabel: 'Portable Thermal Printers',
    price: 3199,
    image: '/images/mini-bluetooth-printer.jpg',
    gallery: ['/images/mini-bluetooth-printer.jpg', '/images/hero-printer.jpg'],
    swatches: [
      { name: 'Warm White', hex: '#F7F6F1' },
      { name: 'Charcoal', hex: '#20221F' },
    ],
    highlights: [
      'Lightweight everyday profile (sample feature)',
      'Inkless monochrome clarity (sample feature)',
      'Ideal for notebooks & study sheets',
    ],
    sampleSpecs: [
      { label: 'Print Technology', value: 'Direct Thermal (Sample Placeholder)' },
      { label: 'Connectivity', value: 'Bluetooth Wireless (Sample)' },
      { label: 'Colorway', value: 'Warm White / Charcoal' },
    ],
    inTheBox: [
      'PocketPrint Air unit (Sample)',
      'Starter paper roll (Sample)',
      'Quick guide (Sample)',
    ],
    inStock: false,
    rating: 4.6,
    reviewCount: 12,
    isDemo: true,
  },
  {
    id: 'demo-prod-8',
    slug: 'desk-organizer-dock-clips',
    name: 'Studio Desk Clip Duo (Sample)',
    subtitle: 'Printer Accessories • Anodized Charcoal',
    description:
      'Weighted matte charcoal desk clips built to keep charging cords and thermal paper strips tidy on minimal workspaces.',
    category: 'printer-accessories',
    categoryLabel: 'Printer Accessories',
    price: 499,
    image: '/images/printer-accessories.jpg',
    gallery: ['/images/printer-accessories.jpg'],
    swatches: [{ name: 'Charcoal', hex: '#20221F' }],
    highlights: [
      'Precision-machined aluminum feel (sample feature)',
      'Keeps desk cords organized',
      'Matches Charcoal hardware finish',
    ],
    sampleSpecs: [
      { label: 'Material', value: 'Matte Anodized Metal (Sample)' },
      { label: 'Quantity', value: 'Set of 2 Clips (Sample)' },
    ],
    inTheBox: ['2 × Studio Desk Clips (Sample)'],
    inStock: true,
    rating: 4.7,
    reviewCount: 9,
    isDemo: true,
  },
];

export const DEMO_WORKFLOW_STORIES: DemoStoryCard[] = [
  {
    id: 'story-journaling',
    category: 'Creative Journals',
    title: 'Print memories & lists on the spot',
    summary:
      'Turn daily reflections, sketches, and checklists into tactile paper keepsakes without ink cartridges.',
    image: '/images/mini-bluetooth-printer.jpg',
  },
  {
    id: 'story-small-biz',
    category: 'Small Studios',
    title: 'Clean labels for modern packaging',
    summary:
      'Produce minimal thank-you notes, parcel tags, and shelf labels straight from a compact desk unit.',
    image: '/images/label-printer.jpg',
  },
  {
    id: 'story-study',
    category: 'Study & Planning',
    title: 'Organize ideas in warm tactile clarity',
    summary:
      'Capture diagrams, flashcards, and weekly schedules neatly into notebooks wherever you study.',
    image: '/images/hero-printer.jpg',
  },
];

export const DEMO_TESTIMONIALS: DemoTestimonial[] = [
  {
    id: 'rev-1',
    author: 'Aarav M. (Sample Reviewer)',
    role: 'Product Designer',
    quote: 'Clean industrial styling that looks right at home beside my sketchbook and laptop.',
    productName: 'PocketPrint One (Sample)',
    isDemo: true,
  },
  {
    id: 'rev-2',
    author: 'Meera K. (Sample Reviewer)',
    role: 'Independent Studio Owner',
    quote: 'Labeling small batch orders feels effortless without bulky desktop hardware.',
    productName: 'Studio Label Maker (Sample)',
    isDemo: true,
  },
  {
    id: 'rev-3',
    author: 'Rohan S. (Sample Reviewer)',
    role: 'Architecture Student',
    quote: 'Having zero ink to refill makes quick study diagrams and to-do strips remarkably simple.',
    productName: 'PocketPrint Mini BT (Sample)',
    isDemo: true,
  },
];
