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
      }}
    >
      <div style={{ display: 'flex', fontSize: 36, fontWeight: 800, color: '#ffd23f', letterSpacing: 4 }}>
        HUNCH
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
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
          <div style={{ display: 'flex', marginTop: 20, fontSize: 38, opacity: 0.85 }}>{card.sub}</div>
        ) : null}
      </div>
      <div style={{ display: 'flex', fontSize: 28, opacity: 0.7 }}>Call every match with your group</div>
    </div>,
    { width: 1200, height: 630 },
  );
};
