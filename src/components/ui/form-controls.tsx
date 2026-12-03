import * as React from 'react';
import { cn } from '@/lib/utils';

const fieldBase =
  'w-full rounded-lg border border-border-strong bg-white px-3.5 text-sm text-ink placeholder:text-ink-subtle/70 transition-colors focus:border-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-900/10 disabled:cursor-not-allowed disabled:bg-subtle disabled:opacity-70';

export const Label = React.forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement> & { required?: boolean }
>(({ className, children, required, ...props }, ref) => (
  <label
    ref={ref}
    className={cn('mb-1.5 block text-sm font-medium text-ink', className)}
    {...props}
  >
    {children}
    {required && <span className="ml-0.5 text-accent-600" aria-hidden="true">*</span>}
  </label>
));
Label.displayName = 'Label';

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement> & { hasError?: boolean }
>(({ className, hasError, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      fieldBase,
      'h-11',
      hasError && 'border-red-500 focus:border-red-600 focus:ring-red-500/15',
      className
    )}
    {...props}
  />
));
Input.displayName = 'Input';

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement> & { hasError?: boolean }
>(({ className, hasError, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      fieldBase,
      'min-h-[110px] py-2.5 leading-relaxed',
      hasError && 'border-red-500 focus:border-red-600 focus:ring-red-500/15',
      className
    )}
    {...props}
  />
));
Textarea.displayName = 'Textarea';

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement> & { hasError?: boolean }
>(({ className, hasError, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      fieldBase,
      'h-11 pr-9',
      hasError && 'border-red-500 focus:border-red-600 focus:ring-red-500/15',
      className
    )}
    {...props}
  >
    {children}
  </select>
));
Select.displayName = 'Select';

export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
      {message}
    </p>
  );
}
