'use client';

import * as React from 'react';
import Script from 'next/script';
import { ShieldCheck } from 'lucide-react';

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          'expired-callback'?: () => void;
          'error-callback'?: () => void;
          theme?: 'light' | 'dark' | 'auto';
        }
      ) => string;
      remove?: (widgetId: string) => void;
    };
  }
}

const TEST_SITE_KEY = '1x00000000000000000000AA';

export function TurnstileWidget({
  onTokenChange,
}: {
  onTokenChange: (token: string) => void;
}) {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '';
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const widgetIdRef = React.useRef<string | null>(null);
  const [scriptReady, setScriptReady] = React.useState(false);

  const isLiveKey = Boolean(siteKey && siteKey !== TEST_SITE_KEY);

  React.useEffect(() => {
    if (!isLiveKey || !scriptReady || !containerRef.current || !window.turnstile) return;
    if (widgetIdRef.current) return;

    widgetIdRef.current = window.turnstile.render(containerRef.current, {
      sitekey: siteKey,
      theme: 'light',
      callback: (token) => onTokenChange(token),
      'expired-callback': () => onTokenChange(''),
      'error-callback': () => onTokenChange(''),
    });

    return () => {
      if (widgetIdRef.current && window.turnstile?.remove) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [isLiveKey, scriptReady, siteKey, onTokenChange]);

  if (!isLiveKey) {
    return (
      <div className="flex items-center gap-2.5 rounded-xl border border-border bg-canvas px-4 py-3 text-xs text-ink-muted">
        <ShieldCheck className="h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
        <span>
          Cloudflare Turnstile anti-spam verification activates automatically once{' '}
          <code className="font-mono">NEXT_PUBLIC_TURNSTILE_SITE_KEY</code> is configured.
        </span>
      </div>
    );
  }

  return (
    <div>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onLoad={() => setScriptReady(true)}
      />
      <div ref={containerRef} className="min-h-[65px]" />
    </div>
  );
}
