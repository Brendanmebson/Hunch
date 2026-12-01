import styles from './hero.module.css';

/** Four solid bars, rising left to right, like iOS. */
const SignalIcon = () => (
  <svg viewBox="0 0 18 12" className="h-[0.75em] w-auto" aria-hidden="true">
    <rect x="0" y="7.5" width="3.2" height="4.5" rx="1" fill="currentColor" />
    <rect x="4.9" y="5.2" width="3.2" height="6.8" rx="1" fill="currentColor" />
    <rect x="9.8" y="2.7" width="3.2" height="9.3" rx="1" fill="currentColor" />
    <rect x="14.7" y="0" width="3.2" height="12" rx="1" fill="currentColor" />
  </svg>
);

/** Two thick arcs over a solid wedge, all sharing one centre at the bottom. */
const WifiIcon = () => (
  <svg viewBox="0 0 16 12" className="h-[0.75em] w-auto" aria-hidden="true">
    <path
      d="M1.3 4.3a9.5 9.5 0 0 1 13.4 0M3.9 6.9a5.8 5.8 0 0 1 8.2 0"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
    />
    <path d="M8 11.6 5.6 9.2a3.4 3.4 0 0 1 4.8 0Z" fill="currentColor" />
  </svg>
);

/** A full battery: faint outline, solid charge, small nub. */
const BatteryIcon = () => (
  <svg viewBox="0 0 27 13" className="h-[0.8em] w-auto" aria-hidden="true">
    <rect
      x="0.5"
      y="0.5"
      width="23"
      height="12"
      rx="3.6"
      fill="none"
      stroke="currentColor"
      strokeOpacity="0.4"
    />
    <rect x="2.2" y="2.2" width="19.6" height="8.6" rx="2.2" fill="currentColor" />
    <path d="M25 4.3c.9.3 1.5 1.2 1.5 2.2s-.6 1.9-1.5 2.2Z" fill="currentColor" fillOpacity="0.45" />
  </svg>
);

/** The phone's status bar: bold time, the Dynamic Island with its lens, solid status icons. */
export const StatusBar = () => (
  <div className="grid grid-cols-[1fr_auto_1fr] items-center px-[1.25em] pt-[0.8em] pb-[0.55em]">
    <span className="pl-[0.75em] text-[0.95em] leading-none font-bold tracking-[-0.01em] tabular-nums">
      9:41
    </span>
    <span className={styles.island}>
      <span className={styles.lens} />
    </span>
    <span className="flex items-center justify-end gap-[0.3em] pr-[0.1em]">
      <SignalIcon />
      <WifiIcon />
      <BatteryIcon />
    </span>
  </div>
);
