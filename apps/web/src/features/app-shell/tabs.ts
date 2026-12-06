import {
  CalendarDays,
  ClipboardList,
  House,
  ListOrdered,
  MessageCircle,
  type LucideIcon,
} from 'lucide-react';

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
 * tables; Hunch Slips are your picks, match by match.
 */
export const APP_TABS: readonly AppTab[] = [
  { href: '/today', label: 'Today', icon: CalendarDays, sections: ['/today', '/match', '/live'] },
  { href: '/home', label: 'Home', icon: House, sections: ['/home', '/table', '/groups', '/group'] },
  { href: '/chat', label: 'Chat', icon: MessageCircle, sections: ['/chat'] },
  { href: '/leagues', label: 'Leagues', icon: ListOrdered, sections: ['/leagues'] },
  { href: '/slips', label: 'Hunch Slips', icon: ClipboardList, sections: ['/slips'] },
];

export const isTabActive = (tab: AppTab, pathname: string): boolean =>
  tab.sections.some((section) => pathname === section || pathname.startsWith(`${section}/`));
