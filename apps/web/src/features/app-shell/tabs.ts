import { CalendarDays, ListOrdered, MessageCircle, Trophy, Users, type LucideIcon } from 'lucide-react';

export type AppTab = {
  readonly href: string;
  readonly label: string;
  readonly icon: LucideIcon;
  /** Path prefixes that count as this tab: a match page belongs to Today. */
  readonly sections: readonly string[];
};

export const APP_TABS: readonly AppTab[] = [
  { href: '/today', label: 'Today', icon: CalendarDays, sections: ['/today', '/match'] },
  { href: '/season', label: 'Season', icon: Trophy, sections: ['/season'] },
  { href: '/chat', label: 'Chat', icon: MessageCircle, sections: ['/chat'] },
  { href: '/groups', label: 'Groups', icon: Users, sections: ['/groups', '/group'] },
  { href: '/table', label: 'Table', icon: ListOrdered, sections: ['/table'] },
];

export const isTabActive = (tab: AppTab, pathname: string): boolean =>
  tab.sections.some((section) => pathname === section || pathname.startsWith(`${section}/`));
