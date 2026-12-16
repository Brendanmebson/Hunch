import { ImageResponse } from 'next/og';
import type { NextRequest } from 'next/server';
import { cardFromParams } from '@/features/share/share-links';

/** The preview image behind every shared Hunch card. Text is cut to fixed limits and drawn as pixels. */
export const GET = (request: NextRequest) => {
  const card = cardFromParams(Object.fromEntries(request.nextUrl.searchParams));
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 72,
        background: '#0d5c3a',
        color: '#f7f5ee',
        position: 'relative',
      }}
    >
      <div
        style={{
          position: 'absolute',
          right: -170,
          top: 115,
          width: 400,
          height: 400,
          borderRadius: 9999,
          border: '8px solid rgba(247,245,238,0.09)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: 30,
          top: 0,
          width: 8,
          height: 630,
          background: 'rgba(247,245,238,0.09)',
        }}
      />
      <div style={{ display: 'flex', fontSize: 36, fontWeight: 800, color: '#ffd23f', letterSpacing: 4 }}>
        HUNCH
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 880 }}>
        {card.badge ? (
          <div
            style={{
              display: 'flex',
              alignSelf: 'flex-start',
              padding: '10px 24px',
              borderRadius: 999,
              background: '#ffd23f',
              color: '#1c1600',
              fontSize: 34,
              fontWeight: 800,
            }}
          >
            {card.badge}
          </div>
        ) : null}
        <div style={{ display: 'flex', marginTop: 28, fontSize: 88, fontWeight: 800, lineHeight: 1.04 }}>
          {card.headline}
        </div>
        {card.sub ? (
          <div style={{ display: 'flex', marginTop: 20, fontSize: 34, opacity: 0.85 }}>{card.sub}</div>
        ) : null}
      </div>
      <div style={{ display: 'flex', fontSize: 28, opacity: 0.7 }}>
        Call every match with your group. No odds, no stakes.
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
};
