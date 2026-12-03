'use client';

import * as React from 'react';
import { Building2, Globe2 } from 'lucide-react';
import { registerAction, type AuthActionState } from '@/app/(auth)/actions';
import { Button } from '@/components/ui/button';
import { FieldError, Input, Label } from '@/components/ui/form-controls';
import { cn } from '@/lib/utils';

const initialState: AuthActionState = {};

export function RegisterForm({ defaultRole = 'buyer' }: { defaultRole?: 'buyer' | 'factory' }) {
  const [role, setRole] = React.useState<'buyer' | 'factory'>(defaultRole);
  const [state, formAction, isPending] = React.useActionState(registerAction, initialState);

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <input type="hidden" name="role" value={role} />

      <div>
        <Label required>Account type</Label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setRole('buyer')}
            aria-pressed={role === 'buyer'}
            className={cn(
              'flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-left transition-colors',
              role === 'buyer'
                ? 'border-brand-900 bg-brand-50/70'
                : 'border-border bg-white hover:border-border-strong'
            )}
          >
            <Globe2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-800" aria-hidden="true" />
            <span>
              <span className="block text-sm font-semibold text-ink">Overseas Buyer</span>
              <span className="mt-0.5 block text-xs text-ink-muted">
                Submit RFQs, track quotes &amp; save verified factories
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => setRole('factory')}
            aria-pressed={role === 'factory'}
            className={cn(
              'flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-left transition-colors',
              role === 'factory'
                ? 'border-brand-900 bg-brand-50/70'
                : 'border-border bg-white hover:border-border-strong'
            )}
          >
            <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-800" aria-hidden="true" />
            <span>
              <span className="block text-sm font-semibold text-ink">Bangladesh Factory</span>
              <span className="mt-0.5 block text-xs text-ink-muted">
                Apply for physical verification &amp; receive buyer RFQs
              </span>
            </span>
          </button>
        </div>
        <FieldError message={state.fieldErrors?.role} />
      </div>

      {state.error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {state.error}
        </div>
      )}

      {state.success && (
        <div
          role="status"
          className="rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-900"
        >
          {state.success}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="reg-full-name" required>
            Full name
          </Label>
          <Input
            id="reg-full-name"
            name="fullName"
            autoComplete="name"
            placeholder="Jane Smith"
            required
            hasError={Boolean(state.fieldErrors?.fullName)}
          />
          <FieldError message={state.fieldErrors?.fullName} />
        </div>

        <div>
          <Label htmlFor="reg-company" required>
            {role === 'factory' ? 'Factory / company name' : 'Company name'}
          </Label>
          <Input
            id="reg-company"
            name="companyName"
            autoComplete="organization"
            placeholder={role === 'factory' ? 'Apex Knitwear Ltd.' : 'Northshore Apparel UK'}
            required
            hasError={Boolean(state.fieldErrors?.companyName)}
          />
          <FieldError message={state.fieldErrors?.companyName} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="reg-country" required>
            Country
          </Label>
          <Input
            id="reg-country"
            name="country"
            defaultValue={role === 'factory' ? 'Bangladesh' : ''}
            key={role}
            placeholder="United Kingdom"
            required
            hasError={Boolean(state.fieldErrors?.country)}
          />
          <FieldError message={state.fieldErrors?.country} />
        </div>

        <div>
          <Label htmlFor="reg-phone" required>
            Phone / WhatsApp
          </Label>
          <Input
            id="reg-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+44 7700 900000"
            required
            hasError={Boolean(state.fieldErrors?.phone)}
          />
          <FieldError message={state.fieldErrors?.phone} />
        </div>
      </div>

      <div>
        <Label htmlFor="reg-email" required>
          Work email
        </Label>
        <Input
          id="reg-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="name@company.com"
          required
          hasError={Boolean(state.fieldErrors?.email)}
        />
        <FieldError message={state.fieldErrors?.email} />
      </div>

      <div>
        <Label htmlFor="reg-password" required>
          Password
        </Label>
        <Input
          id="reg-password"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="Minimum 8 characters"
          required
          hasError={Boolean(state.fieldErrors?.password)}
        />
        <FieldError message={state.fieldErrors?.password} />
      </div>

      {role === 'factory' && (
        <p className="rounded-xl border border-border bg-canvas px-4 py-3 text-xs leading-relaxed text-ink-muted">
          Factory profiles start in <strong>Pending</strong> status until our local Gazipur/Dhaka
          team completes document checks and an in-person facility visit.
        </p>
      )}

      <Button type="submit" variant="primary" size="lg" className="w-full" disabled={isPending}>
        {isPending
          ? 'Creating account...'
          : role === 'factory'
            ? 'Register Factory Account'
            : 'Create Buyer Account'}
      </Button>
    </form>
  );
}
