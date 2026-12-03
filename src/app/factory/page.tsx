import Image from 'next/image';
import Link from 'next/link';
import { ShieldCheck, Trash2, Upload } from 'lucide-react';
import { requireRole } from '@/lib/supabase/auth';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getActiveIndustries } from '@/lib/data/public';
import { siteConfig } from '@/config/site';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, Label, Select, Textarea } from '@/components/ui/form-controls';
import { StatusBadge } from '@/components/portal/status-badge';
import {
  deleteFactoryPhotoAction,
  saveFactoryProfileAction,
  uploadFactoryPhotoAction,
} from '@/app/factory/actions';
import type { FactoryFull, FactoryPhoto } from '@/types/database';
import { formatDate } from '@/lib/utils';

export default async function FactoryPortalPage() {
  const { user, profile } = await requireRole(['factory', 'admin'], '/factory');
  const supabase = await createSupabaseServerClient();

  const [industries, { data: factory }] = await Promise.all([
    getActiveIndustries(),
    supabase
      .from('factories')
      .select('*')
      .eq('owner_id', user.id)
      .maybeSingle<FactoryFull>(),
  ]);

  let selectedIndustryIds = new Set<string>();
  let photos: FactoryPhoto[] = [];

  if (factory) {
    const [{ data: fiRows }, { data: photoRows }] = await Promise.all([
      supabase.from('factory_industries').select('industry_id').eq('factory_id', factory.id),
      supabase
        .from('factory_photos')
        .select('*')
        .eq('factory_id', factory.id)
        .order('display_order', { ascending: true }),
    ]);
    selectedIndustryIds = new Set((fiRows ?? []).map((r) => r.industry_id as string));
    photos = (photoRows ?? []) as FactoryPhoto[];
  }

  return (
    <div className="space-y-6">
      {/* Status Banner */}
      <Card className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-5 w-5 text-brand-700" aria-hidden="true" />
              <h2 className="font-display text-lg font-semibold text-ink">
                {factory ? 'Verification Status' : 'Complete Your Factory Onboarding'}
              </h2>
              {factory && <StatusBadge status={factory.status} />}
            </div>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              {!factory &&
                'Complete the profile below to submit your manufacturing facility for physical verification by our Gazipur & Dhaka team.'}
              {factory?.status === 'pending' &&
                'Your factory profile is currently Pending Verification. Our team will contact you to confirm Trade Licence details and schedule an on-site visit before publishing.'}
              {factory?.status === 'verified' &&
                `Your facility is physically verified${factory.verified_at ? ` (${formatDate(factory.verified_at)})` : ''} and live in the directory. Direct phone and email remain hidden publicly for your protection.`}
              {factory?.status === 'rejected' &&
                'Your verification application requires updates. Please review your profile accuracy and contact our sourcing desk.'}
              {factory?.status === 'suspended' &&
                'This listing is currently paused. Contact the platform administrator for clarification.'}
            </p>
          </div>
          {factory?.status === 'verified' && (
            <Link
              href={`/factories/${factory.slug}`}
              className="rounded-lg border border-border-strong bg-white px-4 py-2 text-xs font-medium text-ink hover:bg-subtle"
            >
              View Public Profile
            </Link>
          )}
        </div>
      </Card>

      {/* Onboarding / Profile Editor */}
      <Card className="p-6 sm:p-8">
        <h2 className="font-display text-xl font-semibold text-ink">
          {factory ? 'Factory Profile & Capabilities' : 'Step 1: Register Factory Profile'}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          Contact email and phone are used strictly by our admin desk and never published publicly.
        </p>

        <form action={saveFactoryProfileAction} className="mt-6 space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="fac-name" required>
                Legal factory name
              </Label>
              <Input
                id="fac-name"
                name="name"
                required
                defaultValue={factory?.name ?? profile.company_name ?? ''}
                placeholder="Konabari Knit Composite Ltd."
              />
            </div>
            <div>
              <Label htmlFor="fac-city" required>
                Industrial cluster / city
              </Label>
              <Select id="fac-city" name="city" defaultValue={factory?.city ?? 'Gazipur'}>
                {siteConfig.industrialClusters.map((cluster) => (
                  <option key={cluster} value={cluster}>
                    {cluster}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="fac-address" required>
              Full factory address (private — used for physical audit visit)
            </Label>
            <Input
              id="fac-address"
              name="address"
              required
              defaultValue={factory?.address ?? ''}
              placeholder="Plot, road, industrial zone, postal code"
            />
          </div>

          <div>
            <Label htmlFor="fac-desc" required>
              Manufacturing overview &amp; machinery strengths
            </Label>
            <Textarea
              id="fac-desc"
              name="description"
              required
              rows={4}
              defaultValue={factory?.description ?? ''}
              placeholder="Describe your product lines, in-house processes (knitting/dyeing/sewing/washing), export experience, and sample room..."
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <Label htmlFor="fac-year">Year established</Label>
              <Input
                id="fac-year"
                name="yearEstablished"
                type="number"
                defaultValue={factory?.year_established ?? ''}
                placeholder="2015"
              />
            </div>
            <div>
              <Label htmlFor="fac-emp">Employees</Label>
              <Input
                id="fac-emp"
                name="employees"
                type="number"
                defaultValue={factory?.employees ?? ''}
                placeholder="350"
              />
            </div>
            <div>
              <Label htmlFor="fac-moq">Typical MOQ</Label>
              <Input
                id="fac-moq"
                name="moq"
                type="number"
                defaultValue={factory?.moq ?? ''}
                placeholder="500"
              />
            </div>
            <div>
              <Label htmlFor="fac-lead">Lead time (days)</Label>
              <Input
                id="fac-lead"
                name="leadTimeDays"
                type="number"
                defaultValue={factory?.lead_time_days ?? ''}
                placeholder="55"
              />
            </div>
            <div>
              <Label htmlFor="fac-cap">Monthly capacity</Label>
              <Input
                id="fac-cap"
                name="capacity"
                defaultValue={factory?.capacity ?? ''}
                placeholder="200,000 pcs / mo"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="fac-email" required>
                Private factory contact email (admin only)
              </Label>
              <Input
                id="fac-email"
                name="contactEmail"
                type="email"
                required
                defaultValue={factory?.contact_email ?? user.email ?? ''}
              />
            </div>
            <div>
              <Label htmlFor="fac-phone" required>
                Private factory phone / WhatsApp (admin only)
              </Label>
              <Input
                id="fac-phone"
                name="contactPhone"
                type="tel"
                required
                defaultValue={factory?.contact_phone ?? profile.phone ?? ''}
              />
            </div>
          </div>

          {/* Industries */}
          <div>
            <Label required>Industries manufactured (select at least one)</Label>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {industries.map((ind) => (
                <label
                  key={ind.id}
                  className="flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-canvas px-3 py-2 text-xs text-ink"
                >
                  <input
                    type="checkbox"
                    name="industryIds"
                    value={ind.id}
                    defaultChecked={selectedIndustryIds.has(ind.id)}
                    className="h-4 w-4 accent-brand-900"
                  />
                  <span>{ind.name}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Certifications */}
          <div>
            <Label>Active certifications (originals checked during site visit)</Label>
            <div className="mt-2 flex flex-wrap gap-2">
              {siteConfig.certifications.map((cert) => (
                <label
                  key={cert}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border-strong bg-white px-3 py-1.5 text-xs text-ink"
                >
                  <input
                    type="checkbox"
                    name="certifications"
                    value={cert}
                    defaultChecked={factory?.certifications?.includes(cert)}
                    className="h-3.5 w-3.5 accent-brand-900"
                  />
                  <span>{cert}</span>
                </label>
              ))}
            </div>
          </div>

          <Button type="submit" variant="primary" size="lg">
            {factory ? 'Save Profile Changes' : 'Submit Factory for Verification'}
          </Button>
        </form>
      </Card>

      {/* Facility Photos */}
      {factory && (
        <Card className="p-6 sm:p-8">
          <h2 className="font-display text-xl font-semibold text-ink">Facility &amp; Floor Photos</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Upload clear daylight photos of your factory building, production lines, and sample
            room (JPG, PNG, WebP — max 5 MB).
          </p>

          <form
            action={uploadFactoryPhotoAction}
            className="mt-5 grid grid-cols-1 gap-3 rounded-xl border border-border bg-canvas p-4 sm:grid-cols-12"
          >
            <div className="sm:col-span-4">
              <Input
                name="photo"
                type="file"
                required
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="pt-2"
              />
            </div>
            <div className="sm:col-span-3">
              <Select name="photoType" defaultValue="facility">
                <option value="facility">Facility Exterior</option>
                <option value="production">Production Floor</option>
                <option value="certificate">Compliance Area</option>
              </Select>
            </div>
            <div className="sm:col-span-3">
              <Input name="caption" placeholder="Short photo caption" />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" variant="primary" className="w-full">
                <Upload className="h-4 w-4" aria-hidden="true" />
                Upload
              </Button>
            </div>
          </form>

          {photos.length > 0 && (
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {photos.map((photo) => (
                <div key={photo.id} className="overflow-hidden rounded-xl border border-border">
                  <div className="relative aspect-[4/3] bg-subtle">
                    <Image
                      src={photo.storage_path}
                      alt={photo.caption || 'Factory facility'}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 p-3 text-xs">
                    <span className="truncate text-ink-muted">
                      {photo.caption || photo.photo_type}
                    </span>
                    <form action={deleteFactoryPhotoAction}>
                      <input type="hidden" name="photoId" value={photo.id} />
                      <button
                        type="submit"
                        aria-label="Delete photo"
                        className="rounded p-1 text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
