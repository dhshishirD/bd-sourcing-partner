import Script from 'next/script';
import { siteConfig } from '@/config/site';

export function GoogleAnalytics() {
  const measurementId = siteConfig.analytics.gaMeasurementId;
  if (!measurementId) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${measurementId.replace(/[^a-zA-Z0-9_-]/g, '')}', { anonymize_ip: true });
        `}
      </Script>
    </>
  );
}
