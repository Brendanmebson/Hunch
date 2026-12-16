import type { CSSProperties, ReactNode } from 'react';
import { crestSrc, gameShotSrc, personSlug, pictureSrc, VIEWER_SLUG } from './og-crests';
import type { ShareCard } from './share-links';

/**
 * The pictures on share cards. Each kind of page gets its own scene: a phone showing the screen, a goal for a
 * mini game, two crests for a match. Satori draws these, so everything is flex boxes and inline SVG.
 */

const C = {
  pitch: '#0d5c3a',
  deep: '#0a4a2f',
  night: '#062e1d',
  chalk: '#f3fbf5',
  yellow: '#ffd23f',
  yellowInk: '#1c1600',
  black: '#0c0f0d',
  ink: '#0b1f15',
  mute: '#4b5e53',
  line: '#dbe5de',
  soft: '#eef4ef',
  red: '#d93d3d',
  win: '#1f9d55',
} as const;

type Theme = { readonly bg: string; readonly fg: string; readonly pill: string; readonly pillInk: string };

const dark = (bg: string): Theme => ({ bg, fg: C.chalk, pill: C.yellow, pillInk: C.yellowInk });
const light = (bg: string, pill: string = C.pitch): Theme => ({ bg, fg: C.ink, pill, pillInk: '#ffffff' });

export const THEMES: Readonly<Record<string, Theme>> = {
  default: dark(C.pitch),
  today: dark(C.pitch),
  live: dark(C.black),
  table: light(C.chalk),
  season: dark(C.night),
  groups: light(C.yellow, C.black),
  quiz: dark(C.deep),
  missions: light(C.chalk),
  slips: light(C.yellow, C.black),
  shop: dark(C.night),
  'keepy-ups': dark('#14804f'),
  goalkeeper: dark(C.deep),
  crossbar: dark(C.black),
  dribble: dark('#14804f'),
  penalties: dark(C.pitch),
  'free-kick': dark(C.night),
  match: dark(C.deep),
  player: light(C.chalk),
  invite: light(C.yellow, C.black),
  result: dark(C.pitch),
  how: light(C.chalk),
  markets: dark(C.deep),
  pricing: light(C.yellow, C.black),
  faq: dark(C.night),
  privacy: light(C.chalk),
  terms: light(C.chalk),
};

const DEFAULT_THEME = dark(C.pitch);

export const themeFor = (kind: string | undefined): Theme => THEMES[kind ?? ''] ?? DEFAULT_THEME;

const row = (style: CSSProperties = {}): CSSProperties => ({ display: 'flex', flexDirection: 'row', ...style });
const col = (style: CSSProperties = {}): CSSProperties => ({ display: 'flex', flexDirection: 'column', ...style });

/** The Hunch ball, drawn the same as the app's mark. */
export const Ball = ({ size, stroke = C.deep }: { readonly size: number; readonly stroke?: string }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" style={{ flexShrink: 0 }}>
    <circle cx="16" cy="16" r="14" fill={C.chalk} stroke={stroke} strokeWidth="1.4" />
    <path d="M16 9l6 4.3-2.3 7H12.3L10 13.3z" fill={C.deep} />
    <path
      d="M16 2v7M22 13.3l7-2.3M19.7 20.3l4.3 6M12.3 20.3L8 26.3M10 13.3L3 11"
      stroke={C.deep}
      strokeWidth="1.7"
      fill="none"
    />
  </svg>
);

export const Logo = ({ colour }: { readonly colour: string }) => (
  <div style={row({ alignItems: 'center' })}>
    <Ball size={52} />
    <div
      style={{
        display: 'flex',
        marginLeft: 12,
        fontSize: 44,
        fontWeight: 800,
        fontStyle: 'italic',
        letterSpacing: -1,
        color: colour,
      }}
    >
      Hunch
    </div>
  </div>
);

const initials = (name: string): string =>
  name
    .replace(/^@/, '')
    .split(/\s+/)
    .map((part) => part[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();

const Disc = ({
  size,
  colour,
  label,
  ink = '#ffffff',
  ring,
}: {
  readonly size: number;
  readonly colour: string;
  readonly label: string;
  readonly ink?: string;
  readonly ring?: string;
}) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: size,
      height: size,
      borderRadius: 9999,
      background: colour,
      color: ink,
      fontSize: size * 0.38,
      fontWeight: 800,
      border: ring ? `${Math.max(3, size * 0.06)}px solid ${ring}` : 'none',
    }}
  >
    {label}
  </div>
);

/** A club's real crest on a white plate, or a kit-colour badge with initials when we hold no crest file. */
const ClubCrest = ({ name, colour, size }: { readonly name: string; readonly colour: string; readonly size: number }) => {
  const src = crestSrc(name);
  if (!src) return <Disc size={size} colour={colour} label={initials(name)} />;
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        borderRadius: 9999,
        background: '#ffffff',
        border: `${Math.max(2, size * 0.03)}px solid ${C.line}`,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- the image generator draws plain <img>, not next/image */}
      <img src={src} width={Math.round(size * 0.72)} height={Math.round(size * 0.72)} style={{ objectFit: 'contain' }} />
    </div>
  );
};

/** A tick drawn as a shape, so it doesn't depend on the font having the glyph. */
const Tick = ({ size, colour, ink = '#ffffff' }: { readonly size: number; readonly colour: string; readonly ink?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="12" fill={colour} />
    <path d="M6.5 12.5L10.5 16.5L17.5 8" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </svg>
);

const Chip = ({
  children,
  bg,
  ink,
  size = 22,
}: {
  readonly children: ReactNode;
  readonly bg: string;
  readonly ink: string;
  readonly size?: number;
}) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      padding: `${size * 0.3}px ${size * 0.8}px`,
      borderRadius: 9999,
      background: bg,
      color: ink,
      fontSize: size,
      fontWeight: 700,
    }}
  >
    {children}
  </div>
);

/** A person's profile picture: the one the app gives them, or their initials when there isn't one. */
const PersonPicture = ({ name, size, ring }: { readonly name: string; readonly size: number; readonly ring?: string }) => {
  const src = pictureSrc(personSlug(name));
  if (!src) return <Disc size={size} colour={C.pitch} label={initials(name)} {...(ring ? { ring } : {})} />;
  return <Photo src={src} size={size} {...(ring ? { ring } : {})} />;
};

const Photo = ({ src, size, ring }: { readonly src: string; readonly size: number; readonly ring?: string }) => (
  <div
    style={{
      display: 'flex',
      width: size,
      height: size,
      borderRadius: 9999,
      overflow: 'hidden',
      background: C.chalk,
      border: ring ? `${Math.max(3, size * 0.06)}px solid ${ring}` : '1px solid rgba(0,0,0,0.1)',
    }}
  >
    {/* eslint-disable-next-line @next/next/no-img-element -- the image generator draws plain <img>, not next/image */}
    <img src={src} width={size} height={size} style={{ objectFit: 'cover' }} />
  </div>
);

/**
 * The phone from the landing page's hero, drawn in the same "design px" (a 300px-wide device): black bezel,
 * side buttons, Dynamic Island, status bar, then the app. Scaled up a little and tilted for the card.
 */
