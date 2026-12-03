'use client';

import * as React from 'react';
import { siteConfig } from '@/config/site';
import { createDealAction } from '@/app/admin/actions';
import { Button } from '@/components/ui/button';
import { Input, Label, Select, Textarea } from '@/components/ui/form-controls';
import { formatCurrency } from '@/lib/utils';

export function DealCreateForm({
  rfqs,
  factories,
}: {
  rfqs: { id: string; reference_code: string; title: string }[];
  factories: { id: string; name: string }[];
}) {
  const [orderValue, setOrderValue] = React.useState('25000');
  const [commissionPercent, setCommissionPercent] = React.useState('5');
  const [currency, setCurrency] = React.useState('USD');

  const computedCommission =
    (Number.parseFloat(orderValue) || 0) * ((Number.parseFloat(commissionPercent) || 0) / 100);

  return (
    <form action={createDealAction} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="deal-rfq" required>
            RFQ
          </Label>
          <Select id="deal-rfq" name="rfqId" required>
            <option value="">Select RFQ</option>
            {rfqs.map((r) => (
              <option key={r.id} value={r.id}>
                {r.reference_code} — {r.title}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <Label htmlFor="deal-factory" required>
            Verified Factory
          </Label>
          <Select id="deal-factory" name="factoryId" required>
            <option value="">Select factory</option>
            {factories.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div>
          <Label htmlFor="deal-value" required>
            Order Value
          </Label>
          <Input
            id="deal-value"
            name="orderValue"
            type="number"
            step="0.01"
            min={0}
            required
            value={orderValue}
            onChange={(e) => setOrderValue(e.target.value)}
          />
        </div>

        <div>
          <Label htmlFor="deal-currency">Currency</Label>
          <Select
            id="deal-currency"
            name="currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
          >
            {siteConfig.currencies.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <Label htmlFor="deal-percent" required>
            Commission %
          </Label>
          <Input
            id="deal-percent"
            name="commissionPercent"
            type="number"
            step="0.1"
            min={0}
            max={100}
            required
            value={commissionPercent}
            onChange={(e) => setCommissionPercent(e.target.value)}
          />
        </div>

        <div className="rounded-lg border border-brand-200 bg-brand-50 px-3.5 py-2">
          <p className="text-[11px] font-medium text-brand-800 uppercase">Calculated Commission</p>
          <p className="mt-1 font-display text-lg font-semibold text-brand-950">
            {formatCurrency(computedCommission, currency)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="deal-file">Signed Agreement PDF (optional — private bucket)</Label>
          <Input
            id="deal-file"
            name="agreementFile"
            type="file"
            accept=".pdf,.jpg,.png"
            className="pt-2"
          />
        </div>
        <div>
          <Label htmlFor="deal-notes">Notes / L/C Reference</Label>
          <Textarea
            id="deal-notes"
            name="notes"
            rows={1}
            placeholder="Export L/C reference, shipment schedule..."
            className="min-h-[44px]"
          />
        </div>
      </div>

      <Button type="submit" variant="primary" size="md">
        Record Deal &amp; Calculate Commission
      </Button>
    </form>
  );
}
