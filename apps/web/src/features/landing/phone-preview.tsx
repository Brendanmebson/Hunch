import { BatteryFull, Signal, Wifi } from 'lucide-react';
import { brand } from '@hunch/ui-tokens';
import { Crest } from '@/components/crest';
import { HunchMark } from '@/components/hunch-mark';
import { cn } from '@/lib/cn';
import styles from './hero.module.css';

const LEAGUE_CHIPS = ['All football', 'Premier League', 'La Liga', 'Serie A'] as const;

/**
 * A static picture of Hunch's Today screen, drawn in em units so it scales with
 * the hero, like a screenshot would.
 */
export const PhoneScreen = () => (
  <div className={styles.screen}>
    <div className="flex items-center justify-between px-[1.6em] pt-[0.9em] pb-[0.6em] text-[0.8em] font-semibold">
      <span className="w-[3.5em]">9:41</span>
      <span className={styles.island} />
      <span className="flex w-[3.5em] items-center justify-end gap-[0.25em] [&_svg]:size-[1.05em]">
        <Signal />
        <Wifi />
        <BatteryFull />
      </span>
    </div>

    <div className="flex items-center justify-between px-[1em] py-[0.5em]">
      <span className="flex items-center gap-[0.3em] font-hero text-[1.3em] font-extrabold italic">
        <HunchMark className="size-[1.1em]" />
        Hunch
      </span>
      <span className="flex items-center gap-[0.4em]">
        <span className="flex items-center gap-[0.3em] rounded-full bg-[#eef4ef] py-[0.3em] pr-[0.6em] pl-[0.3em] text-[0.72em] font-bold tabular-nums">
          <span
            className="size-[1.2em] rounded-full border-[0.15em]"
            style={{ background: brand.referee, borderColor: brand.refereeDeep }}
          />
          350
        </span>
        <span className="grid size-[2em] place-items-center rounded-[0.5em] bg-[#0d5c3a] text-[0.8em] font-bold text-white">
          Y
        </span>
      </span>
    </div>

    <div className="flex gap-[0.4em] overflow-hidden px-[1em] py-[0.5em]">
      {LEAGUE_CHIPS.map((league, index) => (
        <span
          key={league}
          className={cn(
            'shrink-0 rounded-[0.5em] border px-[0.65em] py-[0.35em] text-[0.7em] font-semibold whitespace-nowrap',
            index === 0 ? 'border-[#e0b100] bg-[#ffd23f] text-[#1c1600]' : 'border-[#dbe5de] bg-white',
          )}
        >
          {league}
        </span>
      ))}
    </div>

    <div className="mt-[0.4em] bg-[#0c0f0d] px-[0.75em] pt-[0.6em] pb-[1.1em]">
      <p className="mb-[0.5em] flex items-center gap-[0.35em] px-[0.25em] font-hero text-[0.85em] font-extrabold text-white italic">
        LIVE <span className="size-[0.4em] rounded-full bg-[#ef4444]" />
      </p>
      <div className="rounded-[0.9em] bg-white px-[0.9em] pt-[0.7em] pb-[0.9em]">
        <p className="text-center text-[0.62em] text-[#4b5e53]">Premier League · Matchday Crew</p>
        <div className="mt-[0.6em] grid grid-cols-[1fr_auto_1fr] items-center gap-[0.4em]">
          <TeamBlock name="Arsenal" colour="#ef0107" />
          <div className="text-center">
            <p className="font-hero text-[1.55em] font-extrabold italic tabular-nums">1 : 0</p>
            <p className="text-[0.62em] text-[#4b5e53] tabular-nums">52&prime;</p>
          </div>
          <TeamBlock name="Newcastle" colour="#241f20" />
        </div>
        <div className="mt-[0.7em] flex justify-between gap-[0.4em] text-[0.6em] font-medium">
          <span className="rounded-[0.5em] bg-[#eef4ef] px-[0.6em] py-[0.3em]">Arsenal win · 78%</span>
          <span className="rounded-[0.5em] bg-[#eef4ef] px-[0.6em] py-[0.3em]">GG · 64%</span>
        </div>
      </div>
      <div className="mt-[0.7em] flex justify-center gap-[0.3em]">
        {[0, 1, 2, 3].map((dot) => (
          <span
            key={dot}
            className={cn('size-[0.35em] rounded-full', dot === 0 ? 'bg-white' : 'bg-white/35')}
          />
        ))}
      </div>
    </div>
  </div>
);

const TeamBlock = ({ name, colour }: { readonly name: string; readonly colour: string }) => (
  <div className="flex flex-col items-center gap-[0.35em]">
    <span className="grid size-[3.6em] place-items-center rounded-[0.7em] border border-[#dbe5de]">
      <Crest teamName={name} colour={colour} className="size-[2.4em] text-[0.8em]" />
    </span>
    <span className="text-[0.68em] font-semibold">{name}</span>
  </div>
);
