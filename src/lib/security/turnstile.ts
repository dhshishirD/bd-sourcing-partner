const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const CLOUDFLARE_TEST_SECRET = '1x0000000000000000000000000000000AA';

export async function verifyTurnstileToken(
  token: string,
  remoteIp?: string | null
): Promise<{ ok: boolean; error?: string }> {
  const secret = process.env.TURNSTILE_SECRET_KEY;

  // In local development without production Turnstile configured, allow submission cleanly
  if (!secret || secret === CLOUDFLARE_TEST_SECRET) {
    if (process.env.NODE_ENV === 'production' && !secret) {
      console.warn('[Turnstile] TURNSTILE_SECRET_KEY is not set in production.');
    }
    return { ok: true };
  }

  if (!token) {
    return { ok: false, error: 'Please complete the anti-spam security check.' };
  }

  try {
    const formData = new URLSearchParams();
    formData.append('secret', secret);
    formData.append('response', token);
    if (remoteIp) formData.append('remoteip', remoteIp);

    const res = await fetch(TURNSTILE_VERIFY_URL, {
      method: 'POST',
      body: formData,
    });

    if (!res.ok) {
      return { ok: false, error: 'Security verification service temporarily unavailable.' };
    }

    const data = (await res.json()) as { success?: boolean };
    if (!data.success) {
      return { ok: false, error: 'Security check failed. Please retry and submit again.' };
    }

    return { ok: true };
  } catch {
    return { ok: false, error: 'Could not verify anti-spam challenge. Please try again.' };
  }
}
