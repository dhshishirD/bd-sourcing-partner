import { z } from 'zod';
import { siteConfig } from '@/config/site';

export const rfqStep1Schema = z.object({
  title: z
    .string()
    .trim()
    .min(5, 'Please provide a clear product title (at least 5 characters).')
    .max(160),
  industrySlug: z.string().trim().min(1, 'Please select an industry.'),
  description: z
    .string()
    .trim()
    .min(20, 'Please include key specs, materials, GSM/sizing, or construction details (min 20 characters).')
    .max(5000),
  targetPrice: z
    .union([z.string(), z.number()])
    .optional()
    .transform((val) => {
      if (val === undefined || val === '') return null;
      const num = typeof val === 'number' ? val : Number(val);
      return Number.isFinite(num) && num >= 0 ? num : NaN;
    })
    .refine((val) => val === null || !Number.isNaN(val), {
      message: 'Target price must be a valid non-negative number.',
    }),
  currency: z.enum(siteConfig.currencies).default('USD'),
  quantity: z.coerce
    .number({ message: 'Please enter an estimated order quantity.' })
    .int('Quantity must be a whole number.')
    .positive('Quantity must be greater than zero.')
    .max(100_000_000),
  moqFlexibility: z.enum(['strict', 'flexible', 'open_to_advice'], {
    message: 'Please select MOQ flexibility.',
  }),
});

export const rfqStep2Schema = z.object({
  privateLabel: z.boolean(),
  packagingRequirements: z.string().trim().max(1500).optional().default(''),
  certificationsNeeded: z.array(z.string().trim()).max(15).default([]),
  sampleNeeded: z.boolean(),
  deliveryCountryPort: z
    .string()
    .trim()
    .min(2, 'Please specify your destination country or port.')
    .max(160),
  requiredDeliveryTimeline: z
    .string()
    .trim()
    .min(2, 'Please specify your target delivery date or lead time.')
    .max(160),
});

export const rfqStep3Schema = z.object({
  buyerName: z.string().trim().min(2, 'Your full name is required.').max(120),
  buyerCompany: z.string().trim().min(2, 'Company or brand name is required.').max(160),
  buyerCountry: z.string().trim().min(2, 'Country is required.').max(80),
  buyerEmail: z.string().trim().email('Please enter a valid work email address.'),
  buyerPhone: z.string().trim().min(6, 'Phone or WhatsApp number is required.').max(40),
  buyerWebsite: z
    .string()
    .trim()
    .max(200)
    .optional()
    .default('')
    .refine(
      (val) => !val || /^https?:\/\/.+/i.test(val) || /^[a-z0-9.-]+\.[a-z]{2,}/i.test(val),
      'Please enter a valid website URL (e.g., https://yourbrand.com).'
    ),
  referralSource: z.string().trim().max(100).optional().default(''),
});

export const rfqStep4Schema = z.object({
  consentAccepted: z.literal(true, {
    message: 'You must accept our Privacy Policy and Commission & Non-Circumvention terms.',
  }),
  turnstileToken: z.string().optional().default(''),
  preferredFactorySlug: z.string().trim().max(160).optional().default(''),
});

export const fullRfqSchema = rfqStep1Schema
  .merge(rfqStep2Schema)
  .merge(rfqStep3Schema)
  .merge(rfqStep4Schema);

export type FullRfqInput = z.infer<typeof fullRfqSchema>;
