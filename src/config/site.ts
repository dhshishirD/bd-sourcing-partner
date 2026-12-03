/**
 * Central brand and platform configuration.
 * Rename the entire platform by updating `name`, `shortName`, `legalName`, and `domain` here.
 */

export const siteConfig = {
  name: 'BD Sourcing Partner',
  shortName: 'BDSP',
  legalName: 'BD Sourcing Partner',
  tagline: 'Your trusted sourcing partner in Bangladesh',
  description:
    'Connect with physically verified manufacturers in Gazipur, Dhaka, and across Bangladesh. Submit an RFQ, review vetted factory capabilities, and source with on-the-ground quality control.',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  locale: 'en',
  supportedLocales: ['en'] as const, // Add 'bn' when Bangla translations are ready

  contact: {
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'sourcing@bdsourcingpartner.com',
    whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '8801700000000',
    officeLocation: 'Gazipur & Dhaka, Bangladesh',
    officeAddress: 'Gazipur Sadar / Uttara Sector, Dhaka Division, Bangladesh',
    businessHours: 'Sunday – Thursday, 9:00 AM – 6:00 PM (BST / UTC+6)',
  },

  social: {
    linkedin: 'https://www.linkedin.com',
  },

  analytics: {
    gaMeasurementId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '',
    googleSiteVerification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || '',
  },

  navigation: {
    primary: [
      { key: 'industries', href: '/industries' },
      { key: 'factories', href: '/factories' },
      { key: 'products', href: '/products' },
      { key: 'howItWorks', href: '/how-it-works' },
      { key: 'services', href: '/services' },
      { key: 'blog', href: '/blog' },
    ],
    footer: {
      platform: [
        { label: 'Submit an RFQ', href: '/rfq' },
        { label: 'Verified Factories', href: '/factories' },
        { label: 'Product Samples', href: '/products' },
        { label: 'Industries', href: '/industries' },
        { label: 'Become a Verified Factory', href: '/register?role=factory' },
      ],
      services: [
        { label: 'How It Works', href: '/how-it-works' },
        { label: 'Services & Pricing', href: '/services' },
        { label: 'About Us', href: '/about' },
        { label: 'Sourcing Insights', href: '/blog' },
        { label: 'Contact Us', href: '/contact' },
      ],
      legal: [
        { label: 'Terms of Service', href: '/legal/terms' },
        { label: 'Privacy Policy', href: '/legal/privacy' },
        { label: 'Commission & Non-Circumvention', href: '/legal/non-circumvention' },
      ],
    },
  },

  industrialClusters: [
    'Gazipur',
    'Dhaka',
    'Savar / Ashulia',
    'Narayanganj',
    'Tongi',
    'Chattogram',
    'Other',
  ] as const,

  certifications: [
    'LEED',
    'BSCI',
    'SEDEX',
    'WRAP',
    'OEKO-TEX',
    'GOTS',
    'ISO 9001',
    'ISO 14001',
    'GMP / DGDA',
    'LWG',
    'HACCP',
    'Halal',
    'RSC / Accord',
  ] as const,

  currencies: ['USD', 'EUR', 'GBP', 'AUD', 'CAD'] as const,
} as const;

export type IndustrialCluster = (typeof siteConfig.industrialClusters)[number];
export type CertificationCode = (typeof siteConfig.certifications)[number];
export type SupportedCurrency = (typeof siteConfig.currencies)[number];
