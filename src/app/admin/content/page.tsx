import { requireRole } from '@/lib/supabase/auth';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, Label, Select, Textarea } from '@/components/ui/form-controls';
import { StatusBadge } from '@/components/portal/status-badge';
import {
  deleteBlogPostAction,
  deleteFaqAction,
  saveBlogPostAction,
  saveFaqAction,
  saveIndustryAction,
} from '@/app/admin/actions';
import type { BlogPost, Faq, Industry } from '@/types/database';

export default async function AdminContentPage() {
  await requireRole(['admin'], '/admin/content');
  const admin = createSupabaseAdminClient();

  const [{ data: postsData }, { data: industriesData }, { data: faqsData }] = await Promise.all([
    admin.from('blog_posts').select('*').order('created_at', { ascending: false }),
    admin.from('industries').select('*').order('display_order', { ascending: true }),
    admin.from('faqs').select('*').order('display_order', { ascending: true }),
  ]);

  const posts = (postsData ?? []) as BlogPost[];
  const industries = (industriesData ?? []) as Industry[];
  const faqs = (faqsData ?? []) as Faq[];

  return (
    <div className="space-y-10">
      {/* 1. Blog Posts */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink">
            Blog Posts &amp; SEO Drafts ({posts.length})
          </h2>
          <p className="text-xs text-ink-muted">
            Review seeded drafts, edit Markdown copy, and toggle status to Published when ready.
          </p>
        </div>

        <Card className="p-6">
          <h3 className="mb-4 font-display text-base font-semibold text-ink">Create New Article</h3>
          <form action={saveBlogPostAction} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="new-post-title" required>
                  Title
                </Label>
                <Input id="new-post-title" name="title" required placeholder="Article headline" />
              </div>
              <div>
                <Label htmlFor="new-post-slug">Slug (auto if blank)</Label>
                <Input id="new-post-slug" name="slug" placeholder="url-friendly-slug" />
              </div>
              <div>
                <Label htmlFor="new-post-keyword">Target SEO Keyword</Label>
                <Input
                  id="new-post-keyword"
                  name="targetKeyword"
                  placeholder="garment sourcing agent Bangladesh"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="new-post-excerpt">Meta Description / Excerpt</Label>
              <Input id="new-post-excerpt" name="excerpt" placeholder="140–160 character summary" />
            </div>
            <div>
              <Label htmlFor="new-post-content">Markdown Content</Label>
              <Textarea id="new-post-content" name="content" rows={4} />
            </div>
            <div className="flex items-center gap-3">
              <Select name="status" defaultValue="draft" className="w-40">
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </Select>
              <Button type="submit" variant="primary" size="sm">
                Save Article
              </Button>
            </div>
          </form>
        </Card>

        <div className="space-y-4">
          {posts.map((post) => (
            <Card key={post.id} className="p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-display text-base font-semibold text-ink">{post.title}</span>
                  <StatusBadge status={post.status} />
                </div>
                <form action={deleteBlogPostAction}>
                  <input type="hidden" name="id" value={post.id} />
                  <Button type="submit" variant="ghost" size="sm" className="text-red-700">
                    Delete
                  </Button>
                </form>
              </div>

              <form action={saveBlogPostAction} className="space-y-3">
                <input type="hidden" name="id" value={post.id} />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <Input name="title" defaultValue={post.title} aria-label="Post title" />
                  <Input name="slug" defaultValue={post.slug} aria-label="Post slug" />
                  <Input
                    name="targetKeyword"
                    defaultValue={post.target_keyword ?? ''}
                    placeholder="Target keyword"
                    aria-label="Target keyword"
                  />
                </div>
                <Input
                  name="excerpt"
                  defaultValue={post.excerpt}
                  placeholder="Excerpt"
                  aria-label="Excerpt"
                />
                <Textarea
                  name="content"
                  rows={4}
                  defaultValue={post.content}
                  aria-label="Post content"
                />
                <div className="flex items-center gap-3">
                  <Select name="status" defaultValue={post.status} className="w-40">
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </Select>
                  <Button type="submit" variant="outline" size="sm">
                    Update Article
                  </Button>
                </div>
              </form>
            </Card>
          ))}
        </div>
      </section>

      {/* 2. FAQs */}
      <section className="space-y-4 border-t border-border pt-8">
        <h2 className="font-display text-xl font-semibold text-ink">FAQs ({faqs.length})</h2>
        <Card className="p-6">
          <h3 className="mb-3 font-display text-base font-semibold text-ink">Add New FAQ</h3>
          <form action={saveFaqAction} className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <Input name="question" required placeholder="Question" />
              </div>
              <Input name="category" defaultValue="General" placeholder="Category" />
            </div>
            <Textarea name="answer" required rows={2} placeholder="Clear, factual answer..." />
            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2 text-xs text-ink">
                <input type="checkbox" name="isPublished" defaultChecked className="accent-brand-900" />
                Published
              </label>
              <Button type="submit" variant="primary" size="sm">
                Add FAQ
              </Button>
            </div>
          </form>
        </Card>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {faqs.map((faq) => (
            <Card key={faq.id} className="p-5">
              <form action={saveFaqAction} className="space-y-3">
                <input type="hidden" name="id" value={faq.id} />
                <Input name="question" defaultValue={faq.question} aria-label="FAQ question" />
                <Textarea name="answer" rows={3} defaultValue={faq.answer} aria-label="FAQ answer" />
                <div className="flex items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-2 text-xs text-ink">
                    <input
                      type="checkbox"
                      name="isPublished"
                      defaultChecked={faq.is_published}
                      className="accent-brand-900"
                    />
                    Published
                  </label>
                  <div className="flex gap-2">
                    <Button type="submit" variant="outline" size="sm">
                      Save
                    </Button>
                  </div>
                </div>
              </form>
              <form action={deleteFaqAction} className="mt-2 text-right">
                <input type="hidden" name="id" value={faq.id} />
                <button type="submit" className="text-xs text-red-700 hover:underline">
                  Delete FAQ
                </button>
              </form>
            </Card>
          ))}
        </div>
      </section>

      {/* 3. Industries SEO Editor */}
      <section className="space-y-4 border-t border-border pt-8">
        <h2 className="font-display text-xl font-semibold text-ink">
          Industries SEO Copy ({industries.length})
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {industries.map((ind) => (
            <Card key={ind.id} className="p-5">
              <p className="font-display text-base font-semibold text-ink">{ind.name}</p>
              <form action={saveIndustryAction} className="mt-3 space-y-3">
                <input type="hidden" name="id" value={ind.id} />
                <Input
                  name="shortDescription"
                  defaultValue={ind.short_description}
                  aria-label={`${ind.name} short description`}
                />
                <Textarea
                  name="seoContent"
                  rows={3}
                  defaultValue={ind.seo_content}
                  aria-label={`${ind.name} SEO content`}
                />
                <div className="flex items-center justify-between">
                  <label className="inline-flex items-center gap-2 text-xs text-ink">
                    <input
                      type="checkbox"
                      name="isActive"
                      defaultChecked={ind.is_active}
                      className="accent-brand-900"
                    />
                    Active
                  </label>
                  <Button type="submit" variant="outline" size="sm">
                    Save Industry
                  </Button>
                </div>
              </form>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