const PHONE = { width: 300, height: 627, bezel: 9.6, radius: 46.4, screenRadius: 38.4 } as const;

const SideButton = ({ side, top, height }: { readonly side: 'left' | 'right'; readonly top: number; readonly height: number }) => (
  <div
    style={{
      position: 'absolute',
      top,
      height,
      width: 4.8,
      background: '#0c0f0d',
      ...(side === 'left'
        ? { left: -2.9, borderRadius: '3px 0 0 3px' }
        : { right: -2.9, borderRadius: '0 3px 3px 0' }),
    }}
  />
);

const StatusBar = () => (
  <div style={row({ alignItems: 'center', justifyContent: 'space-between', padding: '13px 14px 9px', flexShrink: 0 })}>
    <div style={{ display: 'flex', width: 84, paddingLeft: 12, fontSize: 15, fontWeight: 700, color: C.ink }}>9:41</div>
    <div style={{ display: 'flex', position: 'relative', width: 80, height: 27, borderRadius: 16, background: '#000' }}>
      <div
        style={{
          position: 'absolute',
          right: 8,
          top: 9,
          width: 9,
          height: 9,
          borderRadius: 9999,
          background: '#10141f',
          border: '1.3px solid #1a1d24',
        }}
      />
    </div>
    <div style={row({ alignItems: 'center', justifyContent: 'flex-end', width: 84 })}>
      <svg width="18" height="12" viewBox="0 0 18 12" style={{ flexShrink: 0 }}>
        <rect x="0" y="7.5" width="3.2" height="4.5" rx="1" fill={C.ink} />
        <rect x="4.9" y="5.2" width="3.2" height="6.8" rx="1" fill={C.ink} />
        <rect x="9.8" y="2.7" width="3.2" height="9.3" rx="1" fill={C.ink} />
        <rect x="14.7" y="0" width="3.2" height="12" rx="1" fill={C.ink} />
      </svg>
      <div style={{ display: 'flex', width: 5 }} />
      <svg width="16" height="12" viewBox="0 0 16 12" style={{ flexShrink: 0 }}>
        <path d="M1.3 4.3a9.5 9.5 0 0 1 13.4 0M3.9 6.9a5.8 5.8 0 0 1 8.2 0" fill="none" stroke={C.ink} strokeWidth="2.3" strokeLinecap="round" />
        <path d="M8 11.6 5.6 9.2a3.4 3.4 0 0 1 4.8 0Z" fill={C.ink} />
      </svg>
      <div style={{ display: 'flex', width: 5 }} />
      <svg width="27" height="13" viewBox="0 0 27 13" style={{ flexShrink: 0 }}>
        <rect x="0.5" y="0.5" width="23" height="12" rx="3.6" fill="none" stroke={C.ink} strokeOpacity="0.4" />
        <rect x="2.2" y="2.2" width="19.6" height="8.6" rx="2.2" fill={C.ink} />
      </svg>
    </div>
  </div>
);

