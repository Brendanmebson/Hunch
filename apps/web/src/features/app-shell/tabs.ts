import { CalendarDays, House, ListOrdered, MessageCircle, Trophy, type LucideIcon } from 'lucide-react';

export type AppTab = {
  readonly href: string;
  readonly label: string;
  readonly icon: LucideIcon;
  /** Path prefixes that count as this tab: a match page belongs to Today. */
  readonly sections: readonly string[];
};

/**
 * Home is the group you're in at a glance (its table, head-to-head, division, run and
 * chat); the full table and group management open from there. Leagues are the real
 * tables; Season is your season-long picks.
 */
export const APP_TABS: readonly AppTab[] = [
  { href: '/today', label: 'Today', icon: CalendarDays, sections: ['/today', '/match'] },
  { href: '/home', label: 'Home', icon: House, sections: ['/home', '/table', '/groups', '/group'] },
  { href: '/chat', label: 'Chat', icon: MessageCircle, sections: ['/chat'] },
  { href: '/leagues', label: 'Leagues', icon: ListOrdered, sections: ['/leagues'] },
  { href: '/season', label: 'Season', icon: Trophy, sections: ['/season'] },
];

export const isTabActive = (tab: AppTab, pathname: string): boolean =>
  tab.sections.some((section) => pathname === section || pathname.startsWith(`${section}/`));
