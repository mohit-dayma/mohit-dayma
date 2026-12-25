import { ImageResponse } from 'next/og';
import { siteConfig } from '@/utils/site';

// Rendered once at build time; used as the default social share image.
export const dynamic = 'force-static';

export function GET() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '76px 84px',
        background:
          'radial-gradient(circle at 85% 15%, #1a1a1a 0%, #0a0a0a 55%, #050505 100%)',
        color: '#ededed',
        fontFamily: 'sans-serif',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          fontSize: 28,
          color: '#a1a1a1',
          letterSpacing: 0.5,
        }}
      >
        {siteConfig.url.replace('https://', '')}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div
          style={{
            fontSize: 92,
            fontWeight: 700,
            letterSpacing: -2.5,
            lineHeight: 1.05,
            color: '#ededed',
          }}
        >
          {siteConfig.name}
        </div>
        <div
          style={{
            fontSize: 36,
            color: '#a1a1a1',
            marginTop: 20,
            lineHeight: 1.35,
          }}
        >
          {`${siteConfig.jobTitle} building web and mobile apps.`}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            background: '#ededed',
            color: '#0a0a0a',
            padding: '16px 30px',
            borderRadius: 9999,
            fontSize: 24,
            fontWeight: 600,
          }}
        >
          <span>Explore portfolio &amp; blog</span>
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#0a0a0a"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </svg>
        </div>
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