const CoinMark = ({ size }: { readonly size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
    <circle cx="12" cy="12" r="11" fill={C.yellow} />
    <circle cx="12" cy="12" r="8" fill="none" stroke="#b38f00" strokeWidth="1.5" />
    <path d="M9 7.5v9M15 7.5v9M9 12h6" stroke="#5c4700" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

/** The app's top bar as the landing draws it: ball, group name, coins and your avatar. */
const AppBar = () => (
  <div style={row({ alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', flexShrink: 0 })}>
    <div style={row({ alignItems: 'center' })}>
      <Ball size={24} />
      <div
        style={{
          display: 'flex',
          marginLeft: 6,
          padding: '5px 10px',
          border: `1px solid ${C.line}`,
          borderRadius: 9999,
          fontSize: 11.5,
          fontWeight: 700,
          color: C.ink,
        }}
      >
        Matchday Crew
      </div>
    </div>
    <div style={row({ alignItems: 'center' })}>
      <div
        style={{
          ...row({ alignItems: 'center' }),
          padding: '5px 10px 5px 5px',
          borderRadius: 9999,
          background: C.soft,
          fontSize: 11.5,
          fontWeight: 700,
          color: C.ink,
        }}
      >
        <CoinMark size={19} />
        <div style={{ display: 'flex', marginLeft: 5 }}>100</div>
      </div>
      <div style={{ display: 'flex', width: 7 }} />
      {pictureSrc(VIEWER_SLUG) ? <Photo src={pictureSrc(VIEWER_SLUG) as string} size={26} /> : <Disc size={26} colour={C.pitch} label="Y" />}
    </div>
  </div>
);

/** The green band under the app bar: a title, a line under it, and the dark card with the content. */
const GreenPanel = ({ title, note, children }: { readonly title: string; readonly note: string; readonly children: ReactNode }) => (
  <div style={{ ...col({ padding: '13px 14px 32px', flex: 1 }), background: C.pitch, color: C.chalk }}>
    <div style={{ display: 'flex', fontSize: 24, lineHeight: 1, fontWeight: 800, fontStyle: 'italic' }}>{title}</div>
    <div style={{ display: 'flex', marginTop: 8, fontSize: 10.9, opacity: 0.8 }}>{note}</div>
    <div style={{ ...col({ marginTop: 13, padding: 13 }), background: C.night, borderRadius: 16 }}>{children}</div>
  </div>
);

const Phone = ({ children }: { readonly children: ReactNode }) => (
  <div
    style={{
      position: 'absolute',
      right: 92,
      top: 52,
      width: PHONE.width,
      height: PHONE.height,
      display: 'flex',
      background: '#0c0f0d',
      borderRadius: PHONE.radius,
      padding: PHONE.bezel,
      boxShadow: '0 24px 48px rgba(11,31,21,0.35)',
    }}
  >
    <SideButton side="left" top={99} height={30} />
    <SideButton side="left" top={150} height={54} />
    <SideButton side="left" top={214} height={54} />
    <SideButton side="right" top={166} height={86} />
    <div
      style={{
        ...col({ flex: 1 }),
        background: '#ffffff',
        borderRadius: PHONE.screenRadius,
      }}
    >
      <StatusBar />
      <AppBar />
      {children}
    </div>
  </div>
);

const TeamBlock = ({ name, colour }: { readonly name: string; readonly colour: string }) => (
  <div style={col({ alignItems: 'center', width: 96 })}>
    <ClubCrest name={name} colour={colour} size={58} />
    <div style={{ display: 'flex', marginTop: 6, fontSize: 10.9, fontWeight: 700 }}>{name}</div>
  </div>
);

const Pill = ({ children }: { readonly children: ReactNode }) => (
  <div
    style={{
      display: 'flex',
      width: '49%',
      marginBottom: 6,
      padding: '5px 10px',
      borderRadius: 8,
      background: C.soft,
      fontSize: 9.9,
      fontWeight: 700,
      color: C.ink,
    }}
  >
    {children}
  </div>
);

const GOAL_BARS = [
  ['Over 0.5', 98],
  ['Over 1.5', 88],
  ['Over 2.5', 66],
  ['Over 3.5', 31],
] as const;

/** The landing hero's own screen: this week's strongest call. */
const LandingScreen = () => (
  <GreenPanel title="This week’s calls" note="Matchday Crew · 10 matches">
    <div style={{ display: 'flex', alignSelf: 'flex-start', padding: '4px 9px', borderRadius: 6, background: C.yellow, color: C.yellowInk, fontSize: 9.9, fontWeight: 700 }}>
      Strongest call · Premier League
    </div>
    <div style={row({ alignItems: 'center', justifyContent: 'space-between', marginTop: 11 })}>
      <TeamBlock name="Arsenal" colour="#ef0107" />
      <div style={{ display: 'flex', fontSize: 19, fontWeight: 800, fontStyle: 'italic' }}>VS</div>
      <TeamBlock name="Newcastle" colour="#241f20" />
    </div>
    <div style={row({ flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 11 })}>
      <Pill>Arsenal win · 78%</Pill>
      <Pill>GG · 64%</Pill>
      <Pill>Over 1.5 · 88%</Pill>
      <Pill>Corners 8.5+ · 71%</Pill>
    </div>
    <div style={col({ marginTop: 6 })}>
      {GOAL_BARS.map(([line, share]) => (
        <div key={line} style={row({ alignItems: 'center', marginBottom: 7 })}>
          <div style={{ display: 'flex', width: 74, fontSize: 9.9 }}>{line}</div>
          <div style={{ display: 'flex', flex: 1, height: 7, borderRadius: 9999, background: 'rgba(255,255,255,0.15)', overflow: 'hidden' }}>
            <div style={{ display: 'flex', width: `${share}%`, height: 7, borderRadius: 9999, background: C.yellow }} />
          </div>
        </div>
      ))}
    </div>
  </GreenPanel>
);

const DefaultScene = () => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1200, height: 630, display: 'flex' }}>
    <Phone>
      <LandingScreen />
    </Phone>
    <div style={{ position: 'absolute', right: 400, top: 120, display: 'flex', transform: 'rotate(-8deg)' }}>
      <Chip bg={C.yellow} ink={C.yellowInk} size={26}>
        Locked in
      </Chip>
    </div>
  </div>
);

const FixtureRow = ({ home, away, colours, time, pick }: { readonly home: string; readonly away: string; readonly colours: readonly [string, string]; readonly time: string; readonly pick: 0 | 1 | 2 }) => (
  <div style={{ ...col({ padding: 10, marginBottom: 9, flexShrink: 0 }), background: C.deep, borderRadius: 12 }}>
    <div style={row({ alignItems: 'center', justifyContent: 'space-between' })}>
      <div style={row({ alignItems: 'center' })}>
        <ClubCrest name={home} colour={colours[0]} size={28} />
        <div style={{ display: 'flex', marginLeft: 7, fontSize: 12, fontWeight: 700 }}>{home}</div>
      </div>
      <div style={{ display: 'flex', fontSize: 10.9, fontWeight: 700, opacity: 0.8 }}>{time}</div>
    </div>
    <div style={row({ alignItems: 'center', marginTop: 6 })}>
      <ClubCrest name={away} colour={colours[1]} size={28} />
      <div style={{ display: 'flex', marginLeft: 7, fontSize: 12, fontWeight: 700 }}>{away}</div>
    </div>
    <div style={row({ marginTop: 8 })}>
      {['1', 'X', '2'].map((label, index) => (
        <div
          key={label}
          style={{
            display: 'flex',
            flex: 1,
            justifyContent: 'center',
            marginRight: index < 2 ? 6 : 0,
            padding: '5px 0',
            borderRadius: 8,
            fontSize: 11.5,
            fontWeight: 700,
            background: pick === index + 1 ? C.yellow : C.soft,
            color: pick === index + 1 ? C.yellowInk : C.ink,
          }}
        >
          {label}
        </div>
      ))}
    </div>
  </div>
);

const TodayScene = () => (
  <Phone>
    <GreenPanel title="Today’s matches" note="Matchday Crew · 3 matches">
      <FixtureRow home="Chelsea" away="Aston Villa" colours={['#034694', '#670e36']} time="13:00" pick={1} />
      <FixtureRow home="Arsenal" away="Tottenham" colours={['#d4202a', '#132257']} time="15:30" pick={2} />
      <FixtureRow home="Everton" away="Leeds United" colours={['#003399', '#1d428a']} time="17:00" pick={0} />
    </GreenPanel>
  </Phone>
);

const LiveScene = () => (
  <div
    style={{
      position: 'absolute',
      right: 60,
      top: 110,
      width: 470,
      ...col({ padding: 28 }),
      background: '#171c19',
      borderRadius: 36,
      border: '2px solid #2a322d',
      transform: 'rotate(3deg)',
      boxShadow: '0 30px 60px rgba(0,0,0,0.5)',
    }}
  >
    <div style={row({ alignItems: 'center', justifyContent: 'space-between' })}>
      <div style={row({ alignItems: 'center', padding: '6px 16px', borderRadius: 9999, background: C.red })}>
        <div style={{ display: 'flex', width: 12, height: 12, borderRadius: 9999, background: '#fff' }} />
        <div style={{ display: 'flex', marginLeft: 8, fontSize: 22, fontWeight: 800, color: '#fff' }}>LIVE</div>
      </div>
      <div style={{ display: 'flex', fontSize: 26, fontWeight: 700, color: '#9aa59e' }}>67’</div>
    </div>
    <div style={row({ alignItems: 'center', justifyContent: 'space-between', marginTop: 26 })}>
      <div style={col({ alignItems: 'center' })}>
        <ClubCrest name="Chelsea" colour="#034694" size={96} />
        <div style={{ display: 'flex', marginTop: 8, fontSize: 22, fontWeight: 700, color: '#fff' }}>Chelsea</div>
      </div>
      <div style={{ display: 'flex', fontSize: 84, fontWeight: 800, color: '#fff' }}>2 – 1</div>
      <div style={col({ alignItems: 'center' })}>
        <ClubCrest name="Aston Villa" colour="#670e36" size={96} />
        <div style={{ display: 'flex', marginTop: 8, fontSize: 22, fontWeight: 700, color: '#fff' }}>Aston Villa</div>
      </div>
    </div>
    <div style={{ display: 'flex', marginTop: 26, fontSize: 20, fontWeight: 700, color: '#9aa59e' }}>
      Your group’s calls
    </div>
    <div style={row({ marginTop: 8, height: 18, borderRadius: 9999, overflow: 'hidden' })}>
      <div style={{ display: 'flex', width: '62%', background: C.yellow }} />
      <div style={{ display: 'flex', width: '14%', background: '#5b665f' }} />
      <div style={{ display: 'flex', width: '24%', background: '#2f8f62' }} />
    </div>
    <div style={row({ marginTop: 18 })}>
      <Chip bg="#243029" ink="#fff" size={20}>
        3 calls landing
      </Chip>
    </div>
  </div>
);

const TableRow = ({ pos, name, pts, top }: { readonly pos: number; readonly name: string; readonly pts: number; readonly top?: boolean }) => (
  <div
    style={{
      ...row({ alignItems: 'center', padding: '7px 10px', marginBottom: 7, flexShrink: 0 }),
      borderRadius: 12,
      background: top ? C.yellow : C.deep,
      color: top ? C.yellowInk : C.chalk,
    }}
  >
    <div style={{ display: 'flex', width: 22, fontSize: 15, fontWeight: 800 }}>{pos}</div>
    <PersonPicture name={name} size={30} />
    <div style={{ display: 'flex', flex: 1, marginLeft: 9, fontSize: 13, fontWeight: 700 }}>{name}</div>
    <div style={{ display: 'flex', fontSize: 14, fontWeight: 800 }}>{pts}</div>
  </div>
);

const TableScene = () => (
  <Phone>
    <GreenPanel title="Sunday Boys" note="Matchday Crew · week 12">
      <TableRow pos={1} name="Kunle" pts={84} top />
      <TableRow pos={2} name="Ines" pts={79} />
      <TableRow pos={3} name="Diego" pts={71} />
      <TableRow pos={4} name="Esi" pts={66} />
      <TableRow pos={5} name="Marco" pts={58} />
    </GreenPanel>
  </Phone>
);

const SeasonScene = () => (
  <div
    style={{
      position: 'absolute',
      right: 56,
      top: 120,
      width: 500,
      ...col({ padding: 28 }),
      background: '#ffffff',
      borderRadius: 36,
      transform: 'rotate(-3deg)',
      boxShadow: '0 30px 60px rgba(0,0,0,0.45)',
    }}
  >
    <div style={row({ alignItems: 'center', justifyContent: 'space-between' })}>
      <div style={{ display: 'flex', fontSize: 30, fontWeight: 800, fontStyle: 'italic', color: C.ink }}>
        Season
      </div>
      <Chip bg={C.yellow} ink={C.yellowInk} size={20}>
        Rank 2
      </Chip>
    </div>
    <svg width="444" height="220" viewBox="0 0 444 220" style={{ marginTop: 12 }}>
      <path d="M0 200H444M0 140H444M0 80H444M0 20H444" stroke={C.line} strokeWidth="2" />
      <path
        d="M10 180L80 150L150 160L220 100L290 110L360 50L434 30"
        stroke={C.pitch}
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <circle cx="434" cy="30" r="12" fill={C.yellow} stroke={C.pitch} strokeWidth="5" />
    </svg>
    <div style={row({ marginTop: 6 })}>
      <Chip bg={C.soft} ink={C.ink} size={20}>
        Longest streak
      </Chip>
      <div style={{ display: 'flex', width: 10 }} />
      <Chip bg={C.soft} ink={C.ink} size={20}>
        Best week
      </Chip>
    </div>
  </div>
);

const GroupsScene = () => (
  <div
    style={{
      position: 'absolute',
      right: 60,
      top: 120,
      width: 470,
      ...col({ padding: 30, alignItems: 'center' }),
      background: '#ffffff',
      borderRadius: 40,
      transform: 'rotate(3deg)',
      boxShadow: '0 30px 60px rgba(0,0,0,0.28)',
    }}
  >
    <div style={row({ marginTop: 6 })}>
      {(['Kunle', 'Ines', 'Diego', 'Esi'] as const).map((name, index) => (
        <div key={name} style={{ display: 'flex', marginLeft: index === 0 ? 0 : -18 }}>
          <PersonPicture name={name} size={92} ring="#ffffff" />
        </div>
      ))}
    </div>
    <div style={{ display: 'flex', marginTop: 18, fontSize: 40, fontWeight: 800, fontStyle: 'italic', color: C.ink }}>
      Sunday Boys
    </div>
    <div style={{ display: 'flex', marginTop: 4, fontSize: 22, fontWeight: 500, color: C.mute }}>
      8 players · calling every match
    </div>
    <div
      style={{
        display: 'flex',
        marginTop: 22,
        padding: '14px 44px',
        borderRadius: 9999,
        background: C.black,
        color: '#fff',
        fontSize: 26,
        fontWeight: 700,
      }}
    >
      Join the group
    </div>
  </div>
);

const QuizScene = () => (
  <div
    style={{
      position: 'absolute',
      right: 50,
      top: 70,
      width: 440,
      ...col({ padding: 28 }),
      background: '#ffffff',
      borderRadius: 36,
      transform: 'rotate(2deg)',
      boxShadow: '0 30px 60px rgba(0,0,0,0.4)',
    }}
  >
    <div style={row({ alignItems: 'center', justifyContent: 'space-between' })}>
      <Chip bg={C.pitch} ink="#fff" size={18}>
        Question 3 of 5
      </Chip>
      <div style={{ display: 'flex', fontSize: 64, fontWeight: 800, color: C.yellow }}>?</div>
    </div>
    <div style={{ display: 'flex', marginTop: 4, fontSize: 30, fontWeight: 800, color: C.ink, lineHeight: 1.15 }}>
      Which club has won the most league titles?
    </div>
    {['A  Real Madrid', 'B  Rangers', 'C  Juventus', 'D  Benfica'].map((text, index) => (
      <div
        key={text}
        style={{
          display: 'flex',
          marginTop: 10,
          padding: '12px 18px',
          borderRadius: 16,
          fontSize: 24,
          fontWeight: 700,
          background: index === 1 ? C.pitch : C.soft,
          color: index === 1 ? '#fff' : C.ink,
        }}
      >
        {text}
      </div>
    ))}
  </div>
);

const Coin = ({ size }: { readonly size: number }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx="20" cy="20" r="18" fill={C.yellow} stroke={C.yellowInk} strokeWidth="2.5" />
    <circle cx="20" cy="20" r="12" fill="none" stroke="#b38f00" strokeWidth="2" />
    <path d="M16 13v14M24 13v14M16 20h8" stroke={C.yellowInk} strokeWidth="3" strokeLinecap="round" />
  </svg>
);

const MissionRow = ({ title, done, total, reward }: { title: string; done: number; total: number; reward: number }) => (
  <div style={{ ...col({ padding: 11, marginBottom: 8, flexShrink: 0 }), background: C.deep, borderRadius: 12 }}>
    <div style={row({ alignItems: 'center', justifyContent: 'space-between' })}>
      <div style={{ display: 'flex', fontSize: 12.5, fontWeight: 700 }}>{title}</div>
      <div style={row({ alignItems: 'center' })}>
        <CoinMark size={16} />
        <div style={{ display: 'flex', marginLeft: 4, fontSize: 12, fontWeight: 800, color: C.yellow }}>{reward}</div>
      </div>
    </div>
    <div style={row({ marginTop: 8, height: 7, borderRadius: 9999, background: 'rgba(255,255,255,0.15)', overflow: 'hidden' })}>
      <div style={{ display: 'flex', width: `${(done / total) * 100}%`, background: C.yellow }} />
    </div>
  </div>
);

const MissionsScene = () => (
  <Phone>
    <GreenPanel title="Missions" note="Matchday Crew · resets at midnight">
      <MissionRow title="Call 3 matches" done={2} total={3} reward={20} />
      <MissionRow title="Daily quiz" done={1} total={1} reward={10} />
      <MissionRow title="Beat your best" done={0} total={1} reward={30} />
      <MissionRow title="Play a mini game" done={1} total={2} reward={15} />
    </GreenPanel>
  </Phone>
);

const SlipsScene = () => (
  <div
    style={{
      position: 'absolute',
      right: 70,
      top: 60,
      width: 400,
      ...col({ padding: '30px 26px' }),
      background: '#ffffff',
      borderRadius: 24,
      transform: 'rotate(4deg)',
      boxShadow: '0 30px 60px rgba(0,0,0,0.3)',
    }}
  >
    <div style={row({ alignItems: 'center', justifyContent: 'space-between' })}>
      <div style={{ display: 'flex', fontSize: 34, fontWeight: 800, fontStyle: 'italic', color: C.ink }}>
        Hunch Slip
      </div>
      <Ball size={40} />
    </div>
    <div style={{ display: 'flex', margin: '14px 0', borderTop: `3px dashed ${C.line}` }} />
    {[
      ['Chelsea to win', 'Result'],
      ['Over 2.5 goals', 'Goals'],
      ['Both teams score', 'Goals'],
      ['Villa to get a card', 'Cards'],
    ].map(([pick, market]) => (
      <div key={pick} style={row({ alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 })}>
        <div style={col()}>
          <div style={{ display: 'flex', fontSize: 25, fontWeight: 700, color: C.ink }}>{pick}</div>
          <div style={{ display: 'flex', fontSize: 17, fontWeight: 500, color: C.mute }}>{market}</div>
        </div>
        <Tick size={36} colour={C.pitch} />
      </div>
    ))}
    <div style={{ display: 'flex', margin: '4px 0 14px', borderTop: `3px dashed ${C.line}` }} />
    <div style={row({ justifyContent: 'space-between', alignItems: 'center' })}>
      <div style={{ display: 'flex', fontSize: 22, fontWeight: 700, color: C.mute }}>4 calls</div>
      <Chip bg={C.yellow} ink={C.yellowInk} size={20}>
        No stakes
      </Chip>
    </div>
  </div>
);

const ShopScene = () => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1200, height: 630, display: 'flex' }}>
    <div style={{ position: 'absolute', right: 380, top: 250, display: 'flex' }}>
      <Coin size={150} />
    </div>
    <div style={{ position: 'absolute', right: 330, top: 380, display: 'flex' }}>
      <Coin size={110} />
    </div>
    <div style={{ position: 'absolute', right: 450, top: 420, display: 'flex' }}>
      <Coin size={90} />
    </div>
    <div
      style={{
        position: 'absolute',
        right: 60,
        top: 100,
        width: 330,
        ...col({ padding: 26 }),
        background: '#ffffff',
        borderRadius: 32,
        transform: 'rotate(4deg)',
        boxShadow: '0 30px 60px rgba(0,0,0,0.45)',
      }}
    >
      <div style={{ display: 'flex', alignSelf: 'flex-start' }}>
        <Chip bg={C.yellow} ink={C.yellowInk} size={24}>
          PRO
        </Chip>
      </div>
      <div style={{ display: 'flex', marginTop: 14, fontSize: 38, fontWeight: 800, fontStyle: 'italic', color: C.ink }}>
        Hunch Pro
      </div>
      {['Deep match stats', 'Group trophies', 'Bonus coins'].map((perk) => (
        <div key={perk} style={row({ alignItems: 'center', marginTop: 12 })}>
          <Tick size={28} colour={C.pitch} />
          <div style={{ display: 'flex', marginLeft: 10, fontSize: 22, fontWeight: 600, color: C.ink }}>{perk}</div>
        </div>
      ))}
    </div>
  </div>
);

