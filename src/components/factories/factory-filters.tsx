import Link from 'next/link';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { siteConfig } from '@/config/site';
import type { Industry } from '@/types/database';
import type { MoqRangeKey } from '@/lib/data/public';
import { Button } from '@/components/ui/button';
import { Input, Label, Select } from '@/components/ui/form-controls';

export interface ActiveFactoryFilters {
  q?: string;
  industry?: string;
  city?: string;
  moq?: MoqRangeKey;
  certification?: string;
  verifiedOnly?: boolean;
}

export function FactoryFilters({
  industries,
  filters,
}: {
  industries: Industry[];
  filters: ActiveFactoryFilters;
}) {
  const hasFilters = Boolean(
    filters.q ||
      filters.industry ||
      filters.city ||
      (filters.moq && filters.moq !== 'all') ||
      filters.certification
  );

  return (
    <form
      action="/factories"
      method="GET"
      className="rounded-2xl border border-border bg-white p-5 sm:p-6"
      aria-label="Filter verified factories"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
        {/* Search */}
        <div className="sm:col-span-2 lg:col-span-4">
          <Label htmlFor="filter-q">Search factories</Label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-subtle"
              aria-hidden="true"
            />
            <Input
              id="filter-q"
              name="q"
              type="search"
              defaultValue={filters.q ?? ''}
              placeholder="Knitwear, denim, Gazipur, LEED..."
              className="pl-10"
            />
          </div>
        </div>

        {/* Industry */}
        <div className="lg:col-span-2">
          <Label htmlFor="filter-industry">Industry</Label>
          <Select id="filter-industry" name="industry" defaultValue={filters.industry ?? ''}>
            <option value="">All industries</option>
            {industries.map((ind) => (
              <option key={ind.id} value={ind.slug}>
                {ind.name}
              </option>
            ))}
          </Select>
        </div>

        {/* Location */}
        <div className="lg:col-span-2">
          <Label htmlFor="filter-city">Industrial hub</Label>
          <Select id="filter-city" name="city" defaultValue={filters.city ?? ''}>
            <option value="">All hubs</option>
            {siteConfig.industrialClusters.map((cluster) => (
              <option key={cluster} value={cluster}>
                {cluster}
              </option>
            ))}
          </Select>
        </div>

        {/* MOQ Range */}
        <div className="lg:col-span-2">
          <Label htmlFor="filter-moq">MOQ range</Label>
          <Select id="filter-moq" name="moq" defaultValue={filters.moq ?? 'all'}>
            <option value="all">Any MOQ</option>
            <option value="under-300">Up to 300 units</option>
            <option value="300-500">300 – 500 units</option>
            <option value="500-1000">500 – 1,000 units</option>
            <option value="1000-plus">1,000+ units</option>
          </Select>
        </div>

        {/* Certification */}
        <div className="lg:col-span-2">
          <Label htmlFor="filter-cert">Certification</Label>
          <Select
            id="filter-cert"
            name="certification"
            defaultValue={filters.certification ?? ''}
          >
            <option value="">Any certification</option>
            {siteConfig.certifications.map((cert) => (
              <option key={cert} value={cert}>
                {cert}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-border/80 pt-4">
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-ink-muted">
          <input
            type="checkbox"
            name="verified"
            value="1"
            defaultChecked={filters.verifiedOnly !== false}
            className="h-4 w-4 rounded border-border-strong accent-brand-900"
          />
          <span>Physically verified factories only</span>
        </label>

        <div className="flex items-center gap-2.5">
          {hasFilters && (
            <Link
              href="/factories"
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-subtle hover:text-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              Reset
            </Link>
          )}
          <Button type="submit" variant="primary" size="sm">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Apply Filters
          </Button>
        </div>
      </div>
    </form>
  );
}
