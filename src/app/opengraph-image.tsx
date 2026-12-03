import { ImageResponse } from 'next/og';
import { siteConfig } from '@/config/site';

export const alt = `${siteConfig.name} — ${siteConfig.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#0F3D2E',
          color: '#FFFFFF',
          padding: '64px 72px',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                backgroundColor: 'rgba(255,255,255,0.12)',
                border: '1px solid rgba(255,255,255,0.25)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '20px',
                fontWeight: 700,
              }}
            >
              {siteConfig.shortName}
            </div>
            <span style={{ fontSize: '24px', fontWeight: 600, letterSpacing: '-0.02em' }}>
              {siteConfig.name}
            </span>
          </div>

          <div
            style={{
              fontSize: '16px',
              color: '#C0DCD1',
              border: '1px solid rgba(192,220,209,0.35)',
              padding: '8px 18px',
              borderRadius: '999px',
            }}
          >
            Gazipur &amp; Dhaka · Bangladesh
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', maxWidth: '940px' }}>
          <div
            style={{
              fontSize: '58px',
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: '-0.03em',
            }}
          >
            {siteConfig.tagline}
          </div>
          <div
            style={{
              marginTop: '24px',
              fontSize: '24px',
              lineHeight: 1.45,
              color: '#DFEDE7',
            }}
          >
            Physically verified export factories · Direct RFQ matching · On-site quality control
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid rgba(255,255,255,0.18)',
            paddingTop: '24px',
            fontSize: '18px',
            color: '#C0DCD1',
          }}
        >
          <span>12 Manufacturing Sectors · Trade Licence &amp; Compliance Checked</span>
          <span style={{ color: '#FDE68A', fontWeight: 600 }}>100% On-Site Verified</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
