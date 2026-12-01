You are building Hunch, a no-odds football prediction web app for friend groups. Everything you need is in the root of this folder:

- prototype.html: a working single-file prototype. It is the source of truth for features, behaviour, copy, data shapes and the markets engine.
- hunch-web-stack.md: the web stack, folder layout, database tables, rules and build order. Follow it.
- hunch-mobile-stack.md: the mobile stack. For now, only build the skeleton it describes.
- landing-1.png and landing-2.png: the landing page design. Match them exactly: layout, spacing, colours, typography, sections, copy and imagery placement. Where the pictures and the prototype disagree on the landing page, the pictures win.

Read all five files fully before writing any code. Then show me a short plan (folders, packages, pages, database tables, what you'll do in each stage, and which skills you'll use where) and wait for my OK before starting.

## Goal
Convert prototype.html into a Turborepo monorepo:
- apps/web: a complete Next.js (App Router, TypeScript, Tailwind) web app with every feature in the prototype, plus the landing page from the pictures.
- apps/mobile: an Expo (Expo Router, TypeScript) skeleton only: routes that mirror the web URLs, placeholder screens, shared packages wired in, Supabase client set up. No real screens yet.
- packages/markets, packages/scoring, packages/types, packages/supabase, packages/ui-tokens: shared code, as laid out in hunch-web-stack.md.
- supabase/: migrations (schema, Row Level Security, triggers), seed data and Edge Function stubs.

Use pnpm workspaces.

## Skills to use
Load each skill before the work it covers. If one isn't installed, say so and carry on.

### Migration from the prototype
- Vanillajs To React (plan, migration skill, vanillajs-inventory and vanillajs-parity-reviewer agents): inventory prototype.html, plan the port to React, and check each ported feature behaves like the prototype before moving on.
- Prototype: quick throwaway experiments when a UI decision is unclear, before committing it to the real app.

### Planning, structure and engineering
- Skills For Real React/React Native (hzblj): orchestrate / orchestration to split work across deep-reasoner, web-developer, mobile-developer, animation-specialist and fast-worker; project and monorepo-architect for the Turborepo layout; new-feature for new packages; audit-imports at the end of stage 1 and stage 8.
- Engineering: system-design and architecture for the database, RLS, settlement and coin ledger; testing-strategy for the markets engine, settlement and pick locking; documentation for the README; deploy-checklist in the final stage; debug when something breaks.

### Code quality (throughout)
- hzblj: type-safety, meaningful-names, functions, comments, error-handling, objects-and-data, formatting, hooks, component-architecture, compound-components (Hunch Slip, market cards, tabs), atomic-design (shared UI), performance (fixture lists, a match page with hundreds of options, call tallies), nextjs-routing, tailwind.
- hzblj clean-review and the Code Review (community) skill: review each stage's diff. Fix the findings with hzblj refactor before moving on.

### Design system and UI
- Design System: turn the prototype's palette, type scale, spacing and radii into tokens in packages/ui-tokens, for both themes.
- Design (Anthropic Directory): design-critique on the landing page and main screens; accessibility-review before stages 2, 4 and 6 are marked done; ux-copy for buttons, empty states and errors; design-handoff notes for the mobile screens to come.
- Design (local uploads): brand identity, design tokens and logo/icon work, including the Hunch logo and PWA icons.
- Brand and Brand identity guidelines: keep the Hunch name, logo, colours and voice consistent across landing page, app and README.
- Ui styling: accessible components (dialogs, drawers, selects, tabs). Use shadcn/ui only where it fits the Hunch look.
- Ui ux pro max: UX checklist on each screen before it's marked done.
- Pick ui library: choose libraries for toasts, drawers, virtualised lists and charts. Don't add a library without checking it here.
- Ask sonner: toasts for saves, purchases and coin rewards.

### Landing page and visual polish
- Impeccable, Design taste frontend and Emil design eng: build the landing page to match landing-1.png and landing-2.png exactly, and polish the app screens so nothing looks templated.
- Apple design: drawers, bottom sheets and the floating slip button should feel physical and interruptible.
- Mobile native: phone-first web feel and PWA details (safe areas, tap highlights, 100vh, input zoom).
- hzblj ui-typography, ui-surfaces, ui-interactions and ui-motion, then hzblj polish as a final pass on each screen.
- Break ui: stress-test fixture cards, the slip, chat, the table and the shop with long names, huge counts and empty states. Fix everything it finds.
- Visual art canvas: only if the landing page pictures need custom illustrations or a hero graphic.
- Banner design: only for social share images (Open Graph previews for shared slips, results and invites).

