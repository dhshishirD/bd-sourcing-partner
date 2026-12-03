import Image from 'next/image';
import Link from 'next/link';
import { Trash2 } from 'lucide-react';
import { requireRole } from '@/lib/supabase/auth';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getActiveIndustries } from '@/lib/data/public';
import { Card } from '@/components/ui/card';
import { Button, ButtonLink } from '@/components/ui/button';
import { Input, Label, Select, Textarea } from '@/components/ui/form-controls';
import { StatusBadge } from '@/components/portal/status-badge';
import { createProductAction, deleteProductAction } from '@/app/factory/actions';
import type { Product } from '@/types/database';
import { formatNumber } from '@/lib/utils';

export default async function FactoryProductsPage() {
  const { user } = await requireRole(['factory', 'admin'], '/factory/products');
  const supabase = await createSupabaseServerClient();

  const [industries, { data: factory }] = await Promise.all([
    getActiveIndustries(),
    supabase
      .from('factories')
      .select('id, status')
      .eq('owner_id', user.id)
      .maybeSingle<{ id: string; status: string }>(),
  ]);

  if (!factory) {
    return (
      <Card className="p-8 text-center">
        <h2 className="font-display text-lg font-semibold text-ink">
          Complete your factory profile first
        </h2>
        <p className="mt-2 text-sm text-ink-muted">
          Create your factory profile on the Profile &amp; Verification tab before uploading
          products or samples.
        </p>
        <div className="mt-5">
          <ButtonLink href="/factory" variant="primary">
            Go to Factory Onboarding
          </ButtonLink>
        </div>
      </Card>
    );
  }

  const { data: productRows } = await supabase
    .from('products')
    .select('*')
    .eq('factory_id', factory.id)
    .order('created_at', { ascending: false });

  const products = (productRows ?? []) as Product[];

  return (
    <div className="space-y-6">
      <Card className="p-6 sm:p-8">
        <h2 className="font-display text-xl font-semibold text-ink">Add Export Product / Sample</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Published samples appear on your public profile once your factory is verified.
        </p>

        <form action={createProductAction} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="prod-title" required>
                Product title
              </Label>
              <Input
                id="prod-title"
                name="title"
                required
                placeholder="e.g., 280 GSM Heavyweight Cotton Hoodie"
              />
            </div>
            <div>
              <Label htmlFor="prod-industry">Industry category</Label>
              <Select id="prod-industry" name="industryId" defaultValue="">
                <option value="">Select industry</option>
                {industries.map((ind) => (
                  <option key={ind.id} value={ind.id}>
                    {ind.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor="prod-moq">MOQ (units)</Label>
              <Input id="prod-moq" name="moq" type="number" min={1} placeholder="500" />
            </div>
            <div>
              <Label htmlFor="prod-price">Indicative FOB range</Label>
              <Input id="prod-price" name="priceRange" placeholder="$8.50 – $11.00 FOB" />
            </div>
            <div>
              <Label htmlFor="prod-image">Product photo (max 5 MB)</Label>
              <Input
                id="prod-image"
                name="image"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="pt-2"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="prod-desc" required>
              Specifications &amp; materials
            </Label>
            <Textarea
              id="prod-desc"
              name="description"
              required
              rows={3}
              placeholder="Fabric composition, GSM, finish, customization options..."
            />
          </div>

          <Button type="submit" variant="primary">
            Add Product Sample
          </Button>
        </form>
      </Card>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {products.length === 0 ? (
          <Card className="p-8 text-center text-sm text-ink-muted md:col-span-2 lg:col-span-3">
            You have not uploaded any products or samples yet.
          </Card>
        ) : (
          products.map((product) => (
            <Card key={product.id} className="flex flex-col overflow-hidden">
              {product.images[0] && (
                <div className="relative aspect-[4/3] border-b border-border bg-subtle">
                  <Image
                    src={product.images[0]}
                    alt={product.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>
              )}
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-base font-semibold text-ink">{product.title}</h3>
                  <StatusBadge status={product.status} />
                </div>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                  {product.description}
                </p>
                <p className="mt-3 text-xs text-ink-subtle">
                  MOQ: {product.moq ? formatNumber(product.moq) : 'Flexible'} ·{' '}
                  {product.price_range || 'Quote on RFQ'}
                </p>

                <div className="mt-auto flex items-center justify-between border-t border-border/80 pt-4">
                  <Link
                    href={`/products/${product.slug}`}
                    className="text-xs font-medium text-brand-800 hover:underline"
                  >
                    Preview
                  </Link>
                  <form action={deleteProductAction}>
                    <input type="hidden" name="productId" value={product.id} />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Delete
                    </button>
                  </form>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
