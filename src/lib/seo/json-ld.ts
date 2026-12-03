import { siteConfig } from '@/config/site';
import type { BlogPost, Faq } from '@/types/database';
import type { PublicProductWithFactory } from '@/lib/data/fallback';

export function buildOrganizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteConfig.name,
    legalName: siteConfig.legalName,
    url: siteConfig.url,
    email: siteConfig.contact.email,
    description: siteConfig.description,
    areaServed: ['GB', 'EU', 'US', 'CA', 'AU', 'AE', 'BD'],
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Gazipur / Dhaka',
      addressRegion: 'Dhaka Division',
      addressCountry: 'BD',
    },
    sameAs: [siteConfig.social.linkedin].filter(Boolean),
  };
}

export function buildLocalBusinessJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: siteConfig.name,
    description: siteConfig.description,
    url: siteConfig.url,
    email: siteConfig.contact.email,
    priceRange: '$$',
    address: {
      '@type': 'PostalAddress',
      streetAddress: siteConfig.contact.officeAddress,
      addressLocality: 'Gazipur',
      addressRegion: 'Dhaka',
      addressCountry: 'BD',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 23.9999,
      longitude: 90.4203,
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
        opens: '09:00',
        closes: '18:00',
      },
    ],
  };
}

export function buildBreadcrumbJsonLd(items: { label: string; href?: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      ...(item.href ? { item: `${siteConfig.url}${item.href}` } : {}),
    })),
  };
}

export function buildFaqPageJsonLd(faqs: Faq[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function buildProductJsonLd(product: PublicProductWithFactory) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: product.description,
    url: `${siteConfig.url}/products/${product.slug}`,
    ...(product.images[0]
      ? {
          image: product.images[0].startsWith('http')
            ? product.images[0]
            : `${siteConfig.url}${product.images[0]}`,
        }
      : {}),
    category: product.industry?.name ?? 'Bangladesh Export Manufacturing',
    brand: {
      '@type': 'Brand',
      name: product.factory?.name ?? siteConfig.name,
    },
    offers: {
      '@type': 'Offer',
      availability: 'https://schema.org/InStock',
      priceCurrency: 'USD',
      url: `${siteConfig.url}/rfq?product=${encodeURIComponent(product.slug)}`,
      seller: {
        '@type': 'Organization',
        name: siteConfig.name,
      },
    },
  };
}

export function buildArticleJsonLd(post: BlogPost) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    url: `${siteConfig.url}/blog/${post.slug}`,
    datePublished: post.published_at || post.created_at,
    dateModified: post.updated_at,
    keywords: post.target_keyword || undefined,
    author: {
      '@type': 'Organization',
      name: siteConfig.name,
      url: siteConfig.url,
    },
    publisher: {
      '@type': 'Organization',
      name: siteConfig.name,
      url: siteConfig.url,
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${siteConfig.url}/blog/${post.slug}`,
    },
  };
}