/** The mini-game scenes: a pitch panel with the game's own props and a score chip. */
const GamePanel = ({ children, score, label }: { children: ReactNode; score: string; label: string }) => (
  <div
    style={{
      position: 'absolute',
      right: 50,
      top: 110,
      width: 520,
      height: 410,
      display: 'flex',
      borderRadius: 40,
      overflow: 'hidden',
      background: '#d9f1ff',
      border: '8px solid #ffffff',
      transform: 'rotate(-3deg)',
      boxShadow: '0 30px 60px rgba(0,0,0,0.45)',
    }}
  >
    <div style={{ position: 'absolute', left: 0, top: 150, width: 504, height: 260, display: 'flex', background: '#2f9d5f' }} />
    {children}
    <div style={{ position: 'absolute', left: 18, top: 16, display: 'flex' }}>
      <Chip bg={C.black} ink="#fff" size={20}>
        {label}
      </Chip>
    </div>
    <div style={{ position: 'absolute', right: 18, top: 10, display: 'flex' }}>
      <div
        style={{
          display: 'flex',
          fontSize: 56,
          fontWeight: 800,
          fontStyle: 'italic',
          color: C.ink,
        }}
      >
        {score}
      </div>
    </div>
  </div>
);

/** Shape helpers return plain SVG elements, because Satori can't expand components inside an <svg>. */
const goal = ({ x, y, w, h, bar = '#ffffff' }: { x: number; y: number; w: number; h: number; bar?: string }) => {
  const netLines = Array.from({ length: Math.floor(w / 30) }, (_, index) => `M${x + 20 + index * 30} ${y + 8}V${y + h}`).join('');
  return [
    <path key="frame" d={`M${x} ${y + h}V${y}H${x + w}V${y + h}`} stroke={bar} strokeWidth="9" fill="none" strokeLinejoin="round" />,
    <path key="net" d={netLines} stroke="rgba(255,255,255,0.35)" strokeWidth="2" />,
  ];
};

