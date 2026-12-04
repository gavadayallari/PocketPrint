import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { Category, Coupon, Product, Review } from '../models/index.js';

/**
 * IDEMPOTENT DEMO CATALOG SEEDER
 * ------------------------------
 * Seeds 5 demo categories and 20 clearly labeled placeholder products (4 per category)
 * plus sample reviews and a sample promo code (DEMO10) into MongoDB (`isDemo: true`).
 * Replace with verified PocketPrint inventory, specifications, and pricing via Admin Dashboard.
 */

const DEMO_CATEGORIES = [
  {
    name: 'Portable Thermal Printers',
    slug: 'portable-thermal-printers',
    eyebrow: 'Flagship Series',
    description:
      'Compact inkless printers crafted for everyday notes, study sheets, and mobile workflows.',
    image: '/images/hero-printer.jpg',
    displayOrder: 1,
    isActive: true,
    isDemo: true,
  },
  {
    name: 'Mini Bluetooth Printers',
    slug: 'mini-bluetooth-printers',
    eyebrow: 'Pocket Carry',
    description:
      'Palm-sized wireless companions designed for quick snapshots, checklists, and journaling.',
    image: '/images/mini-bluetooth-printer.jpg',
    displayOrder: 2,
    isActive: true,
    isDemo: true,
  },
  {
    name: 'Label Printers',
    slug: 'label-printers',
    eyebrow: 'Studio & Desk',
    description:
      'Clean adhesive label printing for small business packaging, cables, and home organization.',
    image: '/images/label-printer.jpg',
    displayOrder: 3,
    isActive: true,
    isDemo: true,
  },
  {
    name: 'Thermal Paper Rolls',
    slug: 'thermal-paper-rolls',
    eyebrow: 'Media & Refills',
    description:
      'Smooth thermal rolls and adhesive label packs tailored for PocketPrint hardware.',
    image: '/images/thermal-paper-rolls.jpg',
    displayOrder: 4,
    isActive: true,
    isDemo: true,
  },
  {
    name: 'Printer Accessories',
    slug: 'printer-accessories',
    eyebrow: 'Cases & Clips',
    description:
      'Protective travel sleeves, hardshell cases, and desk accessories built for clean portability.',
    image: '/images/printer-accessories.jpg',
    displayOrder: 5,
    isActive: true,
    isDemo: true,
  },
];

