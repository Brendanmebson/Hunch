// Reminds players who haven't called any match that is about to lock.
// Runs every 15 minutes. users_to_remind() lists who has no picks on matches locking in the next
// 75 minutes, and mark_reminded() makes sure each match is only ever mentioned to a player once.
// Phones with notifications on get a push. Otherwise players with a WhatsApp number get a template
// message, and everyone else gets email.
// Off until REMINDERS_ENABLED=true, so nothing sends by accident.
import webpush from 'npm:web-push@3.6.7';
import type { SupabaseClient } from 'npm:@supabase/supabase-js@2';
import { serviceClient } from '../_shared/clients.ts';
import { isEnabled, json, requireEnv } from '../_shared/http.ts';

type ClosingFixture = { id: string; home: string; away: string; locks_at: string };
type Reminder = { user_id: string; phone: string | null; fixtures: ClosingFixture[] };

const MAX_LISTED = 4;
const TIME_ZONE = 'Africa/Lagos';

const escapeHtml = (text: string): string => text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

const lockTime = (iso: string): string =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone: TIME_ZONE,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));

const compose = (fixtures: ClosingFixture[], siteUrl: string) => {
  const first = fixtures[0];
  const listed = fixtures.slice(0, MAX_LISTED).map((fixture) => `${fixture.home} v ${fixture.away}`);
  const more = fixtures.length - listed.length;
  const lines = more > 0 ? [...listed, `and ${more} more`] : listed;
  const locks = first ? lockTime(first.locks_at) : '';
  const subject = `Picks lock at ${locks}: you haven't made a call yet`;
  const text = [
    `Picks lock at ${locks} (Lagos time) and you haven't called any of these yet:`,
    ...lines.map((line) => `- ${line}`),
    '',
    `Make your calls: ${siteUrl}/today`,
    '',
    `Don't want these? Turn off reminders in your profile: ${siteUrl}/profile`,
  ].join('\n');
  const html = `<p>Picks lock at <strong>${escapeHtml(locks)}</strong> (Lagos time) and you haven't called any of these yet:</p><ul>${lines
    .map((line) => `<li>${escapeHtml(line)}</li>`)
    .join(
      '',
    )}</ul><p><a href="${siteUrl}/today">Make your calls</a></p><p style="color:#666;font-size:12px">Don't want these? <a href="${siteUrl}/profile">Turn off reminders in your profile</a>.</p>`;
  return { subject, text, html };
};

type PushRow = { endpoint: string; p256dh: string; auth: string };

/** Sends to every phone the player turned on. True if at least one took it. */
const sendPush = async (
  supabase: SupabaseClient,
  userId: string,
  fixtures: ClosingFixture[],
  siteUrl: string,
): Promise<boolean> => {
  const publicKey = Deno.env.get('VAPID_PUBLIC_KEY');
  const privateKey = Deno.env.get('VAPID_PRIVATE_KEY');
  const first = fixtures[0];
  if (!publicKey || !privateKey || !first) return false;
  const { data } = await supabase
    .from('push_subscriptions')
    .select('endpoint, p256dh, auth')
    .eq('user_id', userId);
  const others = fixtures.length - 1;
  const message = JSON.stringify({
    title: `Picks lock at ${lockTime(first.locks_at)}`,
    body: `${first.home} v ${first.away}${others ? ` and ${others} more` : ''}: you haven't made your call.`,
    url: '/today',
  });
  const results = await Promise.all(
    ((data ?? []) as PushRow[]).map(async ({ endpoint, p256dh, auth }) => {
      try {
        await webpush.sendNotification({ endpoint, keys: { p256dh, auth } }, message, {
          vapidDetails: { subject: Deno.env.get('VAPID_SUBJECT') || siteUrl, publicKey, privateKey },
          // No use arriving after the picks have locked.
          TTL: Math.max(60, Math.round((Date.parse(first.locks_at) - Date.now()) / 1000)),
          urgency: 'high',
        });
        return true;
      } catch (error) {
        const status = (error as { statusCode?: number }).statusCode;
        // The phone has dropped this subscription for good.
        if (status === 404 || status === 410)
          await supabase.from('push_subscriptions').delete().eq('endpoint', endpoint);
        else console.error('Push failed', status, error);
        return false;
      }
    }),
  );
  return results.some(Boolean);
};

const sendEmail = async (
  to: string,
  message: { subject: string; text: string; html: string },
): Promise<boolean> => {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${requireEnv('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: requireEnv('REMINDER_FROM'), to, ...message }),
  });
  return response.ok;
};

/** WhatsApp only allows approved templates here. Ours takes: {{1}} lock time, {{2}} match count, {{3}} link. */
const sendWhatsApp = async (phone: string, fixtures: ClosingFixture[], siteUrl: string): Promise<boolean> => {
  const token = Deno.env.get('WHATSAPP_TOKEN');
  const phoneNumberId = Deno.env.get('WHATSAPP_PHONE_NUMBER_ID');
  const first = fixtures[0];
  if (!token || !phoneNumberId || !first) return false;
  const version = Deno.env.get('WHATSAPP_API_VERSION') || 'v26.0';
  const response = await fetch(`https://graph.facebook.com/${version}/${phoneNumberId}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: phone.replace('+', ''),
      type: 'template',
      template: {
        name: Deno.env.get('WHATSAPP_TEMPLATE') || 'pick_reminder',
        language: { code: Deno.env.get('WHATSAPP_TEMPLATE_LANGUAGE') || 'en' },
        components: [
          {
            type: 'body',
            parameters: [lockTime(first.locks_at), String(fixtures.length), `${siteUrl}/today`].map(
              (text) => ({
                type: 'text',
                text,
              }),
            ),
          },
        ],
      },
    }),
  });
  return response.ok;
};

Deno.serve(async () => {
  if (!isEnabled('REMINDERS_ENABLED')) return json(200, { sent: 0, skipped: 'reminders_disabled' });
  const siteUrl = requireEnv('SITE_URL').replace(/\/$/, '');
  const supabase = serviceClient();
  const { data, error } = await supabase.rpc('users_to_remind');
  if (error) return json(500, { error: 'load_failed', detail: error.message });

  let sent = 0;
  let failed = 0;
  for (const reminder of (data ?? []) as Reminder[]) {
    if (!reminder.fixtures.length) continue;
    // Marked first: if the send fails the player misses one reminder, never gets two.
    await supabase.rpc('mark_reminded', {
      p_user_id: reminder.user_id,
      p_fixture_ids: reminder.fixtures.map((fixture) => fixture.id),
    });
    let delivered = await sendPush(supabase, reminder.user_id, reminder.fixtures, siteUrl);
    if (!delivered && reminder.phone)
      delivered = await sendWhatsApp(reminder.phone, reminder.fixtures, siteUrl);
    // No phone to push to or message: fall back to email.
    if (!delivered && Deno.env.get('RESEND_API_KEY')) {
      const { data: found } = await supabase.auth.admin.getUserById(reminder.user_id);
      const email = found.user?.email;
      if (email) delivered = await sendEmail(email, compose(reminder.fixtures, siteUrl));
    }
    if (delivered) sent += 1;
    else failed += 1;
  }
  return json(200, { sent, failed });
});
