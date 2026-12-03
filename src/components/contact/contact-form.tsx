'use client';

import * as React from 'react';
import { submitContactAction, type ContactActionState } from '@/app/(public)/contact/actions';
import { Button } from '@/components/ui/button';
import { FieldError, Input, Label, Textarea } from '@/components/ui/form-controls';

const initialState: ContactActionState = {};

export function ContactForm({ defaultSubject }: { defaultSubject?: string }) {
  const [state, formAction, isPending] = React.useActionState(submitContactAction, initialState);

  if (state.success) {
    return (
      <div
        role="status"
        className="rounded-xl border border-brand-200 bg-brand-50 p-6 text-sm leading-relaxed text-brand-900"
      >
        <p className="font-display text-base font-semibold">Message Received</p>
        <p className="mt-1.5">{state.success}</p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {/* Hidden honeypot field */}
      <input
        type="text"
        name="website_hp"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      {state.error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {state.error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="contact-name" required>
            Your name
          </Label>
          <Input
            id="contact-name"
            name="name"
            required
            placeholder="Full name"
            hasError={Boolean(state.fieldErrors?.name)}
          />
          <FieldError message={state.fieldErrors?.name} />
        </div>
        <div>
          <Label htmlFor="contact-company">Company</Label>
          <Input id="contact-company" name="company" placeholder="Brand or company name" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="contact-email" required>
            Work email
          </Label>
          <Input
            id="contact-email"
            name="email"
            type="email"
            required
            placeholder="you@company.com"
            hasError={Boolean(state.fieldErrors?.email)}
          />
          <FieldError message={state.fieldErrors?.email} />
        </div>
        <div>
          <Label htmlFor="contact-phone">Phone / WhatsApp</Label>
          <Input id="contact-phone" name="phone" type="tel" placeholder="+44 / +1 / +880..." />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="contact-country">Country</Label>
          <Input id="contact-country" name="country" placeholder="United Kingdom, USA, Germany..." />
        </div>
        <div>
          <Label htmlFor="contact-subject" required>
            Subject
          </Label>
          <Input
            id="contact-subject"
            name="subject"
            required
            defaultValue={defaultSubject ?? ''}
            placeholder="Factory audit, QC inspection, or general inquiry"
            hasError={Boolean(state.fieldErrors?.subject)}
          />
          <FieldError message={state.fieldErrors?.subject} />
        </div>
      </div>

      <div>
        <Label htmlFor="contact-message" required>
          Message
        </Label>
        <Textarea
          id="contact-message"
          name="message"
          required
          rows={5}
          placeholder="Tell us about your product category, factory location, or inspection timing..."
          hasError={Boolean(state.fieldErrors?.message)}
        />
        <FieldError message={state.fieldErrors?.message} />
      </div>

      <Button type="submit" variant="primary" size="lg" disabled={isPending}>
        {isPending ? 'Sending message...' : 'Send Message'}
      </Button>
    </form>
  );
}
