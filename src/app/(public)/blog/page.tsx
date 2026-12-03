import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Container, Section } from '@/components/ui/container';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ButtonLink } from '@/components/ui/button';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { getPublishedBlogPosts } from '@/lib/data/blog';
import { formatDate } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Bangladesh Sourcing Insights & Manufacturing Guides',
  description:
    'Field-tested guides on garment sourcing in Bangladesh, buying agents in Dhaka, MOQ and lead time benchmarks, compliance audits, and private-label manufacturing.',
  alternates: { canonical: '/blog' },
};

export default async function BlogIndexPage() {
  const posts = await getPublishedBlogPosts(30);

  return (
    <Section surface="canvas" spacing="compact">
      <Container>
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Sourcing Insights' }]} />

        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.14em] text-brand-700 uppercase">
              Editorial &amp; Field Guides
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Bangladesh sourcing insights from Gazipur &amp; Dhaka
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
              Practical due-diligence playbooks, MOQ benchmarks, compliance checklists, and
              industry guides written directly from the factory floor.
            </p>
          </div>
          <ButtonLink href="/rfq" variant="primary" size="md" className="self-start">
            Submit an RFQ
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </ButtonLink>
        </div>

        {posts.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <Card key={post.id} interactive className="flex flex-col p-6">
                <div className="flex flex-wrap items-center gap-2 text-xs text-ink-subtle">
                  {post.industry && <Badge variant="outline">{post.industry.name}</Badge>}
                  <span>{formatDate(post.published_at || post.created_at)}</span>
                </div>
                <h2 className="mt-4 font-display text-xl font-semibold leading-snug text-ink">
                  <Link href={`/blog/${post.slug}`} className="hover:text-brand-800">
                    {post.title}
                  </Link>
                </h2>
                <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-ink-muted">
                  {post.excerpt}
                </p>
                <Link
                  href={`/blog/${post.slug}`}
                  className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-medium text-brand-800 hover:text-brand-950"
                >
                  Read guide
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="mt-10 p-10 text-center">
            <h2 className="font-display text-xl font-semibold text-ink">
              Field guides coming soon
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-ink-muted">
              Our editorial guides on Bangladesh garment sourcing, Dhaka buying agents, MOQs, and
              private-label manufacturing are currently in review. In the meantime, explore our
              verified factory directory or submit an RFQ directly.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <ButtonLink href="/industries" variant="outline">
                Explore 12 Industries
              </ButtonLink>
              <ButtonLink href="/factories" variant="primary">
                Browse Verified Factories
              </ButtonLink>
            </div>
          </Card>
        )}
      </Container>
    </Section>
  );
}
