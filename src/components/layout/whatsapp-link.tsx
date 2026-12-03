import { MessageSquare } from 'lucide-react';
import { buttonClasses, type ButtonSize, type ButtonVariant } from '@/components/ui/button';
import { getWhatsAppUrl } from '@/lib/utils';

export function WhatsAppLink({
  label = 'Message on WhatsApp',
  message = 'Hello, I would like to discuss sourcing from verified manufacturers in Bangladesh.',
  variant = 'outline',
  size = 'md',
  className,
}: {
  label?: string;
  message?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}) {
  return (
    <a
      href={getWhatsAppUrl(message)}
      target="_blank"
      rel="noopener noreferrer"
      className={buttonClasses({ variant, size, className })}
    >
      <MessageSquare className="h-4 w-4 opacity-90" aria-hidden="true" />
      {label}
    </a>
  );
}
