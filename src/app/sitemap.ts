import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/site';
import { getActiveIndustries, getPublicProducts, searchPublicFactories } from '@/lib/data/public';
import { getPublishedBlogPosts } from '@/lib/data/blog';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = siteConfig.url.replace(/\/$/, '');
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${baseUrl}/industries`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/factories`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/products`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${baseUrl}/rfq`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${baseUrl}/how-it-works`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/services`, lastModified: now, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${baseUrl}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/blog`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/legal/terms`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/legal/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    {
      url: `${baseUrl}/legal/non-circumvention`,
      lastModified: now,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ];

  const [industries, factoryResult, productResult, blogPosts] = await Promise.all([
    getActiveIndustries(),
    searchPublicFactories({ page: 1, pageSize: 24 }),
    getPublicProducts({ page: 1, pageSize: 24 }),
    getPublishedBlogPosts(100),
  ]);

  const industryEntries: MetadataRoute.Sitemap = industries.map((ind) => ({
    url: `${baseUrl}/industries/${ind.slug}`,
    lastModified: new Date(ind.updated_at),
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  const factoryEntries: MetadataRoute.Sitemap = factoryResult.factories
    .filter((f) => !f.is_demo)
    .map((f) => ({
      url: `${baseUrl}/factories/${f.slug}`,
      lastModified: new Date(f.updated_at),
      changeFrequency: 'weekly',
      priority: 0.8,
    }));

  const productEntries: MetadataRoute.Sitemap = productResult.products
    .filter((p) => !p.is_demo)
    .map((p) => ({
      url: `${baseUrl}/products/${p.slug}`,
      lastModified: new Date(p.updated_at),
      changeFrequency: 'weekly',
      priority: 0.75,
    }));

  const blogEntries: MetadataRoute.Sitemap = blogPosts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.updated_at),
    changeFrequency: 'monthly',
    priority: 0.75,
  }));

  return [
    ...staticRoutes,
    ...industryEntries,
    ...factoryEntries,
    ...productEntries,
    ...blogEntries,
  ];
}
