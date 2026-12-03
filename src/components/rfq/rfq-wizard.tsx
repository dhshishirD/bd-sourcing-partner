'use client';

import * as React from 'react';
import Link from 'next/link';
import { useForm, useWatch, type FieldPath } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  FileText,
  Upload,
  X,
} from 'lucide-react';
import { siteConfig } from '@/config/site';
import type { Industry } from '@/types/database';
import { fullRfqSchema, type FullRfqInput } from '@/lib/validations/rfq';
import {
  RFQ_MAX_FILES,
  RFQ_MAX_FILE_SIZE_BYTES,
  validateRfqFiles,
} from '@/lib/security/files';
import { Button, ButtonLink } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FieldError, Input, Label, Select, Textarea } from '@/components/ui/form-controls';
import { TurnstileWidget } from './turnstile-widget';
import { cn, formatNumber } from '@/lib/utils';

const STEPS = [
  { id: 1, label: 'Product' },
  { id: 2, label: 'Requirements' },
  { id: 3, label: 'Buyer Details' },
  { id: 4, label: 'Review & Submit' },
] as const;

const STEP_FIELDS: Record<number, FieldPath<FullRfqInput>[]> = {
  1: ['title', 'industrySlug', 'description', 'targetPrice', 'currency', 'quantity', 'moqFlexibility'],
  2: [
    'privateLabel',
    'packagingRequirements',
    'certificationsNeeded',
    'sampleNeeded',
    'deliveryCountryPort',
    'requiredDeliveryTimeline',
  ],
  3: [
    'buyerName',
    'buyerCompany',
    'buyerCountry',
    'buyerEmail',
    'buyerPhone',
    'buyerWebsite',
    'referralSource',
  ],
  4: ['consentAccepted'],
};

export interface RfqWizardDefaults {
  industrySlug?: string;
  preferredFactorySlug?: string;
  title?: string;
  description?: string;
  buyerName?: string;
  buyerCompany?: string;
  buyerCountry?: string;
  buyerEmail?: string;
  buyerPhone?: string;
}