const ballAt = ({ x, y, r }: { x: number; y: number; r: number }) => [
  <circle key="ball" cx={x} cy={y} r={r} fill="#ffffff" stroke={C.deep} strokeWidth="3" />,
  <path
    key="panel"
    d={`M${x} ${y - r * 0.5}l${r * 0.45} ${r * 0.32}l-${r * 0.17} ${r * 0.5}h-${r * 0.56}l-${r * 0.17}-${r * 0.5}z`}
    fill={C.deep}
  />,
];

const Svg = ({ children }: { readonly children: ReactNode }) => (
  <svg width="504" height="394" viewBox="0 0 504 394" style={{ position: 'absolute', left: 0, top: 0 }}>
    {children}
  </svg>
);

/** A real game screen, captured from the app, in a white frame. Keepy-ups is portrait; the rest are wide. */
const GameShot = ({ kind, src }: { readonly kind: string; readonly src: string }) => {
  const portrait = kind === 'keepy-ups' || kind === 'dribble';
  const [width, height] = kind === 'keepy-ups' ? [380, 446] : portrait ? [420, 446] : [540, 338];
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1200, height: 630, display: 'flex' }}>
      <div
        style={{
          position: 'absolute',
          right: portrait ? 90 : 50,
          top: (630 - height) / 2,
          width: width + 16,
          height: height + 16,
          display: 'flex',
          borderRadius: 34,
          overflow: 'hidden',
          background: '#ffffff',
          padding: 8,
          transform: 'rotate(-2deg)',
          boxShadow: '0 30px 60px rgba(0,0,0,0.5)',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- the image generator draws plain <img>, not next/image */}
        <img src={src} width={width} height={height} style={{ borderRadius: 26, objectFit: 'cover' }} />
      </div>
      <div
        style={{
          position: 'absolute',
          right: portrait ? 70 : 60,
          top: (630 + height) / 2 - 24,
          display: 'flex',
          transform: 'rotate(-6deg)',
        }}
      >
        <Chip bg={C.yellow} ink={C.yellowInk} size={26}>
          Beat my score
        </Chip>
      </div>
    </div>
  );
};

