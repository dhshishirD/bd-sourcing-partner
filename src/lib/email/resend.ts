import { Resend } from 'resend';
import { siteConfig } from '@/config/site';

function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || apiKey === 're_your_resend_api_key') {
    return null;
  }
  return new Resend(apiKey);
}

export function getFromAddress(): string {
  return process.env.EMAIL_FROM || `${siteConfig.name} <noreply@bdsourcingpartner.com>`;
}

export function getAdminNotificationEmail(): string {
  return process.env.ADMIN_NOTIFICATION_EMAIL || siteConfig.contact.email;
}

export async function sendTransactionalEmail(params: {
  to: string | string[];
  subject: string;
  html: string;
  replyTo?: string;
}): Promise<{ sent: boolean; id?: string; skipped?: boolean; error?: string }> {
  const resend = getResendClient();
  if (!resend) {
    console.info(`[Email skipped — RESEND_API_KEY not configured] To: ${params.to} | ${params.subject}`);
    return { sent: false, skipped: true };
  }

  try {
    const { data, error } = await resend.emails.send({
      from: getFromAddress(),
      to: params.to,
      subject: params.subject,
      html: params.html,
      replyTo: params.replyTo,
    });

    if (error) {
      console.error('[Resend error]', error.message);
      return { sent: false, error: error.message };
    }

    return { sent: true, id: data?.id };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown email error';
    console.error('[Resend exception]', message);
    return { sent: false, error: message };
  }
}
