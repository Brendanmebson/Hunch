/** Plain-language legal text. A draft for the owner and a lawyer to check before launch. */
export type LegalSection = { readonly heading: string; readonly paragraphs: readonly string[] };

export const LEGAL_UPDATED = '12 December 2026';

export const PRIVACY: readonly LegalSection[] = [
  {
    heading: 'What Hunch is',
    paragraphs: [
      'Hunch is a football prediction game for friend groups. There are no odds and no stakes. This page explains what we collect, why, and the choices you have.',
    ],
  },
  {
    heading: 'What we collect',
    paragraphs: [
      'Your account details: the email or sign-in provider you use, and the name you choose to show.',
      'What you do in the game: your picks, groups, chat messages, check-ins, coin balance, items and progress.',
      'Optional profile details: your character, the club you support and a profile photo, if you add one.',
      'Your WhatsApp number, only if you add it for reminders. We send it a code to check it is yours. Removing the number deletes it; we keep a record of codes sent, to stop abuse.',
      'Purchases: when you pay, Paystack processes the payment. We receive a reference and the result, never your card number.',
      'Basic usage events, such as joining a group or saving a first pick, so we can see what works and fix what does not.',
      'Your choices are kept in your browser (local storage and cookies), for example your country and what you have not saved yet.',
    ],
  },
  {
    heading: 'Why we use it',
    paragraphs: [
      'To run the game: score picks, keep tables, show your group’s calls and deliver chat.',
      'To take payments and give you what you bought.',
      'To remind you before a match locks, if you have not made a pick. You can turn reminders off.',
      'To keep Hunch safe and working, and to improve it.',
    ],
  },
  {
    heading: 'Who sees it',
    paragraphs: [
      'People in your groups see your name, picks (once the match locks or you have picked, depending on the group), chat messages and ranking. Global is public to other Hunch players.',
      'We use service providers to run Hunch: Supabase for the database and sign-in, Paystack for payments, Vercel for hosting, an email provider for reminders, and Meta (WhatsApp) if you choose WhatsApp reminders. They handle data only for us.',
      'We do not sell your data, and we do not show ads.',
    ],
  },
  {
    heading: 'How long we keep it',
    paragraphs: [
      'We keep your data while your account is open. Chat keeps the newest messages in each group. When you delete your account we delete your profile, picks and messages, except records we must keep for payments and the law.',
    ],
  },
  {
    heading: 'Your choices',
    paragraphs: [
      'You can ask to see, correct, export or delete your data, and you can turn reminders off. Contact us and we will answer within a reasonable time.',
      'You can clear local storage and cookies in your browser at any time. Some of the game will not work without them.',
    ],
  },
  {
    heading: 'Age',
    paragraphs: [
      'Hunch is for people aged 16 and over, or the age of digital consent where you live if higher.',
    ],
  },
  {
    heading: 'Credits',
    paragraphs: [
      'The ready-made profile pictures are art from DiceBear, including work by Davis Uche, Lisa Wischofsky, The Visual Team and vijay verma, licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).',
    ],
  },
  {
    heading: 'Changes',
    paragraphs: [
      'If this changes in a way that matters, we will say so in the app. The date at the top shows the latest version.',
    ],
  },
];

export const TERMS: readonly LegalSection[] = [
  {
    heading: 'The basics',
    paragraphs: [
      'By using Hunch you agree to these terms. If you do not agree, please do not use it.',
      'Hunch is a game for fun. It is not gambling. You cannot stake money or coins on a pick, and you cannot win money or coins from a match.',
    ],
  },
  {
    heading: 'Your account',
    paragraphs: [
      'You are responsible for what happens on your account. Keep your sign-in safe, and give us accurate details.',
      'You must be at least 16 years old, or the age of digital consent where you live if higher.',
    ],
  },
  {
    heading: 'Coins, Pro and purchases',
    paragraphs: [
      'Coins are in-game currency for extras such as stickers, looks, badges and group perks. Coins have no cash value and cannot be cashed out, sold or transferred outside Hunch.',
      'Pro and Group plans renew monthly until you cancel. You keep what you paid for until the end of the period. Payments are handled by Paystack.',
      'Digital items and coin packs are final once delivered, except where the law gives you a right to a refund or we made a mistake. If something went wrong, contact us.',
    ],
  },
  {
    heading: 'How to behave',
    paragraphs: [
      'Be decent in groups and chat. No harassment, hate, spam or illegal content. Do not cheat, use bots, abuse bugs or create fake accounts to gain an edge or farm rewards.',
      'We can remove content, change a name or suspend an account that breaks these rules.',
    ],
  },
  {
    heading: 'Football data and trademarks',
    paragraphs: [
      'Fixtures, scores and stats come from third-party providers and can be late or wrong. We settle picks using the result our data shows, and our decision on a result is final.',
      'Club names, crests and league logos belong to their owners. Hunch is not affiliated with or endorsed by any club, league or competition.',
    ],
  },
  {
    heading: 'Availability and liability',
    paragraphs: [
      'We work to keep Hunch running but cannot promise it will always be available or error free. To the extent the law allows, we are not liable for indirect or lost-opportunity losses, and our total liability is limited to what you paid us in the last 12 months.',
    ],
  },
  {
    heading: 'Changes and ending',
    paragraphs: [
      'We may update these terms and will say so in the app. You can stop using Hunch and delete your account at any time. We may end or limit an account that breaks these terms.',
    ],
  },
];
