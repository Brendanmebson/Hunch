import { inviteLink } from '@/features/share/share-links';

/** The text people forward on WhatsApp: the code, and a link that previews the group and opens it in Hunch. */
export const inviteMessage = (groupName: string, inviteCode: string, origin: string): string =>
  `Join my Hunch group "${groupName}" with code ${inviteCode}: ${inviteLink(origin, inviteCode, groupName)}`;

export const whatsAppShareUrl = (text: string): string => `https://wa.me/?text=${encodeURIComponent(text)}`;