const GameScene = ({ kind }: { readonly kind: string }) => {
  const shot = gameShotSrc(kind);
  if (shot) return <GameShot kind={kind} src={shot} />;
  if (kind === 'keepy-ups') {
    return (
      <GamePanel score="14" label="Keepy-ups">
        <Svg>
          <path d="M252 300C200 230 230 160 252 110" stroke="#ffffff" strokeWidth="5" strokeDasharray="4 14" strokeLinecap="round" fill="none" />
          {ballAt({x: 252, y: 110, r: 50})}
          <ellipse cx="252" cy="340" rx="60" ry="12" fill="rgba(0,0,0,0.25)" />
          <rect x="206" y="290" width="92" height="36" rx="18" fill={C.black} />
          <rect x="222" y="298" width="58" height="8" rx="4" fill={C.yellow} />
        </Svg>
      </GamePanel>
    );
  }
  if (kind === 'goalkeeper') {
    return (
      <GamePanel score="7" label="Saves">
        <Svg>
          {goal({x: 90, y: 120, w: 324, h: 150})}
          <path d="M150 330L210 250" stroke="#ffffff" strokeWidth="5" strokeDasharray="4 12" strokeLinecap="round" />
          {ballAt({x: 140, y: 340, r: 26})}
          <rect x="300" y="190" width="74" height="86" rx="26" fill={C.yellow} stroke={C.yellowInk} strokeWidth="5" transform="rotate(-24 337 233)" />
          <rect x="324" y="176" width="22" height="38" rx="11" fill={C.yellow} stroke={C.yellowInk} strokeWidth="5" transform="rotate(-24 335 195)" />
        </Svg>
      </GamePanel>
    );
  }
  if (kind === 'crossbar') {
    return (
      <GamePanel score="3" label="Crossbar">
        <Svg>
          {goal({x: 90, y: 140, w: 324, h: 150, bar: C.yellow})}
          <path d="M252 360C252 300 262 220 252 150" stroke="#ffffff" strokeWidth="5" strokeDasharray="4 14" strokeLinecap="round" fill="none" />
          {ballAt({x: 252, y: 128, r: 28})}
          <circle cx="252" cy="142" r="40" fill="none" stroke={C.yellow} strokeWidth="5" strokeDasharray="8 8" />
        </Svg>
      </GamePanel>
    );
  }
  if (kind === 'dribble') {
    return (
      <GamePanel score="42m" label="Dribble run">
        <Svg>
          <path d="M60 330C150 330 140 270 230 270S320 210 400 210 440 150 470 150" stroke="#ffffff" strokeWidth="5" strokeDasharray="4 14" strokeLinecap="round" fill="none" />
          {([
            [150, 300],
            [270, 240],
            [380, 180],
          ] as const).map(([x, y]) => (
            <polygon key={`${x}`} points={`${x},${y - 38} ${x - 22},${y} ${x + 22},${y}`} fill="#ff7a1a" stroke="#ffffff" strokeWidth="4" />
          ))}
          {ballAt({x: 74, y: 330, r: 30})}
        </Svg>
      </GamePanel>
    );
  }
  if (kind === 'penalties') {
    return (
      <GamePanel score="3–2" label="Shootout">
        <Svg>
          {goal({x: 90, y: 110, w: 324, h: 150})}
          <circle cx="170" cy="170" r="34" fill="none" stroke={C.yellow} strokeWidth="6" />
          <circle cx="170" cy="170" r="12" fill={C.yellow} />
          <circle cx="252" cy="318" r="9" fill="#ffffff" />
          {ballAt({x: 252, y: 318, r: 30})}
          <rect x="230" y="168" width="44" height="86" rx="18" fill="#ff7a1a" stroke="#ffffff" strokeWidth="4" />
          <circle cx="252" cy="152" r="18" fill="#f1c7a0" stroke="#ffffff" strokeWidth="4" />
        </Svg>
      </GamePanel>
    );
  }
  return (
    <GamePanel score="GOAL" label="Free kick">
      <Svg>
        {goal({x: 120, y: 100, w: 264, h: 120})}
        {[170, 218, 266, 314].map((x) => (
          <rect key={x} x={x} y={190} width="38" height="96" rx="17" fill="#2b3a8f" stroke="#ffffff" strokeWidth="4" />
        ))}
        <path d="M80 350C110 270 190 150 300 150C340 150 360 160 372 172" stroke={C.yellow} strokeWidth="6" strokeDasharray="4 14" strokeLinecap="round" fill="none" />
        {ballAt({x: 80, y: 350, r: 28})}
      </Svg>
    </GamePanel>
  );
};

export const splitTeams = (headline: string): readonly [string, string] => {
  const [home, away] = headline.split(/\s+v\s+/i);
  return [home || 'Home', away || 'Away'];
};

const MatchScene = ({ card }: { readonly card: ShareCard }) => {
  const [home, away] = splitTeams(card.headline);
  const [homeColour, awayColour] = card.colours ?? ['#034694', '#670e36'];
  return (
    <div
      style={{
        position: 'absolute',
        right: 50,
        top: 90,
        width: 520,
        ...col({ padding: 28, alignItems: 'center' }),
        background: '#ffffff',
        borderRadius: 40,
        transform: 'rotate(-2deg)',
        boxShadow: '0 30px 60px rgba(0,0,0,0.45)',
      }}
    >
      <div style={row({ alignItems: 'center', justifyContent: 'space-between', width: '100%' })}>
        <Chip bg={C.soft} ink={C.ink} size={20}>
          {card.badge || 'Matchday'}
        </Chip>
        <Chip bg={C.yellow} ink={C.yellowInk} size={20}>
          Picks open
        </Chip>
      </div>
      <div style={row({ alignItems: 'center', justifyContent: 'space-between', width: '100%', marginTop: 26 })}>
        <div style={col({ alignItems: 'center', width: 170 })}>
          <ClubCrest name={home} colour={homeColour} size={130} />
          <div style={{ display: 'flex', marginTop: 12, fontSize: 26, fontWeight: 800, color: C.ink }}>{clipName(home)}</div>
        </div>
        <div style={{ display: 'flex', fontSize: 44, fontWeight: 800, fontStyle: 'italic', color: C.mute }}>v</div>
        <div style={col({ alignItems: 'center', width: 170 })}>
          <ClubCrest name={away} colour={awayColour} size={130} />
          <div style={{ display: 'flex', marginTop: 12, fontSize: 26, fontWeight: 800, color: C.ink }}>{clipName(away)}</div>
        </div>
      </div>
      <div style={row({ width: '100%', marginTop: 28 })}>
        {['1', 'X', '2'].map((label, index) => (
          <div
            key={label}
            style={{
              display: 'flex',
              flex: 1,
              justifyContent: 'center',
              marginRight: index < 2 ? 12 : 0,
              padding: '14px 0',
              borderRadius: 16,
              fontSize: 30,
              fontWeight: 800,
              background: index === 0 ? C.pitch : C.soft,
              color: index === 0 ? '#fff' : C.ink,
            }}
          >
            {label}
          </div>
        ))}
      </div>
    </div>
  );
};

