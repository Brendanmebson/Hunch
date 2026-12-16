import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import type { NextRequest } from 'next/server';
import { loadCrests, loadGameShot, loadPeople, loadPicture, SAMPLE_CLUBS } from '@/features/share/og-crests';
import { Logo, Scene, splitTeams, themeFor } from '@/features/share/og-scenes';
import { cardFromParams } from '@/features/share/share-links';

const fontCache = new Map<string, Promise<Buffer>>();

/** Reads a bundled font once per server process. The path is spelled out so the host includes the file. */
const font = (name: string): Promise<Buffer> => {
  const cached = fontCache.get(name);
  if (cached) return cached;
  const loaded = readFile(path.join(process.cwd(), 'src/app/api/og/fonts', name));
  fontCache.set(name, loaded);
  return loaded;
};

const titleSize = (headline: string): number => (headline.length <= 16 ? 92 : headline.length <= 26 ? 78 : 64);

/** The preview image behind every shared Hunch link. Text is cut to fixed limits; the scene depends on the card's kind. */
export const GET = async (request: NextRequest) => {
  const card = cardFromParams(Object.fromEntries(request.nextUrl.searchParams));
  const theme = themeFor(card.kind);
  await Promise.all([loadPicture(card.picture), loadPeople(), loadGameShot(card.kind)]);
  await loadCrests(card.kind === 'match' ? splitTeams(card.headline) : SAMPLE_CLUBS);
  const [medium, bold, extraBoldItalic] = await Promise.all([
    font('Barlow-Medium.ttf'),
    font('Barlow-Bold.ttf'),
    font('Barlow-ExtraBoldItalic.ttf'),
  ]);

  return new ImageResponse(
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        display: 'flex',
        background: theme.bg,
        color: theme.fg,
        fontFamily: 'Barlow',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 520,
          top: 120,
          width: 760,
          height: 760,
          borderRadius: 9999,
          border: `10px solid ${theme.fg}`,
          opacity: 0.07,
        }}
      />
      <Scene card={card} />
      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: 640,
          height: '100%',
          padding: '56px 0 52px 64px',
        }}
      >
        <Logo colour={theme.fg} />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', maxWidth: 540 }}>
          {card.badge ? (
            <div
              style={{
                display: 'flex',
                padding: '8px 22px',
                borderRadius: 9999,
                background: theme.pill,
                color: theme.pillInk,
                fontSize: 28,
                fontWeight: 700,
              }}
            >
              {card.badge}
            </div>
          ) : null}
          <div
            style={{
              display: 'flex',
              marginTop: 22,
              fontSize: titleSize(card.headline),
              fontWeight: 800,
              fontStyle: 'italic',
              lineHeight: 1.0,
              letterSpacing: -1.5,
            }}
          >
            {card.headline}
          </div>
          {card.sub ? (
            <div style={{ display: 'flex', marginTop: 20, fontSize: 32, fontWeight: 500, lineHeight: 1.2, opacity: 0.85 }}>
              {card.sub}
            </div>
          ) : null}
        </div>
        <div style={{ display: 'flex', fontSize: 24, fontWeight: 500, opacity: 0.7 }}>
          Call every match with your group. No odds, no stakes.
        </div>
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: 'Barlow', data: medium, weight: 500, style: 'normal' },
        { name: 'Barlow', data: bold, weight: 700, style: 'normal' },
        { name: 'Barlow', data: extraBoldItalic, weight: 800, style: 'italic' },
      ],
    },
  );
};
