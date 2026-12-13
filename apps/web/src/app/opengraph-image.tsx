import { ImageResponse } from 'next/og';

export const alt = 'Hunch: call every match with your group';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** The default preview when a Hunch link is shared: the name, the promise, the pitch colours. */
const OpenGraphImage = () =>
  new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: 80,
        background: '#0d5c3a',
        color: '#f7f5ee',
      }}
    >
      <div style={{ display: 'flex', fontSize: 40, fontWeight: 800, color: '#ffd23f', letterSpacing: 4 }}>
        HUNCH
      </div>
      <div style={{ display: 'flex', marginTop: 24, fontSize: 96, fontWeight: 800, lineHeight: 1.02 }}>
        Call every match with your group
      </div>
      <div style={{ display: 'flex', marginTop: 32, fontSize: 36, opacity: 0.85 }}>
        No odds. No stakes. Just bragging rights.
      </div>
    </div>,
    size,
  );

export default OpenGraphImage;