const DEMO_PRODUCTS = [
  // ==========================================================
  // 1. PORTABLE THERMAL PRINTERS (4 Sample Products)
  // ==========================================================
  {
    slug: 'pocketprint-one-portable-thermal',
    name: 'PocketPrint One (Sample)',
    subtitle: 'Portable Thermal Printer • Matte Charcoal',
    description:
      'Sample flagship portable thermal printer designed for clean monochrome prints on the move. Placeholder description for catalog display.',
    categorySlug: 'portable-thermal-printers',
    price: 3999,
    compareAtPrice: 4499,
    stock: 24,
    sku: 'PP-DEMO-001',
    badge: 'Demo Bestseller',
    image: '/images/hero-printer.jpg',
    gallery: [
      '/images/hero-printer.jpg',
      '/images/sage-portable-printer.jpg',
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
    rating: 4.9,
    reviewCount: 2,
    isFeatured: true,
    isDemo: true,
  },
  {
    slug: 'pocketprint-wide-studio-portable',
    name: 'PocketPrint Wide Studio (Sample)',
    subtitle: 'Portable Thermal Printer • Matte Sage Green',
    description:
      'Sample wider-format portable thermal printer crafted for study handouts, travel itineraries, and studio sketches.',
    categorySlug: 'portable-thermal-printers',
    price: 4799,
    compareAtPrice: 5299,
    stock: 16,
    sku: 'PP-DEMO-009',
    badge: 'Demo Pro Pick',
    image: '/images/sage-portable-printer.jpg',
    gallery: ['/images/sage-portable-printer.jpg', '/images/hero-printer.jpg'],
    swatches: [
      { name: 'Sage Green', hex: '#B8C8B4' },
      { name: 'Charcoal', hex: '#20221F' },
    ],
    highlights: [
      'Wider document-friendly layout (sample feature)',
      'Matte sage anodized trim (sample feature)',
      'Built for bag-friendly studio carry',
    ],
    sampleSpecs: [
      { label: 'Print Technology', value: 'Direct Thermal (Sample Placeholder)' },
      { label: 'Form Factor', value: 'Wide Portable Body (Sample)' },
      { label: 'Colorway', value: 'Sage Green & Charcoal' },
    ],
    inTheBox: [
      'PocketPrint Wide Studio unit (Sample)',
      'Starter paper roll (Sample)',
      'Quick guide (Sample)',
    ],
    rating: 4.8,
    reviewCount: 0,
    isFeatured: true,
    isDemo: true,
  },
  {
    slug: 'pocketprint-field-edition',
    name: 'PocketPrint Field Edition (Sample)',
    subtitle: 'Portable Thermal Printer • Warm White & Charcoal',
    description:
      'Sample ruggedized travel thermal printer built for field notes, site checklists, and mobile receipts.',
    categorySlug: 'portable-thermal-printers',
    price: 4299,
    compareAtPrice: null,
    stock: 11,
    sku: 'PP-DEMO-010',
    badge: '',
    image: '/images/hero-printer.jpg',
    gallery: ['/images/hero-printer.jpg', '/images/printer-accessories.jpg'],
    swatches: [
      { name: 'Charcoal', hex: '#20221F' },
      { name: 'Soft Beige', hex: '#E9E7DD' },
    ],
    highlights: [
      'Travel-focused outer shell (sample feature)',
      'Zero-ink monochrome output (sample feature)',
      'Fits compact carry sleeves',
    ],
    sampleSpecs: [
      { label: 'Print Technology', value: 'Direct Thermal (Sample Placeholder)' },
      { label: 'Use Case', value: 'Field Notes & Travel Lists (Sample)' },
    ],
    inTheBox: [
      'PocketPrint Field Edition unit (Sample)',
      'Starter roll (Sample)',
    ],
    rating: 4.7,
    reviewCount: 0,
    isFeatured: false,
    isDemo: true,
  },
  {
    slug: 'pocketprint-air-portable',
    name: 'PocketPrint Air (Sample)',
    subtitle: 'Portable Thermal Printer • Warm White',
    description:
      'Lightweight portable thermal printer variant designed for students and field notes. Placeholder item demonstrating out-of-stock filtering.',
    categorySlug: 'portable-thermal-printers',
    price: 3199,
    compareAtPrice: null,
    stock: 0,
    sku: 'PP-DEMO-007',
    badge: '',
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
    rating: 4.6,
    reviewCount: 0,
    isFeatured: false,
    isDemo: true,
  },

  // ==========================================================
  // 2. MINI BLUETOOTH PRINTERS (4 Sample Products)
  // ==========================================================
  {
    slug: 'pocketprint-mini-bluetooth',
    name: 'PocketPrint Mini BT (Sample)',
    subtitle: 'Mini Bluetooth Printer • Warm White & Sage',
    description:
      'Ultra-compact pocket printer layout sample built for journaling, quick reminders, and creative notes without ink cartridges.',
    categorySlug: 'mini-bluetooth-printers',
    price: 2799,
    compareAtPrice: null,
    stock: 18,
    sku: 'PP-DEMO-002',
    badge: 'Demo New',
    image: '/images/mini-bluetooth-printer.jpg',
    gallery: [
      '/images/mini-bluetooth-printer.jpg',
      '/images/pebble-mini-printer.jpg',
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
    rating: 4.8,
    reviewCount: 1,
    isFeatured: true,
    isDemo: true,
  },
  {
    slug: 'pocketprint-pebble-mini',
    name: 'PocketPrint Pebble Mini (Sample)',
    subtitle: 'Mini Bluetooth Printer • Soft Beige',
    description:
      'Palm-sized rounded Bluetooth note printer sample with tactile single-button operation for effortless daily lists.',
    categorySlug: 'mini-bluetooth-printers',
    price: 2399,
    compareAtPrice: 2699,
    stock: 22,
    sku: 'PP-DEMO-011',
    badge: 'Demo Compact',
    image: '/images/pebble-mini-printer.jpg',
    gallery: ['/images/pebble-mini-printer.jpg', '/images/mini-bluetooth-printer.jpg'],
    swatches: [
      { name: 'Soft Beige', hex: '#E9E7DD' },
      { name: 'Charcoal', hex: '#20221F' },
    ],
    highlights: [
      'Ergonomic pebble silhouette (sample feature)',
      'Single-button paper feed (sample feature)',
      'Designed for pocket or pencil-case carry',
    ],
    sampleSpecs: [
      { label: 'Print Technology', value: 'Direct Thermal (Sample Placeholder)' },
      { label: 'Finish', value: 'Matte Soft Beige (Sample)' },
    ],
    inTheBox: ['Pebble Mini unit (Sample)', 'Starter thermal roll (Sample)'],
    rating: 4.7,
    reviewCount: 0,
    isFeatured: true,
    isDemo: true,
  },
  {
    slug: 'pocketprint-snap-cube',
    name: 'PocketPrint Snap Cube (Sample)',
    subtitle: 'Mini Bluetooth Printer • Sage & Warm White',
    description:
      'Sample square-profile mini wireless printer made for mood boards, instant sketches, and study flashcards.',
    categorySlug: 'mini-bluetooth-printers',
    price: 2599,
    compareAtPrice: null,
    stock: 15,
    sku: 'PP-DEMO-012',
    badge: '',
    image: '/images/mini-bluetooth-printer.jpg',
    gallery: ['/images/mini-bluetooth-printer.jpg', '/images/thermal-paper-rolls.jpg'],
    swatches: [
      { name: 'Sage Green', hex: '#B8C8B4' },
      { name: 'Warm White', hex: '#F7F6F1' },
    ],
    highlights: [
      'Minimalist geometric footprint (sample feature)',
      'Quick photo & text strip output (sample feature)',
      'Clean matte finish',
    ],
    sampleSpecs: [
      { label: 'Print Technology', value: 'Direct Thermal (Sample Placeholder)' },
      { label: 'Connectivity', value: 'Bluetooth Wireless (Sample)' },
    ],
    inTheBox: ['Snap Cube printer (Sample)', '1 × Thermal Paper Roll (Sample)'],
    rating: 4.8,
    reviewCount: 0,
    isFeatured: false,
    isDemo: true,
  },
  {
    slug: 'mini-bt-starter-bundle',
    name: 'Mini BT Starter Bundle (Sample)',
    subtitle: 'Mini Bluetooth Printer + 3 Thermal Rolls',
    description:
      'Sample gift-ready bundle combining our Mini Bluetooth Printer with a trio pack of matte and pastel thermal rolls.',
    categorySlug: 'mini-bluetooth-printers',
    price: 3199,
    compareAtPrice: 3499,
    stock: 10,
    sku: 'PP-DEMO-013',
    badge: 'Demo Bundle',
    image: '/images/pebble-mini-printer.jpg',
    gallery: ['/images/pebble-mini-printer.jpg', '/images/thermal-paper-rolls.jpg'],
    swatches: [{ name: 'Soft Beige', hex: '#E9E7DD' }],
    highlights: [
      'Includes 3 sample thermal paper rolls',
      'Ready out of the box for journaling',
      'Bundle value savings (demo pricing)',
    ],
    sampleSpecs: [
      { label: 'Bundle Contents', value: '1 Mini Printer + 3 Paper Rolls (Sample)' },
      { label: 'Ideal For', value: 'Gifting & Creative Journals' },
    ],
    inTheBox: [
      'Mini Bluetooth Printer (Sample)',
      '3 × Assorted Thermal Rolls (Sample)',
    ],
    rating: 4.9,
    reviewCount: 0,
    isFeatured: false,
    isDemo: true,
  },

  // ==========================================================
  // 3. LABEL PRINTERS (4 Sample Products)
  // ==========================================================
  {
    slug: 'pocketprint-studio-label-pro',
    name: 'Studio Label Maker (Sample)',
    subtitle: 'Label Printer • Matte Charcoal',
    description:
      'Minimalist desktop label printer sample created for parcel tags, pantry organization, and small studio packaging.',
    categorySlug: 'label-printers',
    price: 3499,
    compareAtPrice: 3899,
    stock: 14,
    sku: 'PP-DEMO-003',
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
    rating: 4.9,
    reviewCount: 1,
    isFeatured: true,
    isDemo: true,
  },
  {
    slug: 'pocketprint-slim-tag-labeler',
    name: 'Slim Tag Labeler (Sample)',
    subtitle: 'Label Printer • Warm White & Sage',
    description:
      'Handheld slim thermal labeler sample built for folders, cables, spice jars, and everyday home organization.',
    categorySlug: 'label-printers',
    price: 2199,
    compareAtPrice: 2499,
    stock: 25,
    sku: 'PP-DEMO-014',
    badge: 'Demo Value',
    image: '/images/slim-label-maker.jpg',
    gallery: ['/images/slim-label-maker.jpg', '/images/label-printer.jpg'],
    swatches: [
      { name: 'Warm White', hex: '#F7F6F1' },
      { name: 'Sage Green', hex: '#B8C8B4' },
    ],
    highlights: [
      'Slim one-handed grip (sample feature)',
      'Clean matte sage top trim (sample feature)',
      'Quick peel adhesive strip output',
    ],
    sampleSpecs: [
      { label: 'Print Technology', value: 'Direct Thermal Label (Sample)' },
      { label: 'Form Factor', value: 'Handheld Compact (Sample)' },
    ],
    inTheBox: ['Slim Tag Labeler (Sample)', 'Starter white label roll (Sample)'],
    rating: 4.8,
    reviewCount: 0,
    isFeatured: true,
    isDemo: true,
  },
  {
    slug: 'pocketprint-desk-label-max',
    name: 'Desk Label Pro 2 (Sample)',
    subtitle: 'Label Printer • Wide Shipping Format',
    description:
      'Sample desktop label printer tailored for small D2C brands printing shipping tags, SKU stickers, and batch labels.',
    categorySlug: 'label-printers',
    price: 4499,
    compareAtPrice: 4999,
    stock: 9,
    sku: 'PP-DEMO-015',
    badge: 'Demo Business',
    image: '/images/label-printer.jpg',
    gallery: ['/images/label-printer.jpg', '/images/slim-label-maker.jpg'],
    swatches: [{ name: 'Charcoal', hex: '#20221F' }],
    highlights: [
      'Designed for parcel & shipping tags (sample feature)',
      'Inkless high-contrast output (sample feature)',
      'Compact matte charcoal housing',
    ],
    sampleSpecs: [
      { label: 'Print Technology', value: 'Direct Thermal (Sample Placeholder)' },
      { label: 'Recommended For', value: 'Shipping Tags & Inventory Labels' },
    ],
    inTheBox: ['Desk Label Pro 2 unit (Sample)', 'Starter label pack (Sample)'],
    rating: 4.9,
    reviewCount: 0,
    isFeatured: false,
    isDemo: true,
  },
  {
    slug: 'home-pantry-label-kit',
    name: 'Home & Pantry Label Kit (Sample)',
    subtitle: 'Label Printer + Assorted Jar Labels',
    description:
      'Sample organization kit pairing our Slim Tag Labeler with smudge-resistant adhesive label rolls for kitchens and closets.',
    categorySlug: 'label-printers',
    price: 2999,
    compareAtPrice: null,
    stock: 19,
    sku: 'PP-DEMO-016',
    badge: '',
    image: '/images/slim-label-maker.jpg',
    gallery: ['/images/slim-label-maker.jpg', '/images/thermal-paper-rolls.jpg'],
    swatches: [{ name: 'Warm White', hex: '#F7F6F1' }],
    highlights: [
      'Includes assorted adhesive label rolls (sample)',
      'Great for pantry jars & storage bins',
      'Zero ink cartridges required',
    ],
    sampleSpecs: [
      { label: 'Kit Contents', value: 'Slim Labeler + 2 Label Rolls (Sample)' },
      { label: 'Finish', value: 'Warm White & Sage Trim' },
    ],
    inTheBox: ['Slim Tag Labeler (Sample)', '2 × Pantry Label Rolls (Sample)'],
    rating: 4.7,
    reviewCount: 0,
    isFeatured: false,
    isDemo: true,
  },

  // ==========================================================
  // 4. THERMAL PAPER ROLLS (4 Sample Products)
  // ==========================================================
  {
    slug: 'archival-thermal-paper-pack',
    name: 'Thermal Roll Trio Pack (Sample)',
    subtitle: 'Thermal Paper Rolls • Matte White & Pastel',
    description:
      'Sample refill bundle featuring matte white thermal paper and pastel sticker rolls for everyday creative printing.',
    categorySlug: 'thermal-paper-rolls',
    price: 599,
    compareAtPrice: null,
    stock: 60,
    sku: 'PP-DEMO-004',
    badge: '',
    image: '/images/thermal-paper-rolls.jpg',
    gallery: ['/images/thermal-paper-rolls.jpg', '/images/mini-bluetooth-printer.jpg'],
    swatches: [],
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
    rating: 4.7,
    reviewCount: 0,
    isFeatured: true,
    isDemo: true,
  },
  {
    slug: 'adhesive-studio-label-rolls',
    name: 'Adhesive Label Rolls (Sample)',
    subtitle: 'Thermal Paper Rolls • Die-Cut Stickers',
    description:
      'Sample die-cut adhesive label refill pack crafted for crisp monochrome labeling across jars, folders, and parcels.',
    categorySlug: 'thermal-paper-rolls',
    price: 699,
    compareAtPrice: null,
    stock: 45,
    sku: 'PP-DEMO-006',
    badge: 'Demo Refill',
    image: '/images/thermal-paper-rolls.jpg',
    gallery: ['/images/thermal-paper-rolls.jpg', '/images/label-printer.jpg'],
    swatches: [],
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
    rating: 4.8,
    reviewCount: 0,
    isFeatured: true,
    isDemo: true,
  },
  {
    slug: 'clear-matte-sticker-rolls',
    name: 'Translucent Sticker Rolls (Sample)',
    subtitle: 'Thermal Paper Rolls • Frosted Adhesive',
    description:
      'Sample semi-transparent matte thermal sticker rolls designed for glass jars, notebooks, and minimalist packaging.',
    categorySlug: 'thermal-paper-rolls',
    price: 799,
    compareAtPrice: 899,
    stock: 32,
    sku: 'PP-DEMO-017',
    badge: 'Demo Studio Media',
    image: '/images/thermal-paper-rolls.jpg',
    gallery: ['/images/thermal-paper-rolls.jpg'],
    swatches: [],
    highlights: [
      'Frosted translucent finish (sample feature)',
      'Clean residue-free peel (sample feature)',
      'Ideal for glass bottles & planners',
    ],
    sampleSpecs: [
      { label: 'Pack Contents', value: '2 × Frosted Sticker Rolls (Sample)' },
      { label: 'Finish', value: 'Matte Translucent' },
    ],
    inTheBox: ['2 × Translucent Sticker Rolls (Sample)'],
    rating: 4.9,
    reviewCount: 0,
    isFeatured: false,
    isDemo: true,
  },
  {
    slug: 'pastel-study-note-rolls',
    name: 'Pastel Study Roll Pack (Sample)',
    subtitle: 'Thermal Paper Rolls • Sage, Cream & Sand',
    description:
      'Sample color-coded thermal paper rolls in PocketPrint sage, warm cream, and soft sand tones for study notes.',
    categorySlug: 'thermal-paper-rolls',
    price: 649,
    compareAtPrice: null,
    stock: 50,
    sku: 'PP-DEMO-018',
    badge: '',
    image: '/images/thermal-paper-rolls.jpg',
    gallery: ['/images/thermal-paper-rolls.jpg'],
    swatches: [
      { name: 'Sage Green', hex: '#B8C8B4' },
      { name: 'Soft Beige', hex: '#E9E7DD' },
    ],
    highlights: [
      'Three calming pastel shades (sample feature)',
      'Smooth non-glare paper surface',
      'Great for color-coding flashcards',
    ],
    sampleSpecs: [
      { label: 'Pack Contents', value: '3 × Pastel Thermal Rolls (Sample)' },
      { label: 'Colors', value: 'Sage, Cream, Soft Sand' },
    ],
    inTheBox: ['3 × Pastel Thermal Paper Rolls (Sample)'],
    rating: 4.8,
    reviewCount: 0,
    isFeatured: false,
    isDemo: true,
  },

  // ==========================================================
  // 5. PRINTER ACCESSORIES (4 Sample Products)
  // ==========================================================
  {
    slug: 'sage-felt-travel-kit',
    name: 'Sage Travel Sleeve Kit (Sample)',
    subtitle: 'Printer Accessories • Felt Pouch & Studio Clips',
    description:
      'Structured matte sage felt carry sleeve paired with minimalist anodized desk clips for daily travel protection.',
    categorySlug: 'printer-accessories',
    price: 899,
    compareAtPrice: null,
    stock: 30,
    sku: 'PP-DEMO-005',
    badge: '',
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
    rating: 4.8,
    reviewCount: 0,
    isFeatured: true,
    isDemo: true,
  },
  {
    slug: 'desk-organizer-dock-clips',
    name: 'Studio Desk Clip Duo (Sample)',
    subtitle: 'Printer Accessories • Anodized Charcoal',
    description:
      'Weighted matte charcoal desk clips built to keep charging cords and thermal paper strips tidy on minimal workspaces.',
    categorySlug: 'printer-accessories',
    price: 499,
    compareAtPrice: null,
    stock: 40,
    sku: 'PP-DEMO-008',
    badge: '',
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
    rating: 4.7,
    reviewCount: 0,
    isFeatured: false,
    isDemo: true,
  },
  {
    slug: 'matte-hardshell-carry-case',
    name: 'Matte Hardshell Carry Case (Sample)',
    subtitle: 'Printer Accessories • Charcoal Protective Shell',
    description:
      'Sample structured travel case with internal mesh pocket for storing a mini thermal printer and spare paper rolls.',
    categorySlug: 'printer-accessories',
    price: 1099,
    compareAtPrice: 1299,
    stock: 20,
    sku: 'PP-DEMO-019',
    badge: 'Demo Travel',
    image: '/images/travel-case-stand.jpg',
    gallery: ['/images/travel-case-stand.jpg', '/images/printer-accessories.jpg'],
    swatches: [{ name: 'Charcoal', hex: '#20221F' }],
    highlights: [
      'Crush-resistant travel shell (sample feature)',
      'Dedicated pocket for spare rolls (sample feature)',
      'Smooth matte exterior',
    ],
    sampleSpecs: [
      { label: 'Material', value: 'Molded Matte EVA & Felt Lining (Sample)' },
      { label: 'Color', value: 'Matte Charcoal' },
    ],
    inTheBox: ['Matte Hardshell Carry Case (Sample)'],
    rating: 4.8,
    reviewCount: 0,
    isFeatured: true,
    isDemo: true,
  },
  {
    slug: 'minimal-desk-stand-tray',
    name: 'Minimal Desk Stand & Tray (Sample)',
    subtitle: 'Printer Accessories • Warm Beige & Charcoal',
    description:
      'Sample angled desk cradle keeping your label maker or portable printer steady for clean one-handed tear-offs.',
    categorySlug: 'printer-accessories',
    price: 1299,
    compareAtPrice: null,
    stock: 14,
    sku: 'PP-DEMO-020',
    badge: '',
    image: '/images/travel-case-stand.jpg',
    gallery: ['/images/travel-case-stand.jpg', '/images/label-printer.jpg'],
    swatches: [
      { name: 'Charcoal', hex: '#20221F' },
      { name: 'Soft Beige', hex: '#E9E7DD' },
    ],
    highlights: [
      'Non-slip weighted desk base (sample feature)',
      'Angled ergonomic feed posture (sample feature)',
      'Built-in spare roll slot',
    ],
    sampleSpecs: [
      { label: 'Material', value: 'Weighted Alloy & Felt Pad (Sample)' },
      { label: 'Compatibility', value: 'Demo PocketPrint Desk & Mini Units' },
    ],
    inTheBox: ['Minimal Desk Stand & Tray (Sample)'],
    rating: 4.9,
    reviewCount: 0,
    isFeatured: false,
    isDemo: true,
  },
];

const DEMO_REVIEWS = [
  {
    productSlug: 'pocketprint-one-portable-thermal',
    authorName: 'Aarav M. (Sample Reviewer)',
    authorRole: 'Product Designer',
    rating: 5,
    title: 'Clean industrial design',
    comment: 'Clean industrial styling that looks right at home beside my sketchbook and laptop.',
    isVerifiedPurchase: false,
    isDemo: true,
  },
  {
    productSlug: 'pocketprint-one-portable-thermal',
    authorName: 'Diya R. (Sample Reviewer)',
    authorRole: 'Creative Planner',
    rating: 5,
    title: 'Simple everyday workflow',
    comment: 'Compact enough for daily carry and super quick for printing checklists.',
    isVerifiedPurchase: false,
    isDemo: true,
  },
  {
    productSlug: 'pocketprint-mini-bluetooth',
    authorName: 'Rohan S. (Sample Reviewer)',
    authorRole: 'Architecture Student',
    rating: 5,
    title: 'Great for quick study strips',
    comment: 'Having zero ink to refill makes quick study diagrams and to-do strips remarkably simple.',
    isVerifiedPurchase: false,
    isDemo: true,
  },
  {
    productSlug: 'pocketprint-studio-label-pro',
    authorName: 'Meera K. (Sample Reviewer)',
    authorRole: 'Independent Studio Owner',
    rating: 5,
    title: 'Neat packaging labels',
    comment: 'Labeling small batch orders feels effortless without bulky desktop hardware.',
    isVerifiedPurchase: false,
    isDemo: true,
  },
];

async function runSeed() {
  try {
    await connectDatabase();

    const categoryMap = new Map();

    for (const catData of DEMO_CATEGORIES) {
      const category = await Category.findOneAndUpdate(
        { slug: catData.slug },
        { $set: catData },
        { upsert: true, new: true, runValidators: true }
      );
      categoryMap.set(category.slug, category);
    }

    const productMap = new Map();

    for (const prodData of DEMO_PRODUCTS) {
      const category = categoryMap.get(prodData.categorySlug);
      if (!category) {
        throw new Error(`Missing category for slug ${prodData.categorySlug}`);
      }

      const payload = {
        ...prodData,
        category: category._id,
        categoryLabel: category.name,
        isActive: true,
      };

      const product = await Product.findOneAndUpdate(
        { slug: prodData.slug },
        { $set: payload },
        { upsert: true, new: true, runValidators: true }
      );
      productMap.set(product.slug, product);
    }

    const seededProductIds = Array.from(productMap.values()).map((p) => p._id);
    await Review.deleteMany({ product: { $in: seededProductIds }, isDemo: true });

    for (const rev of DEMO_REVIEWS) {
      const product = productMap.get(rev.productSlug);
      if (!product) continue;

      await Review.create({
        product: product._id,
        user: null,
        authorName: rev.authorName,
        authorRole: rev.authorRole,
        rating: rev.rating,
        title: rev.title,
        comment: rev.comment,
        isVerifiedPurchase: rev.isVerifiedPurchase,
        isDemo: rev.isDemo,
      });
    }

    await Coupon.findOneAndUpdate(
      { code: 'DEMO10' },
      {
        $set: {
          code: 'DEMO10',
          description: 'Demo sample coupon (10% off up to ₹500 on orders ₹1,000+)',
          discountType: 'percentage',
          discountValue: 10,
          minOrderAmount: 1000,
          maxDiscountAmount: 500,
          usageLimit: null,
          expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          isActive: true,
        },
      },
      { upsert: true, new: true, runValidators: true }
    );

    console.log(
      `Seeded ${categoryMap.size} demo categories, ${productMap.size} demo products, ${DEMO_REVIEWS.length} sample reviews, and 1 demo coupon (DEMO10).`
    );
  } catch (error) {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

runSeed();
