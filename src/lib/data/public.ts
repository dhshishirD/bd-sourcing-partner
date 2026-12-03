import { isSupabaseConfigured } from '@/lib/supabase/env';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { FactoryPhoto, Faq, Industry, Product, PublicFactory } from '@/types/database';
import {
  FALLBACK_FACTORIES,
  FALLBACK_FAQS,
  FALLBACK_INDUSTRIES,
  FALLBACK_PRODUCTS,
  type PublicFactoryWithRelations,
  type PublicProductWithFactory,
} from './fallback';

export type MoqRangeKey = 'all' | 'under-300' | '300-500' | '500-1000' | '1000-plus';

export interface FactorySearchParams {
  q?: string;
  industry?: string;
  city?: string;
  moq?: MoqRangeKey;
  certification?: string;
  verifiedOnly?: boolean;
  page?: number;
  pageSize?: number;
}

export async function getActiveIndustries(): Promise<Industry[]> {
  if (!isSupabaseConfigured()) return FALLBACK_INDUSTRIES;

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('industries')
    .select('*')
    .eq('is_active', true)
    .order('display_order', { ascending: true });

  if (error || !data || data.length === 0) return FALLBACK_INDUSTRIES;
  return data as Industry[];
}

export async function getIndustryBySlug(slug: string): Promise<Industry | null> {
  if (!isSupabaseConfigured()) {
    return FALLBACK_INDUSTRIES.find((i) => i.slug === slug) ?? null;
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('industries')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .single();

  if (error || !data) {
    return FALLBACK_INDUSTRIES.find((i) => i.slug === slug) ?? null;
  }
  return data as Industry;
}

export async function getPublishedFaqs(): Promise<Faq[]> {
  if (!isSupabaseConfigured()) return FALLBACK_FAQS;

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('faqs')
    .select('*')
    .eq('is_published', true)
    .order('display_order', { ascending: true });

  if (error || !data || data.length === 0) return FALLBACK_FAQS;
  return data as Faq[];
}

function matchesMoq(moq: number | null, range: MoqRangeKey | undefined): boolean {
  if (!range || range === 'all') return true;
  if (moq === null) return false;
  switch (range) {
    case 'under-300':
      return moq <= 300;
    case '300-500':
      return moq >= 300 && moq <= 500;
    case '500-1000':
      return moq >= 500 && moq <= 1000;
    case '1000-plus':
      return moq >= 1000;
    default:
      return true;
  }
}

export async function searchPublicFactories(
  params: FactorySearchParams = {}
): Promise<{
  factories: PublicFactoryWithRelations[];
  total: number;
  page: number;
  pageSize: number;
  isFallbackData: boolean;
}> {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(24, Math.max(1, params.pageSize ?? 9));

  if (!isSupabaseConfigured()) {
    let filtered = [...FALLBACK_FACTORIES];
    if (params.q?.trim()) {
      const needle = params.q.trim().toLowerCase();
      filtered = filtered.filter(
        (f) =>
          f.name.toLowerCase().includes(needle) ||
          f.description.toLowerCase().includes(needle) ||
          f.city.toLowerCase().includes(needle) ||
          f.certifications.some((c) => c.toLowerCase().includes(needle))
      );
    }
    if (params.industry) {
      filtered = filtered.filter((f) => f.industries.some((i) => i.slug === params.industry));
    }
    if (params.city) {
      filtered = filtered.filter((f) => f.city.toLowerCase() === params.city!.toLowerCase());
    }
    if (params.certification) {
      filtered = filtered.filter((f) => f.certifications.includes(params.certification!));
    }
    if (params.moq && params.moq !== 'all') {
      filtered = filtered.filter((f) => matchesMoq(f.moq, params.moq));
    }
    if (params.verifiedOnly) {
      filtered = filtered.filter((f) => f.status === 'verified');
    }

    const total = filtered.length;
    const start = (page - 1) * pageSize;
    return {
      factories: filtered.slice(start, start + pageSize),
      total,
      page,
      pageSize,
      isFallbackData: true,
    };
  }

  const supabase = await createSupabaseServerClient();

  let allowedFactoryIds: string[] | null = null;
  if (params.industry) {
    const { data: ind } = await supabase
      .from('industries')
      .select('id')
      .eq('slug', params.industry)
      .single<{ id: string }>();

    if (!ind) {
      return { factories: [], total: 0, page, pageSize, isFallbackData: false };
    }

    const { data: joins } = await supabase
      .from('factory_industries')
      .select('factory_id')
      .eq('industry_id', ind.id);

    allowedFactoryIds = (joins ?? []).map((j) => j.factory_id as string);
    if (allowedFactoryIds.length === 0) {
      return { factories: [], total: 0, page, pageSize, isFallbackData: false };
    }
  }

  // Strictly query the contact-safe public_factories view
  let query = supabase
    .from('public_factories')
    .select('*', { count: 'exact' })
    .order('is_featured', { ascending: false })
    .order('verified_at', { ascending: false, nullsFirst: false });

  if (allowedFactoryIds) {
    query = query.in('id', allowedFactoryIds);
  }
  if (params.q?.trim()) {
    query = query.textSearch('fts', params.q.trim(), { type: 'websearch', config: 'english' });
  }
  if (params.city) {
    query = query.eq('city', params.city);
  }
  if (params.certification) {
    query = query.contains('certifications', [params.certification]);
  }
  if (params.moq === 'under-300') {
    query = query.lte('moq', 300);
  } else if (params.moq === '300-500') {
    query = query.gte('moq', 300).lte('moq', 500);
  } else if (params.moq === '500-1000') {
    query = query.gte('moq', 500).lte('moq', 1000);
  } else if (params.moq === '1000-plus') {
    query = query.gte('moq', 1000);
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  const { data: rows, count, error } = await query.range(from, to);

  if (error || !rows) {
    return { factories: [], total: 0, page, pageSize, isFallbackData: false };
  }

  const factories = rows as PublicFactory[];
  const ids = factories.map((f) => f.id);

  if (ids.length === 0) {
    return { factories: [], total: count ?? 0, page, pageSize, isFallbackData: false };
  }

  const [{ data: fiRows }, { data: photoRows }] = await Promise.all([
    supabase
      .from('factory_industries')
      .select('factory_id, industries(id, name, slug)')
      .in('factory_id', ids),
    supabase
      .from('factory_photos')
      .select('factory_id, storage_path, display_order')
      .in('factory_id', ids)
      .order('display_order', { ascending: true }),
  ]);

  const industriesByFactory = new Map<string, Pick<Industry, 'id' | 'name' | 'slug'>[]>();
  for (const row of fiRows ?? []) {
    const fId = row.factory_id as string;
    const ind = row.industries as unknown as Pick<Industry, 'id' | 'name' | 'slug'> | null;
    if (!ind) continue;
    const list = industriesByFactory.get(fId) ?? [];
    list.push(ind);
    industriesByFactory.set(fId, list);
  }

  const coverByFactory = new Map<string, string>();
  for (const p of photoRows ?? []) {
    const fId = p.factory_id as string;
    if (!coverByFactory.has(fId) && typeof p.storage_path === 'string') {
      coverByFactory.set(fId, p.storage_path);
    }
  }

  const enriched: PublicFactoryWithRelations[] = factories.map((f) => ({
    ...f,
    industries: industriesByFactory.get(f.id) ?? [],
    coverImage: coverByFactory.get(f.id) ?? null,
  }));

  return {
    factories: enriched,
    total: count ?? enriched.length,
    page,
    pageSize,
    isFallbackData: false,
  };
}

export async function getFeaturedFactories(limit = 4): Promise<PublicFactoryWithRelations[]> {
  const { factories } = await searchPublicFactories({ page: 1, pageSize: limit });
  return factories;
}

export async function getPublicFactoryBySlug(slug: string): Promise<{
  factory: PublicFactoryWithRelations;
  photos: FactoryPhoto[];
  products: Product[];
} | null> {
  if (!isSupabaseConfigured()) {
    const found = FALLBACK_FACTORIES.find((f) => f.slug === slug);
    if (!found) return null;
    const products = FALLBACK_PRODUCTS.filter((p) => p.factory_id === found.id);
    const photos: FactoryPhoto[] = found.coverImage
      ? [
          {
            id: `photo-${found.id}`,
            factory_id: found.id,
            storage_path: found.coverImage,
            caption: `On-site verification visit photo — ${found.city}`,
            photo_type: 'verification_visit',
            display_order: 0,
            created_at: found.created_at,
          },
        ]
      : [];
    return { factory: found, photos, products };
  }

  const supabase = await createSupabaseServerClient();
  const { data: factory, error } = await supabase
    .from('public_factories')
    .select('*')
    .eq('slug', slug)
    .single<PublicFactory>();

  if (error || !factory) return null;

  const [{ data: fiRows }, { data: photos }, { data: products }] = await Promise.all([
    supabase
      .from('factory_industries')
      .select('industries(id, name, slug)')
      .eq('factory_id', factory.id),
    supabase
      .from('factory_photos')
      .select('*')
      .eq('factory_id', factory.id)
      .order('display_order', { ascending: true }),
    supabase
      .from('products')
      .select('*')
      .eq('factory_id', factory.id)
      .eq('status', 'published')
      .order('created_at', { ascending: false }),
  ]);

  const industries: Pick<Industry, 'id' | 'name' | 'slug'>[] = [];
  for (const row of fiRows ?? []) {
    const ind = row.industries as unknown as Pick<Industry, 'id' | 'name' | 'slug'> | null;
    if (ind) industries.push(ind);
  }

  return {
    factory: {
      ...factory,
      industries,
      coverImage: (photos?.[0]?.storage_path as string | undefined) ?? null,
    },
    photos: (photos ?? []) as FactoryPhoto[],
    products: (products ?? []) as Product[],
  };
}

export async function getPublicProducts(params: {
  q?: string;
  industry?: string;
  page?: number;
  pageSize?: number;
} = {}): Promise<{
  products: PublicProductWithFactory[];
  total: number;
  page: number;
  pageSize: number;
}> {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(24, Math.max(1, params.pageSize ?? 12));

  if (!isSupabaseConfigured()) {
    let filtered = [...FALLBACK_PRODUCTS];
    if (params.q?.trim()) {
      const needle = params.q.trim().toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.title.toLowerCase().includes(needle) || p.description.toLowerCase().includes(needle)
      );
    }
    if (params.industry) {
      filtered = filtered.filter((p) => p.industry?.slug === params.industry);
    }
    const start = (page - 1) * pageSize;
    return {
      products: filtered.slice(start, start + pageSize),
      total: filtered.length,
      page,
      pageSize,
    };
  }

  const supabase = await createSupabaseServerClient();
  let industryId: string | null = null;
  if (params.industry) {
    const { data: ind } = await supabase
      .from('industries')
      .select('id')
      .eq('slug', params.industry)
      .single<{ id: string }>();
    if (!ind) return { products: [], total: 0, page, pageSize };
    industryId = ind.id;
  }

  let query = supabase
    .from('products')
    .select('*', { count: 'exact' })
    .eq('status', 'published')
    .order('created_at', { ascending: false });

  if (industryId) query = query.eq('industry_id', industryId);
  if (params.q?.trim()) {
    query = query.textSearch('fts', params.q.trim(), { type: 'websearch', config: 'english' });
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  const { data: rows, count } = await query.range(from, to);
  const productRows = (rows ?? []) as Product[];

  if (productRows.length === 0) {
    return { products: [], total: count ?? 0, page, pageSize };
  }

  const factoryIds = [...new Set(productRows.map((p) => p.factory_id))];
  const industryIds = [...new Set(productRows.map((p) => p.industry_id).filter(Boolean) as string[])];

  const [{ data: factoryRows }, { data: industryRows }] = await Promise.all([
    supabase
      .from('public_factories')
      .select('id, name, slug, city, verified_at')
      .in('id', factoryIds),
    industryIds.length > 0
      ? supabase.from('industries').select('id, name, slug').in('id', industryIds)
      : Promise.resolve({ data: [] }),
  ]);

  const fMap = new Map(
    (factoryRows ?? []).map((f) => [
      f.id as string,
      f as Pick<PublicFactory, 'id' | 'name' | 'slug' | 'city' | 'verified_at'>,
    ])
  );
  const iMap = new Map(
    (industryRows ?? []).map((i) => [
      i.id as string,
      i as Pick<Industry, 'id' | 'name' | 'slug'>,
    ])
  );

  const enriched: PublicProductWithFactory[] = productRows.map((p) => ({
    ...p,
    factory: fMap.get(p.factory_id) ?? null,
    industry: p.industry_id ? (iMap.get(p.industry_id) ?? null) : null,
  }));

  return {
    products: enriched,
    total: count ?? enriched.length,
    page,
    pageSize,
  };
}

export async function getPublicProductBySlug(
  slug: string
): Promise<PublicProductWithFactory | null> {
  if (!isSupabaseConfigured()) {
    return FALLBACK_PRODUCTS.find((p) => p.slug === slug) ?? null;
  }

  const supabase = await createSupabaseServerClient();
  const { data: product, error } = await supabase
    .from('products')
    .select('*')
    .eq('slug', slug)
    .eq('status', 'published')
    .single<Product>();

  if (error || !product) return null;

  const [{ data: factory }, { data: industry }] = await Promise.all([
    supabase
      .from('public_factories')
      .select('id, name, slug, city, verified_at')
      .eq('id', product.factory_id)
      .single<Pick<PublicFactory, 'id' | 'name' | 'slug' | 'city' | 'verified_at'>>(),
    product.industry_id
      ? supabase
          .from('industries')
          .select('id, name, slug')
          .eq('id', product.industry_id)
          .single<Pick<Industry, 'id' | 'name' | 'slug'>>()
      : Promise.resolve({ data: null }),
  ]);

  return {
    ...product,
    factory: factory ?? null,
    industry: industry ?? null,
  };
}
