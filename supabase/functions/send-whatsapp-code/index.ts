// Sends a player the code that proves a WhatsApp number is theirs. The database makes the
// code and limits how often one can be asked for; confirm_whatsapp() checks what they type.
// Answers 'unavailable' until WhatsApp is set up, without creating a code.
import { playerClient, serviceClient } from '../_shared/clients.ts';
import { corsHeaders } from '../_shared/http.ts';

const PHONE = /^\+[1-9]\d{7,14}$/;

const reply = (status: number, body: unknown): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

/** Meta's authentication templates take the code twice: in the body and on the copy button. */
const sendCode = async (
  token: string,
  phoneNumberId: string,
  phone: string,
  code: string,
): Promise<boolean> => {
  const version = Deno.env.get('WHATSAPP_API_VERSION') || 'v26.0';
  const parameters = [{ type: 'text', text: code }];
  const response = await fetch(`https://graph.facebook.com/${version}/${phoneNumberId}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: phone.replace('+', ''),
      type: 'template',
      template: {
        name: Deno.env.get('WHATSAPP_AUTH_TEMPLATE') || 'hunch_code',
        language: { code: Deno.env.get('WHATSAPP_TEMPLATE_LANGUAGE') || 'en' },
        components: [
          { type: 'body', parameters },
          { type: 'button', sub_type: 'url', index: '0', parameters },
        ],
      },
    }),
  });
  return response.ok;
};

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const { data: auth } = await playerClient(request).auth.getUser();
  if (!auth.user) return reply(401, { error: 'signed_out' });

  const body: unknown = await request.json().catch(() => null);
  const phone = typeof body === 'object' && body !== null && 'phone' in body ? body.phone : null;
  if (typeof phone !== 'string' || !PHONE.test(phone)) return reply(400, { error: 'bad_phone' });

  const token = Deno.env.get('WHATSAPP_TOKEN');
  const phoneNumberId = Deno.env.get('WHATSAPP_PHONE_NUMBER_ID');
  if (!token || !phoneNumberId) return reply(200, { status: 'unavailable' });

  const { data, error } = await serviceClient().rpc('start_whatsapp_verification', {
    p_user_id: auth.user.id,
    p_phone: phone,
  });
  if (error) return reply(500, { error: 'start_failed' });
  const started = data as { status: 'sent' | 'too_soon' | 'too_many'; code?: string };
  if (started.status !== 'sent' || !started.code) return reply(200, { status: started.status });
  const delivered = await sendCode(token, phoneNumberId, phone, started.code);
  return reply(200, { status: delivered ? 'sent' : 'failed' });
});