const clipName = (name: string): string => (name.length > 13 ? `${name.slice(0, 12)}…` : name);

/** The player's profile picture in a yellow ring, or their initial when there's no picture to show. */
const ProfilePicture = ({ picture, name, size }: { readonly picture: string | undefined; readonly name: string; readonly size: number }) => {
  const src = pictureSrc(picture);
  if (!src) return <Disc size={size} colour={C.pitch} label={initials(name)} ring={C.yellow} />;
  return (
    <div
      style={{
        display: 'flex',
        width: size,
        height: size,
        borderRadius: 9999,
        overflow: 'hidden',
        background: C.chalk,
        border: `${size * 0.045}px solid ${C.yellow}`,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- the image generator draws plain <img>, not next/image */}
      <img src={src} width={size} height={size} style={{ objectFit: 'cover' }} />
    </div>
  );
};

const PlayerScene = ({ card }: { readonly card: ShareCard }) => (
  <div
    style={{
      position: 'absolute',
      right: 60,
      top: 90,
      width: 470,
      ...col({ padding: 30, alignItems: 'center' }),
      background: '#ffffff',
      borderRadius: 40,
      transform: 'rotate(3deg)',
      boxShadow: '0 30px 60px rgba(0,0,0,0.22)',
    }}
  >
    <ProfilePicture picture={card.picture} name={card.headline} size={190} />
    <div style={{ display: 'flex', marginTop: 18, fontSize: 42, fontWeight: 800, fontStyle: 'italic', color: C.ink }}>
      {clipName(card.headline)}
    </div>
    <div style={row({ marginTop: 16 })}>
      {['Calls', 'Streaks', 'Badges'].map((label, index) => (
        <div key={label} style={{ display: 'flex', marginLeft: index === 0 ? 0 : 8 }}>
          <Chip bg={C.soft} ink={C.ink} size={20}>
            {label}
          </Chip>
        </div>
      ))}
    </div>
    <div style={row({ marginTop: 24, width: '100%' })}>
      <div style={{ display: 'flex', flex: 1, justifyContent: 'center', padding: '14px 0', borderRadius: 9999, background: C.pitch, color: '#fff', fontSize: 24, fontWeight: 700, marginRight: 10 }}>
        Follow
      </div>
      <div style={{ display: 'flex', flex: 1, justifyContent: 'center', padding: '14px 0', borderRadius: 9999, background: C.black, color: '#fff', fontSize: 24, fontWeight: 700 }}>
        Message
      </div>
    </div>
  </div>
);

const InviteScene = ({ card }: { readonly card: ShareCard }) => (
  <div
    style={{
      position: 'absolute',
      right: 60,
      top: 100,
      width: 470,
      ...col({ padding: 32, alignItems: 'center' }),
      background: C.pitch,
      borderRadius: 40,
      transform: 'rotate(-3deg)',
      boxShadow: '0 30px 60px rgba(0,0,0,0.3)',
      color: '#fff',
    }}
  >
    <div style={row({ alignItems: 'center' })}>
      {(['Kunle', 'Ines', 'Diego', 'Esi'] as const).map((name, index) => (
        <div key={name} style={{ display: 'flex', marginLeft: index === 0 ? 0 : -16 }}>
          <PersonPicture name={name} size={74} ring={C.pitch} />
        </div>
      ))}
      <div style={{ display: 'flex', marginLeft: -16 }}>
        <Disc size={74} colour="#ffffff" label="+4" ink={C.ink} ring={C.pitch} />
      </div>
    </div>
    <div style={{ display: 'flex', marginTop: 18, fontSize: 26, fontWeight: 600, opacity: 0.85 }}>You’re invited to</div>
    <div style={{ display: 'flex', marginTop: 4, fontSize: 44, fontWeight: 800, fontStyle: 'italic', textAlign: 'center' }}>
      {clipName(card.headline.replace(/^Join\s+/i, '').replace(/\s+on Hunch$/i, ''))}
    </div>
    <div style={{ display: 'flex', marginTop: 22, padding: '14px 48px', borderRadius: 9999, background: C.yellow, color: C.yellowInk, fontSize: 28, fontWeight: 800 }}>
      Join the group
    </div>
  </div>
);

const ResultScene = ({ card }: { readonly card: ShareCard }) => {
  const [, right = '0', counted = '1'] = /(\d+)\s+of\s+(\d+)/i.exec(card.headline) ?? [];
  const share = Math.min(1, Number(right) / Math.max(1, Number(counted)));
  const circumference = 2 * Math.PI * 120;
  return (
    <div
      style={{
        position: 'absolute',
        right: 60,
        top: 90,
        width: 470,
        ...col({ padding: 30, alignItems: 'center' }),
        background: '#ffffff',
        borderRadius: 40,
        transform: 'rotate(3deg)',
        boxShadow: '0 30px 60px rgba(0,0,0,0.4)',
      }}
    >
      <div style={{ position: 'relative', display: 'flex', width: 290, height: 290, alignItems: 'center', justifyContent: 'center' }}>
        <svg width="290" height="290" viewBox="0 0 290 290" style={{ position: 'absolute', left: 0, top: 0 }}>
          <circle cx="145" cy="145" r="120" stroke={C.soft} strokeWidth="26" fill="none" />
          <circle
            cx="145"
            cy="145"
            r="120"
            stroke={C.pitch}
            strokeWidth="26"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`${circumference * share} ${circumference}`}
            transform="rotate(-90 145 145)"
          />
        </svg>
        <div style={{ display: 'flex', fontSize: 96, fontWeight: 800, fontStyle: 'italic', color: C.ink }}>
          {right}/{counted}
        </div>
      </div>
      <div style={{ display: 'flex', marginTop: 14, fontSize: 28, fontWeight: 700, color: C.mute }}>calls right</div>
      <div style={row({ marginTop: 16 })}>
        <Chip bg={C.yellow} ink={C.yellowInk} size={28}>
          {card.badge || 'Settled'}
        </Chip>
      </div>
    </div>
  );
};

const HowScene = () => (
  <div style={{ position: 'absolute', right: 60, top: 80, width: 480, ...col() }}>
    {[
      ['1', 'Pick', 'Make your calls before kick-off', '#ffffff', C.ink],
      ['2', 'Lock', 'Picks close, your group sees them', C.pitch, '#ffffff'],
      ['3', 'Score', 'Points at full time, the table moves', C.yellow, C.yellowInk],
    ].map(([n, title, text, bg, ink], index) => (
      <div
        key={n}
        style={{
          ...row({ alignItems: 'center', padding: 22, marginBottom: 18 }),
          background: bg,
          color: ink,
          borderRadius: 28,
          boxShadow: '0 16px 36px rgba(0,0,0,0.18)',
          transform: `rotate(${index % 2 === 0 ? -2 : 2}deg)`,
        }}
      >
        <div style={{ display: 'flex', fontSize: 78, fontWeight: 800, fontStyle: 'italic', marginRight: 20, opacity: 0.9 }}>{n}</div>
        <div style={col()}>
          <div style={{ display: 'flex', fontSize: 36, fontWeight: 800, fontStyle: 'italic' }}>{title}</div>
          <div style={{ display: 'flex', fontSize: 21, fontWeight: 500, opacity: 0.85 }}>{text}</div>
        </div>
      </div>
    ))}
  </div>
);

