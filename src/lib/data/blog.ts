import { isSupabaseConfigured } from '@/lib/supabase/env';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { BlogPost, Industry } from '@/types/database';

export interface PublishedBlogPost extends BlogPost {
  industry?: Pick<Industry, 'id' | 'name' | 'slug'> | null;
}

export async function getPublishedBlogPosts(limit = 30): Promise<PublishedBlogPost[]> {
  if (!isSupabaseConfigured()) return [];

  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from('blog_posts')
    .select('*, industries(id, name, slug)')
    .eq('status', 'published')
    .order('published_at', { ascending: false, nullsFirst: false })
    .limit(limit);

  return (data ?? []).map((row) => {
    const ind = row.industries as unknown as Pick<Industry, 'id' | 'name' | 'slug'> | null;
    return { ...(row as BlogPost), industry: ind };
  });
}

export async function getPublishedBlogPostBySlug(
  slug: string
): Promise<PublishedBlogPost | null> {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from('blog_posts')
    .select('*, industries(id, name, slug)')
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle();

  if (!data) return null;
  const ind = data.industries as unknown as Pick<Industry, 'id' | 'name' | 'slug'> | null;
  return { ...(data as BlogPost), industry: ind };
}