export function RfqWizard({
  industries,
  defaults,
}: {
  industries: Industry[];
  defaults?: RfqWizardDefaults;
}) {
  const [step, setStep] = React.useState<number>(1);
  const [files, setFiles] = React.useState<File[]>([]);
  const [fileError, setFileError] = React.useState<string | null>(null);
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submittedResult, setSubmittedResult] = React.useState<{
    referenceCode: string;
    filesUploaded: number;
    previewMode: boolean;
  } | null>(null);

  const form = useForm<FullRfqInput>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(fullRfqSchema) as any,
    mode: 'onBlur',
    defaultValues: {
      title: defaults?.title ?? '',
      industrySlug: defaults?.industrySlug ?? industries[0]?.slug ?? '',
      description: defaults?.description ?? '',
      targetPrice: null,
      currency: 'USD',
      quantity: 500,
      moqFlexibility: 'flexible',
      privateLabel: true,
      packagingRequirements: '',
      certificationsNeeded: [],
      sampleNeeded: true,
      deliveryCountryPort: '',
      requiredDeliveryTimeline: '',
      buyerName: defaults?.buyerName ?? '',
      buyerCompany: defaults?.buyerCompany ?? '',
      buyerCountry: defaults?.buyerCountry ?? '',
      buyerEmail: defaults?.buyerEmail ?? '',
      buyerPhone: defaults?.buyerPhone ?? '',
      buyerWebsite: '',
      referralSource: '',
      consentAccepted: false as unknown as true,
      turnstileToken: '',
      preferredFactorySlug: defaults?.preferredFactorySlug ?? '',
    },
  });

  const {
    register,
    control,
    setValue,
    trigger,
    handleSubmit,
    formState: { errors },
  } = form;

  const watched = useWatch({ control });
  const selectedCerts = watched.certificationsNeeded ?? [];

  const handleTurnstileToken = React.useCallback(
    (token: string) => {
      setValue('turnstileToken', token);
    },
    [setValue]
  );

  const toggleCert = (cert: string) => {
    const next = selectedCerts.includes(cert)
      ? selectedCerts.filter((c) => c !== cert)
      : [...selectedCerts, cert];
    setValue('certificationsNeeded', next, { shouldValidate: true });
  };

  const handleFilesSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    const incoming = Array.from(event.target.files ?? []);
    if (incoming.length === 0) return;
    const combined = [...files, ...incoming];
    const check = validateRfqFiles(combined);
    if (!check.valid) {
      setFileError(check.error);
      event.target.value = '';
      return;
    }
    setFiles(combined);
    event.target.value = '';
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, idx) => idx !== index));
    setFileError(null);
  };

  const handleNext = async () => {
    setSubmitError(null);
    const fields = STEP_FIELDS[step] ?? [];
    const ok = await trigger(fields);
    if (ok) {
      setStep((s) => Math.min(4, s + 1));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBack = () => {
    setSubmitError(null);
    setStep((s) => Math.max(1, s - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const onSubmit = async (values: FullRfqInput) => {
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('payload', JSON.stringify(values));
      for (const file of files) {
        formData.append('files', file);
      }

      const res = await fetch('/api/rfq', {
        method: 'POST',
        body: formData,
      });

      const body = (await res.json()) as {
        error?: string;
        referenceCode?: string;
        filesUploaded?: number;
        previewMode?: boolean;
      };

      if (!res.ok || !body.referenceCode) {
        setSubmitError(body.error || 'Could not submit your RFQ. Please check all fields.');
        return;
      }

      setSubmittedResult({
        referenceCode: body.referenceCode,
        filesUploaded: body.filesUploaded ?? 0,
        previewMode: Boolean(body.previewMode),
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setSubmitError('Network error while submitting your RFQ. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submittedResult) {
    return (
      <Card className="p-8 sm:p-10">
        <div className="mx-auto max-w-xl text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-800">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="mt-5 text-xs font-semibold tracking-[0.14em] text-brand-700 uppercase">
            Inquiry Confirmed
          </p>
          <h2 className="mt-2 font-display text-2xl font-semibold text-ink sm:text-3xl">
            Your RFQ has been submitted
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            Our Gazipur &amp; Dhaka sourcing team has received your specifications and sent a
            confirmation email to <strong className="text-ink">{watched.buyerEmail}</strong>.
          </p>

          <div className="mt-6 rounded-xl border border-brand-200 bg-brand-50/70 p-5 text-left">
            <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-ink-subtle">RFQ Reference Code</dt>
                <dd className="mt-0.5 font-display text-base font-semibold text-brand-900">
                  {submittedResult.referenceCode}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-subtle">Attachments Uploaded</dt>
                <dd className="mt-0.5 font-medium text-ink">
                  {submittedResult.filesUploaded} file{submittedResult.filesUploaded === 1 ? '' : 's'}
                </dd>
              </div>
            </dl>
            {submittedResult.previewMode && (
              <p className="mt-3 border-t border-brand-200/80 pt-3 text-xs text-accent-700">
                Local preview mode: connect Supabase keys in <code>.env.local</code> to persist RFQs
                in Postgres and private storage.
              </p>
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <ButtonLink href="/buyer" variant="primary">
              Track in Buyer Portal
            </ButtonLink>
            <ButtonLink href="/factories" variant="outline">
              Browse Verified Factories
            </ButtonLink>
          </div>
        </div>
      </Card>
    );
  }

  const selectedIndustryName =
    industries.find((i) => i.slug === watched.industrySlug)?.name ?? watched.industrySlug;

  return (
    <div>
      {/* Stepper */}
      <ol
        aria-label="RFQ submission progress"
        className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4"
      >
        {STEPS.map((item) => {
          const isCompleted = step > item.id;
          const isCurrent = step === item.id;
          return (
            <li
              key={item.id}
              className={cn(
                'flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-xs font-medium transition-colors',
                isCurrent && 'border-brand-900 bg-brand-50/70 text-brand-950',
                isCompleted && 'border-brand-200 bg-white text-brand-800',
                !isCurrent && !isCompleted && 'border-border bg-white text-ink-subtle'
              )}
            >
              <span
                className={cn(
                  'flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
                  isCurrent && 'bg-brand-900 text-white',
                  isCompleted && 'bg-brand-100 text-brand-800',
                  !isCurrent && !isCompleted && 'bg-subtle text-ink-subtle'
                )}
              >
                {isCompleted ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : item.id}
              </span>
              <span className="truncate">{item.label}</span>
            </li>
          );
        })}
      </ol>

      <Card className="p-6 sm:p-8">
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          {submitError && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {submitError}
            </div>
          )}

          {/* STEP 1: PRODUCT */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-xl font-semibold text-ink">
                  Step 1: Product &amp; Volume Details
                </h2>
                <p className="mt-1 text-sm text-ink-muted">
                  Describe the product you want manufactured in Bangladesh along with target volume.
                </p>
              </div>

              <div>
                <Label htmlFor="rfq-title" required>
                  Product title
                </Label>
                <Input
                  id="rfq-title"
                  placeholder="e.g., 280 GSM Heavyweight Organic Cotton T-Shirts (Private Label)"
                  hasError={Boolean(errors.title)}
                  {...register('title')}
                />
                <FieldError message={errors.title?.message} />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="rfq-industry" required>
                    Industry category
                  </Label>
                  <Select
                    id="rfq-industry"
                    hasError={Boolean(errors.industrySlug)}
                    {...register('industrySlug')}
                  >
                    <option value="">Select industry</option>
                    {industries.map((ind) => (
                      <option key={ind.id} value={ind.slug}>
                        {ind.name}
                      </option>
                    ))}
                  </Select>
                  <FieldError message={errors.industrySlug?.message} />
                </div>

                <div>
                  <Label htmlFor="rfq-quantity" required>
                    Order quantity (units)
                  </Label>
                  <Input
                    id="rfq-quantity"
                    type="number"
                    min={1}
                    placeholder="1000"
                    hasError={Boolean(errors.quantity)}
                    {...register('quantity')}
                  />
                  <FieldError message={errors.quantity?.message} />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <Label htmlFor="rfq-target-price">Target unit price (optional)</Label>
                  <Input
                    id="rfq-target-price"
                    type="number"
                    step="0.01"
                    min={0}
                    placeholder="e.g., 6.50"
                    hasError={Boolean(errors.targetPrice)}
                    {...register('targetPrice')}
                  />
                  <FieldError message={errors.targetPrice?.message} />
                </div>

                <div>
                  <Label htmlFor="rfq-currency">Currency</Label>
                  <Select id="rfq-currency" {...register('currency')}>
                    {siteConfig.currencies.map((cur) => (
                      <option key={cur} value={cur}>
                        {cur}
                      </option>
                    ))}
                  </Select>
                </div>

                <div>
                  <Label htmlFor="rfq-moq-flex" required>
                    MOQ flexibility
                  </Label>
                  <Select id="rfq-moq-flex" {...register('moqFlexibility')}>
                    <option value="flexible">Flexible on MOQ</option>
                    <option value="strict">Strict exact quantity</option>
                    <option value="open_to_advice">Open to factory advice</option>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="rfq-description" required>
                  Detailed specifications
                </Label>
                <Textarea
                  id="rfq-description"
                  rows={5}
                  placeholder="Include material composition, GSM/weight, dimensions, colors/SKUs, printing/embroidery, or quality benchmarks..."
                  hasError={Boolean(errors.description)}
                  {...register('description')}
                />
                <FieldError message={errors.description?.message} />
              </div>

              {/* File Upload */}
              <div>
                <Label htmlFor="rfq-files">
                  Reference images, tech packs, or BOM (optional — up to {RFQ_MAX_FILES} files, 10
                  MB each)
                </Label>
                <label
                  htmlFor="rfq-files"
                  className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-border-strong bg-canvas px-6 py-7 text-center transition-colors hover:border-brand-600 hover:bg-brand-50/40"
                >
                  <Upload className="h-5 w-5 text-brand-700" aria-hidden="true" />
                  <span className="mt-2 text-sm font-medium text-ink">
                    Click to attach tech packs or product photos
                  </span>
                  <span className="mt-1 text-xs text-ink-subtle">
                    PDF, JPG, PNG, WebP, DOCX, XLSX · Max{' '}
                    {Math.round(RFQ_MAX_FILE_SIZE_BYTES / (1024 * 1024))} MB per file · Stored
                    privately
                  </span>
                  <input
                    id="rfq-files"
                    type="file"
                    multiple
                    accept=".pdf,.jpg,.jpeg,.png,.webp,.docx,.xlsx"
                    onChange={handleFilesSelected}
                    className="sr-only"
                  />
                </label>

                {fileError && <FieldError message={fileError} />}

                {files.length > 0 && (
                  <ul className="mt-3 space-y-2">
                    {files.map((file, idx) => (
                      <li
                        key={`${file.name}-${idx}`}
                        className="flex items-center justify-between gap-3 rounded-lg border border-border bg-white px-3.5 py-2 text-xs"
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <FileText className="h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
                          <span className="truncate font-medium text-ink">{file.name}</span>
                          <span className="shrink-0 text-ink-subtle">
                            ({(file.size / (1024 * 1024)).toFixed(2)} MB)
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFile(idx)}
                          aria-label={`Remove ${file.name}`}
                          className="rounded p-1 text-ink-subtle hover:bg-subtle hover:text-ink"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {/* STEP 2: REQUIREMENTS */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl font-semibold text-ink">
                  Step 2: Compliance, Packaging &amp; Delivery
                </h2>
                <p className="mt-1 text-sm text-ink-muted">
                  Help us filter only factories that meet your compliance and delivery timeline.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-border bg-canvas p-4">
                  <span className="block text-sm font-medium text-ink">Private label / OEM?</span>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    Custom neck labels, brand embossing, or proprietary artwork
                  </p>
                  <div className="mt-3 flex gap-3">
                    {[
                      { label: 'Yes', value: true },
                      { label: 'No', value: false },
                    ].map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => setValue('privateLabel', opt.value)}
                        className={cn(
                          'flex-1 cursor-pointer rounded-lg border px-3 py-2 text-sm font-medium transition-colors',
                          watched.privateLabel === opt.value
                            ? 'border-brand-900 bg-brand-900 text-white'
                            : 'border-border-strong bg-white text-ink hover:bg-subtle'
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-canvas p-4">
                  <span className="block text-sm font-medium text-ink">
                    Physical sample needed first?
                  </span>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    Prototype or pre-production sample before bulk order
                  </p>
                  <div className="mt-3 flex gap-3">
                    {[
                      { label: 'Yes', value: true },
                      { label: 'No', value: false },
                    ].map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => setValue('sampleNeeded', opt.value)}
                        className={cn(
                          'flex-1 cursor-pointer rounded-lg border px-3 py-2 text-sm font-medium transition-colors',
                          watched.sampleNeeded === opt.value
                            ? 'border-brand-900 bg-brand-900 text-white'
                            : 'border-border-strong bg-white text-ink hover:bg-subtle'
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <Label>Required certifications (select all that apply)</Label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {siteConfig.certifications.map((cert) => {
                    const active = selectedCerts.includes(cert);
                    return (
                      <button
                        key={cert}
                        type="button"
                        onClick={() => toggleCert(cert)}
                        aria-pressed={active}
                        className={cn(
                          'cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
                          active
                            ? 'border-brand-900 bg-brand-900 text-white'
                            : 'border-border-strong bg-white text-ink-muted hover:border-brand-500 hover:text-ink'
                        )}
                      >
                        {cert}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <Label htmlFor="rfq-packaging">Packaging requirements (optional)</Label>
                <Textarea
                  id="rfq-packaging"
                  rows={3}
                  placeholder="e.g., Recycled polybags, FSC gift boxes, hangtags, retail barcode stickers, 5-ply export cartons..."
                  {...register('packagingRequirements')}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="rfq-port" required>
                    Delivery country / destination port
                  </Label>
                  <Input
                    id="rfq-port"
                    placeholder="e.g., United Kingdom — Felixstowe Port"
                    hasError={Boolean(errors.deliveryCountryPort)}
                    {...register('deliveryCountryPort')}
                  />
                  <FieldError message={errors.deliveryCountryPort?.message} />
                </div>

                <div>
                  <Label htmlFor="rfq-timeline" required>
                    Required delivery date or lead time
                  </Label>
                  <Input
                    id="rfq-timeline"
                    placeholder="e.g., Within 75 days / By August 2027"
                    hasError={Boolean(errors.requiredDeliveryTimeline)}
                    {...register('requiredDeliveryTimeline')}
                  />
                  <FieldError message={errors.requiredDeliveryTimeline?.message} />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: BUYER DETAILS */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-xl font-semibold text-ink">
                  Step 3: Buyer &amp; Company Information
                </h2>
                <p className="mt-1 text-sm text-ink-muted">
                  Your contact details are never shared publicly or broadcast to unvetted brokers.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="rfq-buyer-name" required>
                    Full name
                  </Label>
                  <Input
                    id="rfq-buyer-name"
                    autoComplete="name"
                    placeholder="Oliver Bennett"
                    hasError={Boolean(errors.buyerName)}
                    {...register('buyerName')}
                  />
                  <FieldError message={errors.buyerName?.message} />
                </div>

                <div>
                  <Label htmlFor="rfq-buyer-company" required>
                    Company / brand name
                  </Label>
                  <Input
                    id="rfq-buyer-company"
                    autoComplete="organization"
                    placeholder="Northshore Apparel Ltd."
                    hasError={Boolean(errors.buyerCompany)}
                    {...register('buyerCompany')}
                  />
                  <FieldError message={errors.buyerCompany?.message} />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="rfq-buyer-country" required>
                    Country
                  </Label>
                  <Input
                    id="rfq-buyer-country"
                    placeholder="United Kingdom"
                    hasError={Boolean(errors.buyerCountry)}
                    {...register('buyerCountry')}
                  />
                  <FieldError message={errors.buyerCountry?.message} />
                </div>

                <div>
                  <Label htmlFor="rfq-buyer-email" required>
                    Work email
                  </Label>
                  <Input
                    id="rfq-buyer-email"
                    type="email"
                    autoComplete="email"
                    placeholder="oliver@northshore.co.uk"
                    hasError={Boolean(errors.buyerEmail)}
                    {...register('buyerEmail')}
                  />
                  <FieldError message={errors.buyerEmail?.message} />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="rfq-buyer-phone" required>
                    Phone / WhatsApp
                  </Label>
                  <Input
                    id="rfq-buyer-phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+44 7700 900123"
                    hasError={Boolean(errors.buyerPhone)}
                    {...register('buyerPhone')}
                  />
                  <FieldError message={errors.buyerPhone?.message} />
                </div>

                <div>
                  <Label htmlFor="rfq-buyer-website">Company website (optional)</Label>
                  <Input
                    id="rfq-buyer-website"
                    placeholder="https://yourbrand.com"
                    hasError={Boolean(errors.buyerWebsite)}
                    {...register('buyerWebsite')}
                  />
                  <FieldError message={errors.buyerWebsite?.message} />
                </div>
              </div>

              <div>
                <Label htmlFor="rfq-referral">How did you hear about us? (optional)</Label>
                <Select id="rfq-referral" {...register('referralSource')}>
                  <option value="">Select an option</option>
                  <option value="Google Search">Google Search</option>
                  <option value="LinkedIn">LinkedIn</option>
                  <option value="Industry Referral">Industry Referral</option>
                  <option value="Trade Show / Directory">Trade Show / Directory</option>
                  <option value="Other">Other</option>
                </Select>
              </div>
            </div>
          )}

          {/* STEP 4: REVIEW & SUBMIT */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl font-semibold text-ink">
                  Step 4: Review &amp; Submit RFQ
                </h2>
                <p className="mt-1 text-sm text-ink-muted">
                  Confirm your brief below before sending it to our Gazipur &amp; Dhaka sourcing
                  desk.
                </p>
              </div>

              <div className="space-y-4 rounded-xl border border-border bg-canvas p-5 text-sm">
                <div className="border-b border-border pb-4">
                  <p className="text-xs font-semibold tracking-wide text-brand-700 uppercase">
                    Product Brief
                  </p>
                  <p className="mt-1 font-display text-base font-semibold text-ink">
                    {watched.title}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Badge variant="outline">{selectedIndustryName}</Badge>
                    <Badge variant="outline">
                      Qty: {formatNumber(Number(watched.quantity) || 0)} units
                    </Badge>
                    {watched.targetPrice !== null && watched.targetPrice !== undefined && (
                      <Badge variant="outline">
                        Target: {watched.currency} {watched.targetPrice}
                      </Badge>
                    )}
                    <Badge variant="outline">
                      {watched.privateLabel ? 'Private Label' : 'Standard OEM'}
                    </Badge>
                    <Badge variant="outline">
                      {watched.sampleNeeded ? 'Sample Needed' : 'No Sample'}
                    </Badge>
                  </div>
                  <p className="mt-3 whitespace-pre-line text-xs leading-relaxed text-ink-muted">
                    {watched.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 border-b border-border pb-4 text-xs sm:grid-cols-2">
                  <div>
                    <p className="font-semibold text-ink">Delivery &amp; Compliance</p>
                    <p className="mt-1 text-ink-muted">Port: {watched.deliveryCountryPort}</p>
                    <p className="text-ink-muted">Timeline: {watched.requiredDeliveryTimeline}</p>
                    <p className="text-ink-muted">
                      Certifications:{' '}
                      {selectedCerts.length > 0 ? selectedCerts.join(', ') : 'None specified'}
                    </p>
                    <p className="text-ink-muted">Attachments: {files.length} file(s)</p>
                  </div>
                  <div>
                    <p className="font-semibold text-ink">Buyer Contact</p>
                    <p className="mt-1 text-ink-muted">
                      {watched.buyerName} · {watched.buyerCompany}
                    </p>
                    <p className="text-ink-muted">{watched.buyerCountry}</p>
                    <p className="text-ink-muted">{watched.buyerEmail}</p>
                    <p className="text-ink-muted">{watched.buyerPhone}</p>
                  </div>
                </div>

                <TurnstileWidget onTokenChange={handleTurnstileToken} />

                <label className="flex cursor-pointer items-start gap-3 pt-1">
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 rounded border-border-strong accent-brand-900"
                    {...register('consentAccepted')}
                  />
                  <span className="text-xs leading-relaxed text-ink-muted">
                    I confirm this is a genuine commercial inquiry and agree to the{' '}
                    <Link href="/legal/privacy" className="font-medium text-brand-800 underline">
                      Privacy Policy
                    </Link>{' '}
                    and{' '}
                    <Link
                      href="/legal/non-circumvention"
                      className="font-medium text-brand-800 underline"
                    >
                      Commission &amp; Non-Circumvention Policy
                    </Link>
                    .
                  </span>
                </label>
                <FieldError message={errors.consentAccepted?.message} />
              </div>
            </div>
          )}

          {/* Footer Navigation */}
          <div className="mt-8 flex items-center justify-between gap-4 border-t border-border pt-6">
            {step > 1 ? (
              <Button type="button" variant="outline" onClick={handleBack} disabled={isSubmitting}>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back
              </Button>
            ) : (
              <div />
            )}

            {step < 4 ? (
              <Button type="button" variant="primary" size="lg" onClick={handleNext}>
                Continue
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            ) : (
              <Button type="submit" variant="primary" size="lg" disabled={isSubmitting}>
                {isSubmitting ? 'Submitting RFQ...' : 'Submit Sourcing Inquiry'}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            )}
          </div>
        </form>
      </Card>
    </div>
  );
}