const MarketsScene = () => (
  <div style={{ position: 'absolute', right: 50, top: 100, width: 520, ...row({ flexWrap: 'wrap' }) }}>
    {[
      ['Result', '1 X 2', C.yellow, C.yellowInk],
      ['Goals', 'Over 2.5', '#ffffff', C.ink],
      ['Scorers', 'Anytime', C.pitch, '#fff'],
      ['Corners', 'Most', '#ffffff', C.ink],
      ['Cards', 'Yellow', C.yellow, C.yellowInk],
    ].map(([title, text, bg, ink], index) => (
      <div
        key={title}
        style={{
          ...col({ padding: '22px 26px', margin: 10 }),
          width: index === 0 ? 480 : 235,
          background: bg,
          color: ink,
          borderRadius: 28,
          boxShadow: '0 16px 36px rgba(0,0,0,0.28)',
          transform: `rotate(${(index % 3) - 1}deg)`,
        }}
      >
        <div style={{ display: 'flex', fontSize: 40, fontWeight: 800, fontStyle: 'italic' }}>{title}</div>
        <div style={{ display: 'flex', fontSize: 24, fontWeight: 600, opacity: 0.8 }}>{text}</div>
      </div>
    ))}
  </div>
);

const PricingScene = () => (
  <div style={{ position: 'absolute', right: 50, top: 170, ...row({ alignItems: 'flex-start' }) }}>
    {[
      ['Free', ['Every market', 'Groups', 'Daily quiz'], '#ffffff', C.ink, -3],
      ['Pro', ['Deep stats', 'Trophies', 'Bonus coins'], C.pitch, '#ffffff', 3],
    ].map(([name, perks, bg, ink, rotate]) => (
      <div
        key={name as string}
        style={{
          ...col({ padding: 26, margin: 10 }),
          width: 245,
          background: bg as string,
          color: ink as string,
          borderRadius: 32,
          boxShadow: '0 24px 50px rgba(0,0,0,0.25)',
          transform: `rotate(${rotate}deg)`,
        }}
      >
        <div style={{ display: 'flex', fontSize: 46, fontWeight: 800, fontStyle: 'italic' }}>{name as string}</div>
        {(perks as string[]).map((perk) => (
          <div key={perk} style={row({ alignItems: 'center', marginTop: 12 })}>
            <Tick size={26} colour={name === 'Pro' ? C.yellow : C.pitch} ink={name === 'Pro' ? C.yellowInk : '#fff'} />
            <div style={{ display: 'flex', marginLeft: 10, fontSize: 22, fontWeight: 600 }}>{perk}</div>
          </div>
        ))}
      </div>
    ))}
  </div>
);

const FaqScene = () => (
  <div style={{ position: 'absolute', right: 56, top: 100, width: 500, ...col() }}>
    {[
      ['Is it free to play?', true],
      ['Yes. No odds, no stakes. Coins never cash out.', false],
      ['When do picks lock?', true],
      ['At kick-off, or the matchweek’s first game.', false],
    ].map(([text, ask], index) => (
      <div
        key={text as string}
        style={{
          display: 'flex',
          alignSelf: ask ? 'flex-start' : 'flex-end',
          maxWidth: 400,
          padding: '16px 22px',
          marginBottom: 16,
          borderRadius: 28,
          background: ask ? '#ffffff' : C.yellow,
          color: ask ? C.ink : C.yellowInk,
          fontSize: 27,
          fontWeight: 700,
          transform: `rotate(${index % 2 === 0 ? -1.5 : 1.5}deg)`,
          boxShadow: '0 14px 30px rgba(0,0,0,0.3)',
        }}
      >
        {text as string}
      </div>
    ))}
  </div>
);

const LegalScene = ({ kind }: { readonly kind: string }) => (
  <div
    style={{
      position: 'absolute',
      right: 70,
      top: 100,
      width: 420,
      ...col({ padding: 32, alignItems: 'center' }),
      background: '#ffffff',
      borderRadius: 36,
      transform: 'rotate(3deg)',
      boxShadow: '0 30px 60px rgba(0,0,0,0.2)',
    }}
  >
    <svg width="170" height="190" viewBox="0 0 170 190">
      {kind === 'privacy' ? (
        <>
          <path d="M85 8L16 36V92C16 138 46 168 85 182C124 168 154 138 154 92V36Z" fill={C.pitch} />
          <path d="M52 92L78 118L122 66" stroke={C.yellow} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </>
      ) : (
        <>
          <rect x="22" y="8" width="126" height="170" rx="16" fill={C.pitch} />
          <path d="M46 52H124M46 82H124M46 112H96" stroke="#ffffff" strokeWidth="10" strokeLinecap="round" />
          <circle cx="116" cy="144" r="18" fill={C.yellow} />
        </>
      )}
    </svg>
    {[0.9, 0.7, 0.8].map((width) => (
      <div key={width} style={{ display: 'flex', width: `${width * 100}%`, height: 14, borderRadius: 9999, background: C.soft, marginTop: 14 }} />
    ))}
    <div style={{ display: 'flex', marginTop: 20, fontSize: 24, fontWeight: 700, color: C.mute }}>Plain words. No small print.</div>
  </div>
);

/** Picks the scene for a card's kind. */
export const Scene = ({ card }: { readonly card: ShareCard }) => {
  const kind = card.kind ?? 'default';
  switch (kind) {
    case 'today':
      return <TodayScene />;
    case 'live':
      return <LiveScene />;
    case 'table':
      return <TableScene />;
    case 'season':
      return <SeasonScene />;
    case 'groups':
      return <GroupsScene />;
    case 'quiz':
      return <QuizScene />;
    case 'missions':
      return <MissionsScene />;
    case 'slips':
      return <SlipsScene />;
    case 'shop':
      return <ShopScene />;
    case 'keepy-ups':
    case 'goalkeeper':
    case 'crossbar':
    case 'dribble':
    case 'penalties':
    case 'free-kick':
      return <GameScene kind={kind} />;
    case 'match':
      return <MatchScene card={card} />;
    case 'player':
      return <PlayerScene card={card} />;
    case 'invite':
      return <InviteScene card={card} />;
    case 'result':
      return <ResultScene card={card} />;
    case 'how':
      return <HowScene />;
    case 'markets':
      return <MarketsScene />;
    case 'pricing':
      return <PricingScene />;
    case 'faq':
      return <FaqScene />;
    case 'privacy':
    case 'terms':
      return <LegalScene kind={kind} />;
    default:
      return <DefaultScene />;
  }
};
