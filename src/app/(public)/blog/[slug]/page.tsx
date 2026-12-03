import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { Container, Section } from '@/components/ui/container';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ButtonLink } from '@/components/ui/button';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { MarkdownContent } from '@/components/blog/markdown-content';
import { JsonLd } from '@/components/seo/json-ld';
import { buildArticleJsonLd } from '@/lib/seo/json-ld';
import { getPublishedBlogPostBySlug } from '@/lib/data/blog';
import { formatDate } from '@/lib/utils';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedBlogPostBySlug(slug);
  if (!post) return { title: 'Article Not Found' };

  return {
    title: post.title,
    description: post.excerpt || post.title,
    keywords: post.target_keyword ? [post.target_keyword] : undefined,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.excerpt || post.title,
      publishedTime: post.published_at || post.created_at,
      modifiedTime: post.updated_at,
    },
  };
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPublishedBlogPostBySlug(slug);
  if (!post) notFound();

  const words = post.content.trim().split(/\s+/).length;
  const readMinutes = Math.max(2, Math.ceil(words / 220));

  return (
    <Section surface="canvas" spacing="compact">
      <JsonLd data={buildArticleJsonLd(post)} />
      <Container>
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Sourcing Insights', href: '/blog' },
            { label: post.title },
          ]}
        />

        <article className="mx-auto max-w-3xl">
          <Card className="p-7 sm:p-10">
            <header className="border-b border-border pb-6">
              <div className="flex flex-wrap items-center gap-2 text-xs text-ink-subtle">
                {post.industry && (
                  <Link href={`/industries/${post.industry.slug}`}>
                    <Badge variant="verified">{post.industry.name}</Badge>
                  </Link>
                )}
                <span>Published {formatDate(post.published_at || post.created_at)}</span>
                <span aria-hidden="true">·</span>
                <span>{readMinutes} min read</span>
              </div>

              <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                {post.title}
              </h1>

              {post.excerpt && (
                <p className="mt-4 text-base leading-relaxed text-ink-muted">{post.excerpt}</p>
              )}
            </header>

            <div className="mt-6">
              <MarkdownContent content={post.content} />
            </div>

            {/* Internal Linking & Conversion Footer */}
            <footer className="mt-10 rounded-xl border border-brand-200 bg-brand-50/70 p-6">
              <p className="text-xs font-semibold tracking-wide text-brand-800 uppercase">
                Put This Guide Into Action
              </p>
              <h2 className="mt-1.5 font-display text-xl font-semibold text-ink">
                Need verified Bangladesh factory quotes for your product?
              </h2>
              <p className="mt-2 text-sm text-ink-muted">
                Submit your RFQ or browse physically audited manufacturers across Gazipur, Savar,
                Narayanganj, and Dhaka.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <ButtonLink
                  href={
                    post.industry
                      ? `/rfq?industry=${encodeURIComponent(post.industry.slug)}`
                      : '/rfq'
                  }
                  variant="primary"
                  size="md"
                >
                  Submit an RFQ
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
                <ButtonLink
                  href={
                    post.industry
                      ? `/factories?industry=${encodeURIComponent(post.industry.slug)}`
                      : '/factories'
                  }
                  variant="outline"
                  size="md"
                >
                  Browse Verified Factories
                </ButtonLink>
              </div>
            </footer>
          </Card>
        </article>
      </Container>
    </Section>
  );
}
