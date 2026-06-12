/**
 * Category configs: keyword matchers, colour themes, sections, and CTAs.
 * resolveCategory(business) walks this list in order — first match wins.
 */

export const CATEGORIES = [
  {
    key: 'restaurant',
    label: 'Restaurant & Food',
    primaryCta: 'Order Now',
    secondaryCta: 'View Menu',
    keywords: [
      'restaurant', 'pizza', 'cafe', 'bakery', 'bar', 'grill', 'bistro',
      'diner', 'eatery', 'burger', 'sushi', 'thai', 'chinese', 'mexican',
      'italian', 'indian', 'bbq', 'steakhouse', 'seafood', 'food truck',
      'coffee', 'boba', 'brunch', 'tapas', 'pub', 'brewery', 'winery',
    ],
    theme: {
      primary: '#D97706',      // amber-600
      secondary: '#92400E',    // amber-800
      accent: '#FEF3C7',       // amber-50
      font: "'Playfair Display', Georgia, serif",
      bodyFont: "'Inter', system-ui, sans-serif",
    },
    sections: ['hero', 'menu_highlights', 'hours_location', 'gallery', 'reviews', 'order_cta'],
    heroTagline: 'Fresh flavours, made with love.',
    schemaType: 'Restaurant',
  },

  {
    key: 'trades',
    label: 'Trades & Home Services',
    primaryCta: 'Get a Free Quote',
    secondaryCta: 'Call Now',
    keywords: [
      'plumber', 'plumbing', 'electrician', 'electrical', 'hvac', 'roofing',
      'roofer', 'landscaping', 'lawn', 'pest control', 'painting', 'painter',
      'carpenter', 'carpentry', 'handyman', 'locksmith', 'gutters', 'fencing',
      'concrete', 'flooring', 'tiling', 'cleaning', 'junk removal', 'moving',
      'garage door', 'pool service', 'window cleaning', 'pressure washing',
    ],
    theme: {
      primary: '#1D4ED8',      // blue-700
      secondary: '#1E3A5F',    // dark navy
      accent: '#DBEAFE',       // blue-100
      font: "'Montserrat', 'Helvetica Neue', sans-serif",
      bodyFont: "'Inter', system-ui, sans-serif",
    },
    sections: ['hero', 'services', 'why_us', 'service_area', 'reviews', 'quote_cta'],
    heroTagline: 'Licensed, insured, and ready to help.',
    schemaType: 'HomeAndConstructionBusiness',
  },

  {
    key: 'salon',
    label: 'Beauty & Wellness',
    primaryCta: 'Book Appointment',
    secondaryCta: 'View Services',
    keywords: [
      'salon', 'hair', 'spa', 'nail', 'nails', 'barber', 'barbershop',
      'beauty', 'waxing', 'lash', 'eyebrow', 'tanning', 'massage', 'skincare',
      'esthetician', 'makeup', 'blowout', 'color', 'balayage', 'keratin',
    ],
    theme: {
      primary: '#BE185D',      // pink-700
      secondary: '#831843',    // pink-900
      accent: '#FCE7F3',       // pink-100
      font: "'Cormorant Garamond', Georgia, serif",
      bodyFont: "'Inter', system-ui, sans-serif",
    },
    sections: ['hero', 'services_menu', 'team', 'gallery', 'reviews', 'booking_cta'],
    heroTagline: 'Look good. Feel amazing.',
    schemaType: 'BeautySalon',
  },

  {
    key: 'medical',
    label: 'Medical & Health',
    primaryCta: 'Book Appointment',
    secondaryCta: 'Learn More',
    keywords: [
      'dentist', 'dental', 'doctor', 'clinic', 'pharmacy', 'pharmacist',
      'chiropractor', 'optometrist', 'optician', 'podiatrist', 'orthodontist',
      'pediatric', 'urgent care', 'medical', 'health', 'therapy', 'therapist',
      'counseling', 'mental health', 'physical therapy', 'rehab', 'acupuncture',
      'veterinarian', 'vet', 'animal hospital',
    ],
    theme: {
      primary: '#0369A1',      // sky-700
      secondary: '#0C4A6E',    // sky-900
      accent: '#E0F2FE',       // sky-100
      font: "'Source Sans Pro', 'Helvetica Neue', sans-serif",
      bodyFont: "'Inter', system-ui, sans-serif",
    },
    sections: ['hero', 'services', 'insurance', 'team', 'reviews', 'appointment_cta'],
    heroTagline: 'Your health is our priority.',
    schemaType: 'MedicalBusiness',
  },

  {
    key: 'legal',
    label: 'Legal & Professional Services',
    primaryCta: 'Free Consultation',
    secondaryCta: 'Learn More',
    keywords: [
      'lawyer', 'attorney', 'law firm', 'accountant', 'accounting', 'cpa',
      'bookkeeper', 'financial advisor', 'insurance agent', 'real estate agent',
      'realtor', 'mortgage', 'notary', 'paralegal', 'tax', 'estate planning',
      'immigration', 'personal injury', 'family law', 'criminal defense',
    ],
    theme: {
      primary: '#374151',      // gray-700
      secondary: '#111827',    // gray-900
      accent: '#F3F4F6',       // gray-100
      font: "'Libre Baskerville', Georgia, serif",
      bodyFont: "'Inter', system-ui, sans-serif",
    },
    sections: ['hero', 'practice_areas', 'credentials', 'process', 'reviews', 'consultation_cta'],
    heroTagline: 'Trusted expertise when it matters most.',
    schemaType: 'LegalService',
  },

  {
    key: 'retail',
    label: 'Retail & Shopping',
    primaryCta: 'Shop Now',
    secondaryCta: 'View Products',
    keywords: [
      'shop', 'store', 'boutique', 'florist', 'flower', 'jewelry', 'jewellery',
      'gift', 'clothing', 'apparel', 'shoes', 'hardware', 'furniture',
      'antique', 'books', 'bookstore', 'toy', 'pet store', 'garden center',
      'nursery', 'sporting goods', 'outdoor', 'music store', 'electronics',
    ],
    theme: {
      primary: '#7C3AED',      // violet-600
      secondary: '#4C1D95',    // violet-900
      accent: '#EDE9FE',       // violet-100
      font: "'Nunito', 'Helvetica Neue', sans-serif",
      bodyFont: "'Inter', system-ui, sans-serif",
    },
    sections: ['hero', 'featured_products', 'categories', 'about', 'reviews', 'shop_cta'],
    heroTagline: 'Discover something you\'ll love.',
    schemaType: 'Store',
  },

  {
    key: 'generic',
    label: 'General Business',
    primaryCta: 'Get in Touch',
    secondaryCta: 'Learn More',
    keywords: [],          // catch-all — always matches last
    theme: {
      primary: '#059669',      // emerald-600
      secondary: '#065F46',    // emerald-900
      accent: '#D1FAE5',       // emerald-100
      font: "'Inter', system-ui, sans-serif",
      bodyFont: "'Inter', system-ui, sans-serif",
    },
    sections: ['hero', 'services', 'about', 'location', 'reviews', 'contact_cta'],
    heroTagline: 'Serving the local community with pride.',
    schemaType: 'LocalBusiness',
  },
];

/**
 * Match a business record to its category config.
 * Checks business.category and business.name (lower-cased) against keyword lists.
 *
 * @param {{ name: string, category?: string, subcategory?: string }} business
 * @returns {object} category config object
 */
export function resolveCategory(business) {
  const haystack = [
    business.category ?? '',
    business.subcategory ?? '',
    business.name ?? '',
  ]
    .join(' ')
    .toLowerCase();

  for (const cat of CATEGORIES) {
    if (cat.keywords.length === 0) continue; // skip generic until the end
    if (cat.keywords.some((kw) => haystack.includes(kw))) {
      return cat;
    }
  }

  // Fallback: generic
  return CATEGORIES[CATEGORIES.length - 1];
}
