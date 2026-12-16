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
  /** Shorter label for the narrow bottom bar. */
  readonly shortLabel?: string;
  readonly icon: LucideIcon;
  /** Path prefixes that count as this tab: a match page belongs to Today. */
  readonly sections: readonly string[];
};

/**
 * Home is the group you're in at a glance (head-to-head, division, run and chat) and the
 * real league tables. Table is that group's standings and head-to-head. Hunch Slips are
 * your picks, match by match.
 */
export const APP_TABS: readonly AppTab[] = [
  { href: '/today', label: 'Today', icon: CalendarDays, sections: ['/today', '/match', '/live'] },
  { href: '/home', label: 'Home', icon: House, sections: ['/home', '/groups', '/group', '/leagues'] },
  { href: '/chat', label: 'Chat', icon: MessageCircle, sections: ['/chat'] },
  { href: '/table', label: 'Table', icon: ListOrdered, sections: ['/table'] },
  { href: '/slips', label: 'Hunch Slips', shortLabel: 'Slips', icon: ClipboardList, sections: ['/slips'] },
];

export const isTabActive = (tab: AppTab, pathname: string): boolean =>
  tab.sections.some((section) => pathname === section || pathname.startsWith(`${section}/`));
