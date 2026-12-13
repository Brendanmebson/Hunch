import { Globe } from 'lucide-react';
import type { ReactNode } from 'react';
import type { CountryCode } from '@/lib/countries';
import { cn } from '@/lib/cn';

/** Every flag is drawn on a 60 × 40 canvas (3:2), so one frame fits them all. */
const FLAG_ART: Readonly<Record<Exclude<CountryCode, 'INTL'>, ReactNode>> = {
  NG: (
    <>
      <rect width="20" height="40" fill="#008751" />
      <rect x="20" width="20" height="40" fill="#ffffff" />
      <rect x="40" width="20" height="40" fill="#008751" />
    </>
  ),
  GH: (
    <>
      <rect width="60" height="14" fill="#ce1126" />
      <rect y="13.4" width="60" height="13.2" fill="#fcd116" />
      <rect y="26.2" width="60" height="13.8" fill="#006b3f" />
      <polygon
        points="30,13 31.8,18.4 37.5,18.4 32.9,21.7 34.7,27.1 30,23.8 25.3,27.1 27.1,21.7 22.5,18.4 28.2,18.4"
        fill="#000000"
      />
    </>
  ),
  KE: (
    <>
      <rect width="60" height="13.4" fill="#000000" />
      <rect y="13.4" width="60" height="2.6" fill="#ffffff" />
      <rect y="16" width="60" height="8" fill="#be0027" />
      <rect y="24" width="60" height="2.6" fill="#ffffff" />
      <rect y="26.6" width="60" height="13.4" fill="#006600" />
    </>
  ),
  ZA: (
    <>
      <rect width="60" height="20" fill="#de3831" />
      <rect y="20" width="60" height="20" fill="#002395" />
      <polygon points="0,0 12,0 30,17 48,0 60,0 36,20 60,40 48,40 30,23 12,40 0,40 24,20" fill="#ffffff" />
      <polygon
        points="0,4 9.5,4 30,21 50.5,4 60,4 60,8 37,20 60,32 60,36 50.5,36 30,19 9.5,36 0,36 0,32 23,20 0,8"
        fill="#000000"
      />
      <polygon
        points="0,7 6.5,7 30,20 53.5,7 60,7 60,9 40,20 60,31 60,33 53.5,33 30,20 6.5,33 0,33 0,31 20,20 0,9"
        fill="#ffb612"
      />
      <polygon
        points="0,9 4,9 30,20 56,9 60,9 60,11 36,20 60,29 60,31 56,31 30,20 4,31 0,31 0,29 24,20 0,11"
        fill="#007a4d"
      />
    </>
  ),
  GB: (
    <g transform="translate(-10 0) scale(1.3333)">
      <clipPath id="hunch-flag-gb-cross">
        <path d="M30 15h30v15zv15h-30zh-30v-15zv-15h30z" />
      </clipPath>
      <rect width="60" height="30" fill="#012169" />
      <path d="M0 0 60 30M60 0 0 30" stroke="#ffffff" strokeWidth="6" />
      <path d="M0 0 60 30M60 0 0 30" stroke="#c8102e" strokeWidth="4" clipPath="url(#hunch-flag-gb-cross)" />
      <path d="M30 0v30M0 15h60" stroke="#ffffff" strokeWidth="10" />
      <path d="M30 0v30M0 15h60" stroke="#c8102e" strokeWidth="6" />
    </g>
  ),
  US: (
    <>
      {Array.from({ length: 13 }, (_, stripe) => (
        <rect
          key={stripe}
          y={stripe * (40 / 13)}
          width="60"
          height={40 / 13}
          fill={stripe % 2 ? '#ffffff' : '#b22234'}
        />
      ))}
      <rect width="26" height="21.5" fill="#3c3b6e" />
      {Array.from({ length: 15 }, (_, dot) => (
        <circle
          key={dot}
          cx={3 + (dot % 5) * 5.2 + (Math.floor(dot / 5) % 2) * 2.6}
          cy={3 + Math.floor(dot / 5) * 4.2}
          r="0.9"
          fill="#ffffff"
        />
      ))}
    </>
  ),
  DE: (
    <>
      <rect width="60" height="13.4" fill="#000000" />
      <rect y="13.4" width="60" height="13.3" fill="#dd0000" />
      <rect y="26.7" width="60" height="13.3" fill="#ffce00" />
    </>
  ),
  ES: (
    <>
      <rect width="60" height="10" fill="#c60b1e" />
      <rect y="10" width="60" height="20" fill="#ffc400" />
      <rect y="30" width="60" height="10" fill="#c60b1e" />
    </>
  ),
  FR: (
    <>
      <rect width="20" height="40" fill="#002395" />
      <rect x="20" width="20" height="40" fill="#ffffff" />
      <rect x="40" width="20" height="40" fill="#ed2939" />
    </>
  ),
  IT: (
    <>
      <rect width="20" height="40" fill="#009246" />
      <rect x="20" width="20" height="40" fill="#ffffff" />
      <rect x="40" width="20" height="40" fill="#ce2b37" />
    </>
  ),
};

type CountryFlagProps = {
  readonly code: CountryCode;
  readonly className?: string;
};

/**
 * The country's flag, drawn in SVG so it looks the same on every system.
 * "Somewhere else" has no flag, so it shows a globe.
 */
export const CountryFlag = ({ code, className }: CountryFlagProps) => {
  if (code === 'INTL') {
    return <Globe aria-hidden="true" className={cn('size-5 shrink-0', className)} />;
  }
  return (
    <svg
      viewBox="0 0 60 40"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
      className={cn(
        'h-4 w-6 shrink-0 overflow-hidden rounded-[3px] shadow-[0_0_0_1px_rgb(0_0_0/0.12)]',
        className,
      )}
    >
      {FLAG_ART[code]}
    </svg>
  );
};