### Animation
- Animate: build each animation deliberately (the bobbing slip button, drawer open/close, pick selection, call bars filling).
- Animation vocabulary: name effects precisely when planning motion.
- Find animation opportunities: one pass over the finished app for places that should move, and places that shouldn't.
- Review animations and Improve animations: review and fix motion after each UI stage.
- Animation performance: keep every animation on transform/opacity and smooth on low-end Android phones.
- Emil kowalski skills: use this index to pick the right animation skill for each job.
- hzblj css-animations for light motion. Use the hzblj gsap skills (gsap-react, gsap-scroll-trigger, gsap-timelines, gsap-text) only if the landing page pictures call for scroll or text animation.
- Respect prefers-reduced-motion everywhere.

### Mobile skeleton
- Animate expo and hzblj native-feel: set up the Expo base properly (safe areas, haptics, tokens, reduced motion), even though screens are placeholders.
- hzblj lists: FlashList setup for future fixture and chat lists.
- hzblj reanimated-core: install and configure Reanimated, ready for the slip button and sheets.

### Writing
- Stop slop and hzblj unslop: all user-facing copy, the README, commit messages and code comments. Plain, specific, no AI tells.

### Only if I ask
- Slides: a pitch deck for Hunch.
- Remotion motion graphics: a promo video.

### Docs lookup
- Context7: check current docs for Next.js, Supabase, Expo, Turborepo, Tailwind and any library before using its APIs.
- Awesome: find related tools or SDKs if something in the stack is missing.

## Rules
1. The markets engine must be one shared package (packages/markets). Port every market from the prototype's `mk()` function with its `ok(outcome, option)` rule, the outcome helpers, the contradiction check (`conflict`), and settlement. Both the web app and the settlement Edge Function import it. Write Vitest tests for every market, including void cases (draw no bet on a draw) and contradictions (correct score 2–1 with "no goal" to score first).
2. Keep every prototype feature:
   - Today page with top 3 calls per match and "+N more".
   - Match page with all market categories, the group call, every call ranked with Strong/Lean/Split tags, and the Stats tab (last 5, head to head, league table, deep stats locked behind Pro or a stats pack).
   - Hunch Slip: the floating bobbing logo button with a badge, a drawer, save all, remove picks, contradiction blocking, share to chat.
   - Season outrights, private group chat (stickers, gifts, shared slips), groups (Global plus private groups with invite codes and hide-until-pick), table and settlement.
   - Coins and Pro: plans, coin packs, earn rows, badges, looks, chat packs, group perks, helpers.
3. Keep the prototype's look for the app screens: the pitch green / chalk / referee yellow palette, Barlow Condensed and Inter, light and dark themes. Move these values into packages/ui-tokens.
4. Coins are one-way. They can never be staked on picks, won from matches or cashed out. Balances only change on the server, through a coin_ledger table.
5. Picks lock at kick-off, enforced in Supabase RLS / database rules, not only in the UI.
6. Until I connect real services, run on seed data that matches the prototype's sample fixtures, groups and players. Put all data access behind one data layer so switching from seed data to Supabase and the football API is a config change. Use .env.example files and never hard-code keys.
7. Payments (Paystack) and the football data API: build the integration points (webhook Edge Function, sync function, typed clients) but leave them disabled behind env flags.
8. Mobile-first, responsive down to 360px wide, accessible: 44px touch targets, visible focus, alt text, reduced-motion respected.
9. Make the web app an installable PWA (manifest, icons, service worker).

## Stages (stop after each and tell me what's done)
1. Monorepo setup, shared packages, ui-tokens, markets engine + tests.
2. Landing page matching landing-1.png and landing-2.png exactly.
3. Auth screens (phone OTP + Google, using Supabase Auth), app layout, header with group switcher and coin balance, tabs.
4. Today, Match page (picks, group call, stats), Hunch Slip.
5. Season, Groups, Chat, Table, settlement.
6. Coins and Pro shop.
7. Supabase migrations, RLS, triggers for call tallies, Edge Function stubs, seed script.
8. Expo mobile skeleton.
9. README with setup steps, env vars, scripts, and how to connect Supabase, the football API and Paystack.

At each stage, run lint, type check and tests, and fix everything before moving on. Don't skip features to save time. If something in the prototype is unclear, ask me instead of guessing.