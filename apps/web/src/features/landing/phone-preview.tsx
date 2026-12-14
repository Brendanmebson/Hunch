import { Crest } from '@/components/crest';
import { CoinIcon } from '@/components/coin-icon';
import { HunchMark } from '@/components/hunch-mark';
import { Avatar } from './avatar';
import { VIEWER_AVATAR } from './content';
import styles from './hero.module.css';
import { StatusBar } from './status-bar';
import { STARTING_COINS } from '@hunch/scoring';

const GOAL_BARS = [
  { line: 'Over 0.5', share: 98 },
  { line: 'Over 1.5', share: 88 },
  { line: 'Over 2.5', share: 66 },
  { line: 'Over 3.5', share: 31 },
] as const;

/**
 * A static picture of Hunch's Today screen, drawn in em units so it scales with
 * the hero, like a screenshot would.
 */
export const PhoneScreen = () => (
  <div className={styles.screen}>
    <StatusBar />

    <div className="flex items-center justify-between px-[1em] py-[0.5em]">
      <span className="flex items-center gap-[0.5em]">
        <HunchMark className="size-[1.5em]" />
        <span className="rounded-full border border-[#dbe5de] px-[0.8em] py-[0.35em] text-[0.72em] font-bold">
          Matchday Crew
        </span>
      </span>
      <span className="flex items-center gap-[0.4em]">
        <span className="flex items-center gap-[0.3em] rounded-full bg-[#eef4ef] py-[0.3em] pr-[0.6em] pl-[0.3em] text-[0.72em] font-bold tabular-nums">
          <CoinIcon className="size-[1.2em]" />
          {STARTING_COINS}
        </span>
        <Avatar avatar={VIEWER_AVATAR} className="size-[1.6em]" />
      </span>
    </div>

    <div className="bg-pitch px-[0.9em] pt-[0.8em] pb-[2em] text-chalk">
      <p className="font-hero text-[1.5em] leading-none font-extrabold italic">This week’s calls</p>
      <p className="mt-[0.5em] text-[0.68em] opacity-80">Matchday Crew · 10 matches</p>

      <div className="mt-[0.8em] rounded-[1em] bg-pitch-night p-[0.8em]">
        <span className="inline-block rounded-[0.4em] bg-[#ffd23f] px-[0.55em] py-[0.25em] text-[0.62em] font-bold text-[#1c1600]">
          Strongest call · Premier League
        </span>
        <div className="mt-[0.7em] grid grid-cols-[1fr_auto_1fr] items-center gap-[0.4em]">
          <TeamBlock name="Arsenal" colour="#ef0107" />
          <p className="font-hero text-[1.2em] font-extrabold italic">VS</p>
          <TeamBlock name="Newcastle" colour="#241f20" />
        </div>
        <div className="mt-[0.7em] grid grid-cols-2 gap-[0.4em] text-[0.62em] font-semibold text-[#0b1f15]">
          <span className="rounded-[0.5em] bg-[#eef4ef] px-[0.6em] py-[0.3em]">Arsenal win · 78%</span>
          <span className="rounded-[0.5em] bg-[#eef4ef] px-[0.6em] py-[0.3em]">GG · 64%</span>
          <span className="rounded-[0.5em] bg-[#eef4ef] px-[0.6em] py-[0.3em]">Over 1.5 · 88%</span>
          <span className="rounded-[0.5em] bg-[#eef4ef] px-[0.6em] py-[0.3em]">Corners 8.5+ · 71%</span>
        </div>
        <div className="mt-[0.8em] grid gap-[0.45em]">
          {GOAL_BARS.map((bar) => (
            <div key={bar.line} className="flex items-center gap-[0.6em]">
              <span className="w-[4.6em] text-[0.62em]">{bar.line}</span>
              <span className="h-[0.45em] flex-1 overflow-hidden rounded-full bg-white/15">
                <span className="block h-full rounded-full bg-[#ffd23f]" style={{ width: `${bar.share}%` }} />
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

const TeamBlock = ({ name, colour }: { readonly name: string; readonly colour: string }) => (
  <div className="flex flex-col items-center gap-[0.35em]">
    <span className="grid size-[3.6em] place-items-center rounded-full bg-white">
      <Crest teamName={name} colour={colour} className="size-[2.4em] text-[0.8em]" />
    </span>
    <span className="text-[0.68em] font-semibold">{name}</span>
  </div>
);
